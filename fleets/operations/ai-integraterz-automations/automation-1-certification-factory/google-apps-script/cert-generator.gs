/**
 * AI Integraterz — Certificate & Resource Pack Generator
 * Google Apps Script
 *
 * Deployed as a Web App. Called by n8n after Claude generates content.
 * Fills Google Slides/Docs templates, exports to PDF, returns Drive links.
 *
 * SETUP:
 * 1. Update the ID constants below
 * 2. Deploy as Web App (Execute as: Me, Access: Anyone)
 * 3. Copy the Web App URL into n8n
 */

// ============================================================
// UPDATE THESE WITH YOUR ACTUAL IDs
// ============================================================
const CERT_TEMPLATE_ID = 'YOUR_GOOGLE_SLIDES_TEMPLATE_ID';
const RESOURCE_TEMPLATE_ID = 'YOUR_GOOGLE_DOCS_TEMPLATE_ID';
const OUTPUT_FOLDER_ID = 'YOUR_GOOGLE_DRIVE_OUTPUT_FOLDER_ID';
// ============================================================


/**
 * Entry point for HTTP POST from n8n.
 * Expects JSON body with certification data.
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Validate required fields
    const required = ['member_name', 'skill_type', 'skill_display_name', 'cert_date',
                      'cert_text', 'personalized_intro', 'tools_section',
                      'job_search_section', 'email_templates', 'next_steps'];

    for (const field of required) {
      if (!data[field]) {
        return jsonResponse({ error: `Missing required field: ${field}` }, 400);
      }
    }

    // Generate both documents
    const certResult = generateCertificate(data);
    const resourceResult = generateResourceDoc(data);

    return jsonResponse({
      success: true,
      certificate_url: certResult.url,
      certificate_pdf_url: certResult.pdf_url,
      resource_doc_url: resourceResult.url,
      resource_pdf_url: resourceResult.pdf_url,
      member_name: data.member_name,
      cert_date: data.cert_date
    });

  } catch (error) {
    console.error('Error in doPost:', error);
    return jsonResponse({ error: error.toString() }, 500);
  }
}


/**
 * Generate the certificate from Google Slides template.
 */
function generateCertificate(data) {
  const folder = DriveApp.getFolderById(OUTPUT_FOLDER_ID);
  const safeName = data.member_name.replace(/[^a-zA-Z0-9 ]/g, '').trim();
  const fileName = `Certificate — ${safeName} — ${data.cert_date}`;

  // Copy the template
  const templateFile = DriveApp.getFileById(CERT_TEMPLATE_ID);
  const newFile = templateFile.makeCopy(fileName, folder);
  const presentation = SlidesApp.openById(newFile.getId());

  // Replace all placeholders
  const replacements = {
    '{{MEMBER_NAME}}': data.member_name,
    '{{SKILL_TYPE}}': data.skill_display_name,
    '{{CERT_DATE}}': data.cert_date,
    '{{CERT_TEXT}}': data.cert_text
  };

  const slides = presentation.getSlides();
  slides.forEach(slide => {
    slide.getPageElements().forEach(element => {
      if (element.getPageElementType() === SlidesApp.PageElementType.SHAPE) {
        const shape = element.asShape();
        if (shape.getText()) {
          let text = shape.getText().asString();
          Object.entries(replacements).forEach(([placeholder, value]) => {
            if (text.includes(placeholder)) {
              shape.getText().setText(text.replace(placeholder, value));
              text = shape.getText().asString();
            }
          });
        }
      }
    });
  });

  presentation.saveAndClose();

  // Export to PDF
  const pdfBlob = DriveApp.getFileById(newFile.getId()).getAs('application/pdf');
  const pdfFile = folder.createFile(pdfBlob);
  pdfFile.setName(fileName + '.pdf');

  // Make both files accessible via link
  newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    url: newFile.getUrl(),
    pdf_url: pdfFile.getUrl()
  };
}


/**
 * Generate the resource document from Google Docs template.
 */
function generateResourceDoc(data) {
  const folder = DriveApp.getFolderById(OUTPUT_FOLDER_ID);
  const safeName = data.member_name.replace(/[^a-zA-Z0-9 ]/g, '').trim();
  const fileName = `Resource Pack — ${safeName} — ${data.cert_date}`;

  // Copy the template
  const templateFile = DriveApp.getFileById(RESOURCE_TEMPLATE_ID);
  const newFile = templateFile.makeCopy(fileName, folder);
  const doc = DocumentApp.openById(newFile.getId());
  const body = doc.getBody();

  // Replace all placeholders
  const replacements = {
    '{{MEMBER_NAME}}': data.member_name,
    '{{SKILL_TYPE}}': data.skill_display_name,
    '{{CERT_DATE}}': data.cert_date,
    '{{PERSONALIZED_INTRO}}': data.personalized_intro,
    '{{TOOLS_SECTION}}': data.tools_section,
    '{{JOB_SEARCH_SECTION}}': data.job_search_section,
    '{{EMAIL_TEMPLATES}}': data.email_templates,
    '{{NEXT_STEPS}}': data.next_steps
  };

  Object.entries(replacements).forEach(([placeholder, value]) => {
    body.replaceText(placeholder, value);
  });

  doc.saveAndClose();

  // Export to PDF
  const pdfBlob = DriveApp.getFileById(newFile.getId()).getAs('application/pdf');
  const pdfFile = folder.createFile(pdfBlob);
  pdfFile.setName(fileName + '.pdf');

  // Make both files accessible
  newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    url: newFile.getUrl(),
    pdf_url: pdfFile.getUrl()
  };
}


/**
 * Log a certified member to the pipeline Google Sheet.
 * Called by n8n separately after documents are generated.
 */
function logCertifiedMember(data) {
  const sheetId = PropertiesService.getScriptProperties().getProperty('PIPELINE_SHEET_ID');
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheetByName('Certified Members');

  sheet.appendRow([
    data.member_name,
    data.skill_display_name,
    data.cert_date,
    data.certificate_pdf_url || '',
    data.resource_pdf_url || '',
    '', // Interview script link (added manually after interview)
    data.skool_announcement || '',
    'Certified — Pending Interview',
    ''  // Notes
  ]);
}


/**
 * Helper: Return JSON response.
 */
function jsonResponse(data, statusCode) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}


/**
 * GET endpoint for health check.
 */
function doGet(e) {
  return jsonResponse({ status: 'ok', service: 'AI Integraterz Cert Generator' });
}
