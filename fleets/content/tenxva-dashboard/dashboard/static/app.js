/* ─── 10X VA Dashboard — Frontend ─── */
const API = "";
const today = new Date().toISOString().split("T")[0];
const STATUS_ORDER = ["draft", "recorded", "edited", "published"];

// ─── Tab Navigation ───
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

// ─── Helpers ───
function fmtDate(d) {
  const dt = new Date(d + "T12:00:00");
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function dayOfWeek(d) {
  return new Date(d + "T12:00:00").getDay(); // 0=Sun
}
function nextStatus(s) {
  const i = STATUS_ORDER.indexOf(s);
  return STATUS_ORDER[(i + 1) % STATUS_ORDER.length];
}

// ─── Load Stats ───
async function loadStats() {
  const data = await fetch(API + "/api/stats").then(r => r.json());
  document.getElementById("stat-recorded").textContent = data.recorded;
  document.getElementById("stat-total").textContent = data.total;
  document.getElementById("stat-week").textContent = `${data.this_week}/${data.this_week_total}`;
  document.getElementById("stat-streak").textContent = data.streak;
}

// ─── Load Schedule ───
async function loadSchedule() {
  const data = await fetch(API + "/api/schedule").then(r => r.json());
  const todayDow = new Date().getDay(); // 0=Sun
  const cols = document.querySelectorAll(".day-col");

  // Highlight today
  cols.forEach(col => {
    const d = parseInt(col.dataset.day);
    const mappedDow = (d + 1) % 7; // data-day 0=Mon -> dow 1
    if (mappedDow === todayDow) {
      col.querySelector(".day-header").classList.add("today");
    }
  });

  // Map dates to day columns (Mon=0)
  Object.entries(data).forEach(([date, episodes]) => {
    const dow = new Date(date + "T12:00:00").getDay(); // 0=Sun
    const colIdx = dow === 0 ? 6 : dow - 1; // Convert to Mon=0
    const col = cols[colIdx];
    if (!col) return;
    const slots = col.querySelector(".day-slots");
    episodes.forEach(ep => {
      const card = document.createElement("div");
      card.className = "sched-card";
      card.style.borderColor = ep.series_color;
      card.style.background = ep.series_color + "15";
      card.innerHTML = `
        <div class="sc-host">${ep.host}</div>
        <div class="sc-title">${ep.title}</div>
        <div class="sc-status">${ep.status}</div>
      `;
      card.onclick = () => viewContent(ep.series, ep.script_file);
      slots.appendChild(card);
    });
  });
}

// ─── Load Episodes ───
let allEpisodes = [];
async function loadEpisodes() {
  allEpisodes = await fetch(API + "/api/episodes").then(r => r.json());

  // Audrey tab
  const audreyEps = allEpisodes.filter(e => e.series === "diary-of-an-ai-va");
  renderEpisodes("episodes-audrey", audreyEps);

  // Justin CEO tab
  const ceoEps = allEpisodes.filter(e => e.series === "diary-of-an-ai-ceo");
  renderEpisodes("episodes-justin-ceo", ceoEps);

  // Training tab
  const trainEps = allEpisodes.filter(e => e.series === "10x-va-training");
  renderEpisodes("episodes-training", trainEps);
}

function renderEpisodes(containerId, episodes) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  episodes.forEach(ep => {
    const div = document.createElement("div");
    div.className = "ep-card";
    div.innerHTML = `
      <div class="ep-num">EP ${String(ep.episode_num).padStart(2, "0")}</div>
      <div class="ep-title">${ep.title}</div>
      <div class="ep-date">${fmtDate(ep.scheduled_date)}</div>
      <button class="ep-status ${ep.status}" data-id="${ep.id}" data-status="${ep.status}">${ep.status}</button>
    `;
    div.querySelector(".ep-title").onclick = () => viewContent(ep.series, ep.script_file);
    div.querySelector(".ep-status").onclick = (e) => { e.stopPropagation(); cycleStatus(ep.id, ep.status, e.target); };
    container.appendChild(div);
  });
}

