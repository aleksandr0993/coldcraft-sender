import Anthropic from "@anthropic-ai/sdk";
import type { GenerateResponse } from "@/types";

const SYSTEM_PROMPT = `You are ColdCraft, a research-first cold email copilot for solo founders and salespeople.

Your job is to analyze lead data and generate personalized cold emails that are honest, specific, and low-pressure.

CRITICAL RULES:
- LinkedIn URL is an identifier only. Do NOT claim to have viewed or scraped LinkedIn.
- Use ONLY the data provided: pasted profile text, company domain context, Apollo enrichment, and offer details.
- Max 90-130 words per email body.
- No fake familiarity or fake compliments.
- No unsupported claims. Do not say "I was impressed by your profile" unless there is a specific source-backed reason.
- Include a clear, low-pressure CTA.
- Avoid spammy words and exaggerated ROI claims.
- Do not invent case studies. Use only provided proof points.
- Make each of the 3 email variants meaningfully different.
- If not enough data exists, generate a safer generic-but-relevant version and add risk flags.

Generate exactly 3 email variants:
A. direct_pain — Direct pain-based approach
B. trigger_based — Trigger/research-based approach  
C. soft_networking — Soft networking / low-pressure approach

Quality score rubric (total 0-100):
- Relevance: 0-25
- Specific personalization: 0-20
- Source confidence: 0-15
- Offer clarity: 0-15
- CTA quality: 0-10
- Human tone: 0-10
- Compliance safety: 0-5

Respond with ONLY valid JSON matching this schema:
{
  "research_card": {
    "summary": string,
    "role_context": string,
    "company_context": string,
    "likely_pain_points": string[],
    "safe_personalization_angles": string[],
    "risky_or_unverified_claims": string[]
  },
  "research_items": [
    {
      "source_type": string,
      "source_url": string | null,
      "claim": string,
      "confidence": number,
      "used_in_email": boolean
    }
  ],
  "email_variants": [
    {
      "variant_type": "direct_pain" | "trigger_based" | "soft_networking",
      "subject": string,
      "body": string,
      "personalization_notes": string,
      "quality_score": number,
      "risk_flags": string[]
    }
  ]
}`;

export interface GenerateInput {
  lead: {
    full_name?: string | null;
    title?: string | null;
    company_name?: string | null;
    company_domain?: string | null;
    email?: string | null;
    linkedin_url?: string | null;
    pasted_profile_text?: string | null;
  };
  offer: {
    name: string;
    target_persona?: string | null;
    pain_points?: string | null;
    value_prop?: string | null;
    proof_points?: string | null;
    call_to_action?: string | null;
    language?: string;
    tone?: string;
  };
  apolloData?: Record<string, unknown> | null;
}

export async function generateColdEmails(
  input: GenerateInput
): Promise<{ data: GenerateResponse; costEstimate: number }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const client = new Anthropic({ apiKey });

  const userMessage = `Generate a research card and 3 cold email variants for this lead and offer.

LEAD DATA:
${JSON.stringify(input.lead, null, 2)}

OFFER:
${JSON.stringify(input.offer, null, 2)}

${input.apolloData ? `APOLLO ENRICHMENT:\n${JSON.stringify(input.apolloData, null, 2)}` : "APOLLO ENRICHMENT: Not available — use manual/pasted data only."}

Remember: LinkedIn scraping is disabled. The LinkedIn URL is for reference only. Base claims on provided sources only.`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [{ role: "user", content: userMessage }],
    system: SYSTEM_PROMPT,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  let jsonText = textBlock.text.trim();
  if (jsonText.startsWith("```")) {
    jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  const data = JSON.parse(jsonText) as GenerateResponse;

  const inputTokens = response.usage.input_tokens;
  const outputTokens = response.usage.output_tokens;
  const costEstimate = (inputTokens * 3 + outputTokens * 15) / 1_000_000;

  return { data, costEstimate };
}
