export interface IntakeMessage {
  role: "assistant" | "user";
  content: string;
}

export interface IntakeQuestion {
  id: string;
  label: string;
  prompt: string;
  placeholder: string;
}

export interface FleetDefinition {
  id: string;
  title: string;
  bucket: string;
  featured: boolean;
  audience: string;
  use_cases: string[];
  keywords: string[];
  recommended_repos: string[];
  prerequisites: string[];
  cta: string;
  follow_up_asset: string;
  default_sequence_tag: string;
  newsletter_segment: string;
  reinforcement_available?: boolean;
  reinforcement_repo?: string;
  reinforcement_summary?: string;
  reinforcement_features?: string[];
}

export interface RecommendationResult {
  primaryFleet: FleetDefinition;
  secondaryFleet: FleetDefinition | null;
  summary: string;
  projectSpecs: string;
  planMarkdown: string;
}

export interface LeadSyncResult {
  destination: string;
  status: string;
  message: string;
}