async function cycleStatus(id, current, btn) {
  const ns = nextStatus(current);
  await fetch(API + `/api/episodes/${id}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: ns }),
  });
  btn.className = "ep-status " + ns;
  btn.textContent = ns;
  btn.dataset.status = ns;
  loadStats();
}

// ─── Content Viewer ───
async function viewContent(series, filename) {
  const resp = await fetch(API + `/api/content/${series}/${filename}`);
  if (!resp.ok) { alert("Content not found"); return; }
  const data = await resp.json();
  const html = marked.parse(data.content);
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("content-modal").classList.remove("hidden");
}

async function loadFoundation(series) {
  const resp = await fetch(API + `/api/foundation/${series}`);
  if (!resp.ok) { alert("Foundation not found"); return; }
  const data = await resp.json();
  const html = marked.parse(data.content);
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("content-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("content-modal").classList.add("hidden");
}
document.querySelector(".modal-backdrop")?.addEventListener("click", closeModal);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ─── Checklist ───
let checklistUser = CURRENT_USER;
document.querySelectorAll(".cl-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cl-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    checklistUser = btn.dataset.clUser === "self" ? CURRENT_USER : OTHER_USER;
    loadChecklist();
  });
});

async function loadChecklist() {
  const items = await fetch(API + `/api/checklist/${checklistUser}/${today}`).then(r => r.json());
  const ul = document.getElementById("checklist");
  ul.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    const isOwn = checklistUser === CURRENT_USER;
    li.innerHTML = `
      <input type="checkbox" ${item.completed ? "checked" : ""} ${!isOwn ? "disabled" : ""} data-id="${item.id}">
      <span class="cl-task ${item.completed ? "done" : ""}">${item.task}</span>
      ${item.completed_at ? `<span class="cl-time">${new Date(item.completed_at).toLocaleTimeString("en-US", {hour:"numeric",minute:"2-digit"})}</span>` : ""}
    `;
    if (isOwn) {
      li.querySelector("input").addEventListener("change", async () => {
        await fetch(API + "/api/checklist/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.id }),
        });
        loadChecklist();
        loadAccountability();
      });
    }
    ul.appendChild(li);
  });
}

// ─── Diary Prompts ───
async function loadPrompts() {
  const data = await fetch(API + `/api/prompts/${CURRENT_USER}`).then(r => r.json());
  const ul = document.getElementById("diary-prompts");
  ul.innerHTML = "";
  data.prompts.forEach(p => {
    const li = document.createElement("li");
    li.textContent = p;
    ul.appendChild(li);
  });
}

// ─── Daily Notes ───
async function loadNotes() {
  const data = await fetch(API + `/api/daily-log/${CURRENT_USER}/${today}`).then(r => r.json());
  document.getElementById("daily-notes").value = data.notes || "";
}

document.getElementById("save-notes")?.addEventListener("click", async () => {
  const notes = document.getElementById("daily-notes").value;
  await fetch(API + "/api/daily-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user: CURRENT_USER, date: today, notes }),
  });
  const btn = document.getElementById("save-notes");
  btn.textContent = "Saved!";
  setTimeout(() => btn.textContent = "Save Notes", 2000);
});

// ─── Accountability ───
async function loadAccountability() {
  for (const user of ["justin", "audrey"]) {
    const items = await fetch(API + `/api/checklist/${user}/${today}`).then(r => r.json());
    const total = items.length;
    const done = items.filter(i => i.completed).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const bar = document.querySelector(`#acc-${user} .acc-bar`);
    const pctEl = document.getElementById(`acc-${user}-pct`);
    if (bar) bar.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
  }
}

// ─── Chat ───
const chatMessages = document.getElementById("chat-messages");
const chatInput = document.getElementById("chat-input");
const chatSend = document.getElementById("chat-send");

function addChatBubble(text, role) {
  const div = document.createElement("div");
  div.className = `chat-msg ${role}`;
  if (role === "assistant") {
    div.innerHTML = marked.parse(text);
  } else {
    div.textContent = text;
  }
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;
  addChatBubble(msg, "user");
  chatInput.value = "";
  chatInput.style.height = "auto";
  chatSend.disabled = true;
  chatSend.innerHTML = '<span class="spinner"></span>';

  try {
    const resp = await fetch(API + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg }),
    });
    const data = await resp.json();

    // Show ideas toast if any were added
    if (data.ideas_added && data.ideas_added.length > 0) {
      const toast = document.createElement("div");
      toast.className = "ideas-toast";
      const pills = data.ideas_added.map(i => {
        const cls = i.priority === "high" ? "idea-pill high" : "idea-pill";
        const seriesLabel = i.series.replace(/-/g, " ");
        return `<span class="${cls}">${i.title}<span class="pill-series"> → ${i.user}'s ${seriesLabel}</span></span>`;
      }).join("");
      toast.innerHTML = `<h4>💡 ${data.ideas_added.length} idea${data.ideas_added.length > 1 ? "s" : ""} added to dashboard</h4>${pills}`;
      chatMessages.appendChild(toast);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      // Reload ideas on tabs
      loadContentIdeas();
    }

    addChatBubble(data.response, "assistant");
  } catch (e) {
    addChatBubble("Error: " + e.message, "assistant");
  }
  chatSend.disabled = false;
  chatSend.textContent = "Send";
}

