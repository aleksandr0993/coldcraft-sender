export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  company_name: string | null;
  default_sender_name: string | null;
  default_sender_email: string | null;
  created_at: string;
}

export interface Offer {
  id: string;
  user_id: string;
  name: string;
  target_persona: string | null;
  pain_points: string | null;
  value_prop: string | null;
  proof_points: string | null;
  call_to_action: string | null;
  language: string;
  tone: string;
  created_at: string;
}

export interface Lead {
  id: string;
  user_id: string;
  linkedin_url: string | null;
  full_name: string | null;
  title: string | null;
  company_name: string | null;
  company_domain: string | null;
  email: string | null;
  pasted_profile_text: string | null;
  source: string;
  status: string;
  created_at: string;
}

export interface ResearchItem {
  id: string;
  lead_id: string;
  source_type: string | null;
  source_url: string | null;
  claim: string;
  confidence: number | null;
  used_in_email: boolean;
  created_at: string;
}

export interface LeadResearchCard {
  id: string;
  lead_id: string;
  summary: string | null;
  role_context: string | null;
  company_context: string | null;
  likely_pain_points: string[];
  safe_personalization_angles: string[];
  risky_or_unverified_claims: string[];
  created_at: string;
}

export interface EmailGeneration {
  id: string;
  user_id: string;
  lead_id: string;
  offer_id: string | null;
  variant_type: string | null;
  subject: string | null;
  body: string | null;
  personalization_notes: string | null;
  quality_score: number | null;
  risk_flags: string[];
  created_at: string;
}

export interface Send {
  id: string;
  user_id: string;
  email_generation_id: string | null;
  recipient_email: string | null;
  resend_message_id: string | null;
  status: string | null;
  sent_at: string | null;
}

export type VariantType = "direct_pain" | "trigger_based" | "soft_networking";

export interface GenerateResearchCard {
  summary: string;
  role_context: string;
  company_context: string;
  likely_pain_points: string[];
  safe_personalization_angles: string[];
  risky_or_unverified_claims: string[];
}

export interface GenerateResearchItem {
  source_type: string;
  source_url: string | null;
  claim: string;
  confidence: number;
  used_in_email: boolean;
}

export interface GenerateEmailVariant {
  variant_type: VariantType;
  subject: string;
  body: string;
  personalization_notes: string;
  quality_score: number;
  risk_flags: string[];
}

export interface GenerateResponse {
  research_card: GenerateResearchCard;
  research_items: GenerateResearchItem[];
  email_variants: GenerateEmailVariant[];
}

export interface ApolloEnrichment {
  full_name?: string;
  title?: string;
  company_name?: string;
  company_domain?: string;
  email?: string;
  linkedin_url?: string;
  raw?: Record<string, unknown>;
}
