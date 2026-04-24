// ─── Form Data Types ────────────────────────────────────────────────────────

export interface IntakeFormData {
  articleUrl: string;
  reasons: RemovalReason[];
  contextAnswers: Record<string, string>;
}

export interface UnlockFormData {
  name: string;
  email: string;
}

// ─── Contact Types ──────────────────────────────────────────────────────────

export interface EditorContact {
  name: string;
  title: string;
  email: string;
  found: boolean;
}

export interface EditorialDesk {
  name: string;
  email: string;
  found: boolean;
}

// ─── Submission Result ──────────────────────────────────────────────────────

export interface SubmissionResult {
  id: string;
  letter: string;
  subject: string;
  editorContact: EditorContact;
  editorialDesk: EditorialDesk;
  articleTitle: string;
  publicationName: string;
}

// ─── Enums ──────────────────────────────────────────────────────────────────

export enum RemovalReason {
  INACCURATE = "INACCURATE",
  OUTDATED = "OUTDATED",
  DEFAMATORY = "DEFAMATORY",
  PRIVACY_VIOLATION = "PRIVACY_VIOLATION",
  MISLEADING = "MISLEADING",
  IRRELEVANT = "IRRELEVANT",
  RESOLVED_MATTER = "RESOLVED_MATTER",
  OTHER = "OTHER",
}

export enum ScrapeStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETE = "COMPLETE",
  FAILED = "FAILED",
}

export enum LetterStatus {
  PENDING = "PENDING",
  GENERATING = "GENERATING",
  COMPLETE = "COMPLETE",
  FAILED = "FAILED",
}

export enum JobType {
  SCRAPE = "SCRAPE",
  GENERATE_LETTER = "GENERATE_LETTER",
  HUBSPOT_SYNC = "HUBSPOT_SYNC",
  SLACK_ALERT = "SLACK_ALERT",
  FOLLOWUP = "FOLLOWUP",
}

export enum JobStatus {
  QUEUED = "QUEUED",
  PROCESSING = "PROCESSING",
  COMPLETE = "COMPLETE",
  FAILED = "FAILED",
}

// ─── Reason Display Labels ──────────────────────────────────────────────────

export const REMOVAL_REASON_LABELS: Record<RemovalReason, string> = {
  [RemovalReason.INACCURATE]: "Contains inaccurate information",
  [RemovalReason.OUTDATED]: "Information is outdated",
  [RemovalReason.DEFAMATORY]: "Content is defamatory",
  [RemovalReason.PRIVACY_VIOLATION]: "Violates my privacy",
  [RemovalReason.MISLEADING]: "Misleading or out of context",
  [RemovalReason.IRRELEVANT]: "No longer relevant",
  [RemovalReason.RESOLVED_MATTER]: "The matter has been resolved",
  [RemovalReason.OTHER]: "Other reason",
};