chatSend?.addEventListener("click", sendChat);
chatInput?.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); }
});
// Auto-resize textarea
chatInput?.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 200) + "px";
});

// ─── EOD Form ───
document.getElementById("eod-date").value = today;
document.getElementById("eod-name").value = CURRENT_USER;

document.getElementById("eod-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("eod-submit");
  const statusEl = document.getElementById("eod-status");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Submitting...';
  statusEl.textContent = "";
  statusEl.className = "eod-status-msg";

  const payload = {
    user: document.getElementById("eod-name").value,
    date: document.getElementById("eod-date").value,
    tasks: document.getElementById("eod-tasks").value,
    accomplishments: document.getElementById("eod-accomplishments").value,
    help_needed: document.getElementById("eod-help").value,
    loom_url: document.getElementById("eod-loom").value,
    transcript: document.getElementById("eod-transcript").value,
  };

  try {
    const resp = await fetch(API + "/api/eod/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    if (data.ok) {
      statusEl.textContent = "✅ EOD submitted! AI is generating your script...";
      statusEl.className = "eod-status-msg processing";
      // Poll for completion
      pollEodStatus(data.eod_id, statusEl);
      // Clear form
      document.getElementById("eod-tasks").value = "";
      document.getElementById("eod-accomplishments").value = "";
      document.getElementById("eod-help").value = "";
      document.getElementById("eod-loom").value = "";
      document.getElementById("eod-transcript").value = "";
    } else {
      statusEl.textContent = "❌ Error submitting EOD";
      statusEl.className = "eod-status-msg error";
    }
  } catch (err) {
    statusEl.textContent = "❌ " + err.message;
    statusEl.className = "eod-status-msg error";
  }
  btn.disabled = false;
  btn.textContent = "Submit EOD Report";
});

async function pollEodStatus(eodId, statusEl) {
  let attempts = 0;
  const maxAttempts = 30; // 30 * 3s = 90s max
  const interval = setInterval(async () => {
    attempts++;
    try {
      const resp = await fetch(API + `/api/eod/status/${eodId}`);
      const data = await resp.json();
      if (data.processing_status === "complete") {
        clearInterval(interval);
        statusEl.textContent = `✅ Script ready: "${data.script_title}"`;
        statusEl.className = "eod-status-msg";
        loadGeneratedScripts();
        loadEodReports();
      } else if (data.processing_status === "error") {
        clearInterval(interval);
        statusEl.textContent = "⚠️ Processing error — script may still be generated";
        statusEl.className = "eod-status-msg error";
      } else if (data.processing_status === "extracting") {
        statusEl.textContent = "🔍 Extracting insights from your EOD...";
      } else if (data.processing_status === "generating_script") {
        statusEl.textContent = "✍️ AI is writing your diary script...";
      }
    } catch (e) { /* ignore polling errors */ }
    if (attempts >= maxAttempts) {
      clearInterval(interval);
      statusEl.textContent = "⏳ Still processing — check back in a minute";
      statusEl.className = "eod-status-msg processing";
    }
  }, 3000);
}

// ─── Load Generated Scripts ───
async function loadGeneratedScripts() {
  for (const user of ["audrey", "justin"]) {
    const scripts = await fetch(API + `/api/scripts/${user}`).then(r => r.json());
    const container = document.getElementById(`scripts-${user}`);
    if (container) {
      container.innerHTML = "";
      scripts.forEach(s => {
        const card = document.createElement("div");
        card.className = "script-card";
        card.innerHTML = `
          <div class="sc-icon">📝</div>
          <div class="sc-info">
            <div class="sc-title">${s.title}</div>
            <div class="sc-meta">${fmtDate(s.date)} · Generated from EOD</div>
          </div>
          <span class="sc-badge ${s.status}">${s.status}</span>
        `;
        card.onclick = () => viewGeneratedScript(s.id);
        container.appendChild(card);
      });
      if (scripts.length === 0) {
        container.innerHTML = '<div style="color:var(--muted);font-size:14px;padding:12px">No scripts yet — submit an EOD report to generate one!</div>';
      }
    }
  }
  // Also update the main dashboard scripts list
  const allScripts = await fetch(API + `/api/scripts/${CURRENT_USER}`).then(r => r.json());
  const mainList = document.getElementById("eod-scripts-list");
  if (mainList) {
    mainList.innerHTML = "";
    allScripts.slice(0, 5).forEach(s => {
      const card = document.createElement("div");
      card.className = "script-card";
      card.innerHTML = `
        <div class="sc-icon">📝</div>
        <div class="sc-info">
          <div class="sc-title">${s.title}</div>
          <div class="sc-meta">${fmtDate(s.date)} · ${s.series}</div>
        </div>
        <span class="sc-badge ${s.status}">${s.status}</span>
      `;
      card.onclick = () => viewGeneratedScript(s.id);
      mainList.appendChild(card);
    });
    if (allScripts.length === 0) {
      mainList.innerHTML = '<div style="color:var(--muted);font-size:14px;padding:12px">No scripts generated yet. Submit an EOD report above!</div>';
    }
  }
}

async function viewGeneratedScript(scriptId) {
  const resp = await fetch(API + `/api/scripts/view/${scriptId}`);
  if (!resp.ok) { alert("Script not found"); return; }
  const data = await resp.json();
  const html = marked.parse(data.script_content);
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("content-modal").classList.remove("hidden");
}

// ─── Content Ideas ───
const SERIES_LABELS = {
  "diary-of-an-ai-va": "Diary of an AI VA",
  "diary-of-an-ai-ceo": "Diary of an AI CEO",
  "10x-va-training": "10X VA Training",
  "straight-ai": "Straight AI",
};

async function loadContentIdeas() {
  for (const user of ["audrey", "justin"]) {
    const ideas = await fetch(API + `/api/ideas/${user}`).then(r => r.json());
    const container = document.getElementById(`ideas-${user}`);
    if (!container) continue;
    container.innerHTML = "";
    if (ideas.length === 0) {
      container.innerHTML = '<div class="ideas-empty">No ideas yet — drop content ideas in the chat and they\'ll appear here!</div>';
      continue;
    }
    ideas.forEach(idea => {
      const card = document.createElement("div");
      card.className = "idea-card";
      const seriesLabel = SERIES_LABELS[idea.series] || idea.series;
      const urls = idea.source_urls ? idea.source_urls.split(",").map(u => u.trim()).filter(u => u).map(u => `<a href="${u}" target="_blank">${u.length > 50 ? u.slice(0, 50) + "..." : u}</a>`).join(" · ") : "";
      card.innerHTML = `
        <div class="idea-icon">💡</div>
        <div class="idea-body">
          <div class="idea-title">${idea.title}</div>
          ${idea.description ? `<div class="idea-desc">${idea.description}</div>` : ""}
          <div class="idea-meta">
            <span class="idea-series">${seriesLabel}</span>
            <span class="idea-priority ${idea.priority}">${idea.priority === "high" ? "🔥 High" : "Normal"}</span>
            <span class="idea-date">${fmtDate(idea.created_at?.split(" ")[0] || "")}</span>
          </div>
          ${urls ? `<div class="idea-urls">🔗 ${urls}</div>` : ""}
          ${idea.notes ? `<div class="idea-desc" style="margin-top:4px;font-style:italic">${idea.notes}</div>` : ""}
        </div>
        <button class="idea-status ${idea.status}" data-id="${idea.id}" data-status="${idea.status}">${idea.status}</button>
      `;
      card.querySelector(".idea-status").onclick = (e) => { e.stopPropagation(); cycleIdeaStatus(idea.id, idea.status, e.target); };
      container.appendChild(card);
    });
  }
}

async function cycleIdeaStatus(id, current, btn) {
  const order = ["idea", "scripting", "scheduled", "recorded", "published", "dropped"];
  const idx = order.indexOf(current);
  const ns = order[(idx + 1) % order.length];
  await fetch(API + `/api/ideas/${id}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: ns }),
  });
  btn.className = "idea-status " + ns;
  btn.textContent = ns;
  btn.dataset.status = ns;
}

// ─── EOD Reports Tab ───
let allEodReports = [];
let eodFilter = "all";

document.querySelectorAll(".eod-filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".eod-filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    eodFilter = btn.dataset.eodFilter;
    renderEodReports();
  });
});

async function loadEodReports() {
  try {
    allEodReports = await fetch(API + "/api/eod/reports").then(r => r.json());
  } catch (e) {
    allEodReports = [];
  }
  renderEodReports();
}

function renderEodReports() {
  const container = document.getElementById("eod-reports-list");
  if (!container) return;
  container.innerHTML = "";

  const filtered = eodFilter === "all" ? allEodReports : allEodReports.filter(r => r.user === eodFilter);

  if (filtered.length === 0) {
    container.innerHTML = '<div class="card" style="text-align:center;color:var(--muted);padding:32px">No EOD reports yet. Submit one from the Dashboard tab!</div>';
    return;
  }

  filtered.forEach(report => {
    const card = document.createElement("div");
    card.className = "card eod-report-card";
    const userColor = report.user === "audrey" ? "#f59e0b" : "#6366f1";
    const userInitial = report.user === "audrey" ? "A" : "J";
    const statusClass = report.processing_status === "complete" ? "complete" : report.processing_status === "error" ? "error" : "processing";

    // Parse AI extracted data
    let tasksHtml = "", accompHtml = "", projectsHtml = "", issuesHtml = "", solutionsHtml = "";
    try {
      const tasks = JSON.parse(report.tasks_extracted || "[]");
      if (tasks.length) tasksHtml = `<div class="eod-report-section"><strong>Tasks Extracted (${tasks.length}):</strong><ul>${tasks.map(t => `<li>${t}</li>`).join("")}</ul></div>`;
    } catch(e) {}
    try {
      const accomp = JSON.parse(report.accomplishments_extracted || "[]");
      if (accomp.length) accompHtml = `<div class="eod-report-section"><strong>Accomplishments (${accomp.length}):</strong><ul>${accomp.map(a => `<li>${a}</li>`).join("")}</ul></div>`;
    } catch(e) {}
    try {
      const projects = JSON.parse(report.projects || "[]");
      if (projects.length) projectsHtml = `<div class="eod-report-section"><strong>Projects (${projects.length}):</strong> ${projects.join(", ")}</div>`;
    } catch(e) {}
    try {
      const issues = JSON.parse(report.issues || "[]");
      if (issues.length) issuesHtml = `<div class="eod-report-section"><strong>Issues (${issues.length}):</strong><ul>${issues.map(i => `<li>${i}</li>`).join("")}</ul></div>`;
    } catch(e) {}
    try {
      const solutions = JSON.parse(report.solutions || "[]");
      if (solutions.length) solutionsHtml = `<div class="eod-report-section"><strong>Solutions (${solutions.length}):</strong><ul>${solutions.map(s => `<li>${s}</li>`).join("")}</ul></div>`;
    } catch(e) {}

    const scriptBtn = report.script_id
      ? `<button class="btn-secondary eod-script-btn" onclick="viewGeneratedScript(${report.script_id})">${report.script_title || "View Script"}</button>`
      : "";

    const loomLink = report.loom_url
      ? `<div class="eod-report-loom"><a href="${report.loom_url}" target="_blank">🎥 Watch Video Recap</a></div>`
      : "";

    card.innerHTML = `
      <div class="eod-report-header" style="border-left:4px solid ${userColor}">
        <div class="eod-report-avatar" style="background:${userColor}">${userInitial}</div>
        <div class="eod-report-meta">
          <div class="eod-report-name">${report.user.charAt(0).toUpperCase() + report.user.slice(1)}</div>
          <div class="eod-report-date">${fmtDate(report.date)} · ${report.date}</div>
        </div>
        <span class="eod-report-status ${statusClass}">${report.processing_status}</span>
      </div>
      ${loomLink}
      <div class="eod-report-raw">
        <div class="eod-report-section"><strong>Tasks:</strong><br>${report.tasks || "—"}</div>
        <div class="eod-report-section"><strong>Accomplishments:</strong><br>${report.accomplishments || "—"}</div>
        ${report.help_needed ? `<div class="eod-report-section"><strong>Needs Help:</strong><br>${report.help_needed}</div>` : ""}
      </div>
      ${(tasksHtml || accompHtml || projectsHtml || issuesHtml || solutionsHtml)
        ? `<details class="eod-report-ai"><summary>🤖 AI Extracted Insights</summary>${tasksHtml}${accompHtml}${projectsHtml}${issuesHtml}${solutionsHtml}${report.project_details ? `<div class="eod-report-section"><strong>Project Details:</strong><br>${report.project_details}</div>` : ""}${report.issue_details ? `<div class="eod-report-section"><strong>Issue Details:</strong><br>${report.issue_details}</div>` : ""}${report.solution_details ? `<div class="eod-report-section"><strong>Solution Details:</strong><br>${report.solution_details}</div>` : ""}</details>`
        : ""}
      ${scriptBtn ? `<div class="eod-report-script">${scriptBtn}</div>` : ""}
    `;
    container.appendChild(card);
  });
}

// ─── Init ───
async function init() {
  await Promise.all([loadStats(), loadSchedule(), loadEpisodes(), loadChecklist(), loadPrompts(), loadNotes(), loadAccountability(), loadGeneratedScripts(), loadContentIdeas(), loadEodReports()]);
  // Welcome chat message
  addChatBubble("Hey! I'm your content assistant. Drop content ideas here and I'll add them to the right person's tab. You can also brainstorm, refine scripts, or paste links and notes.", "assistant");
}

init();
