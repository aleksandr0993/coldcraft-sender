import { createClient } from "@/lib/supabase/server";

export async function logApiCall(params: {
  provider: string;
  endpoint: string;
  status: string;
  costEstimate?: number;
}) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("api_logs").insert({
      user_id: user.id,
      provider: params.provider,
      endpoint: params.endpoint,
      status: params.status,
      cost_estimate: params.costEstimate ?? null,
    });
  } catch (error) {
    console.error("Failed to log API call:", error);
  }
}

export async function isUnsubscribed(
  userId: string,
  recipientEmail: string
): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("unsubscribes")
    .select("id")
    .eq("user_id", userId)
    .eq("recipient_email", recipientEmail.toLowerCase())
    .maybeSingle();

  return !!data;
}

export async function seedExampleData(userId: string) {
  const supabase = await createClient();

  const { data: existingOffers } = await supabase
    .from("offers")
    .select("id")
    .eq("user_id", userId)
    .limit(1);

  if (existingOffers && existingOffers.length > 0) {
    return { message: "Seed data already exists" };
  }

  const { data: offer } = await supabase
    .from("offers")
    .insert({
      user_id: userId,
      name: "ColdCraft Beta Outreach",
      target_persona: "Solo founders and solo salespeople doing outbound",
      pain_points:
        "Writing personalized cold emails takes too long; generic templates get ignored; fear of sounding spammy or making unsupported claims",
      value_prop:
        "ColdCraft is a research-first copilot that turns lead context into 3 honest, personalized email variants with source-backed claims and quality scores",
      proof_points:
        "Generates research cards with confidence scores; 3 distinct email angles; built-in compliance guardrails; no LinkedIn scraping",
      call_to_action: "Would you be open to a 15-minute demo this week?",
      language: "English",
      tone: "concise",
    })
    .select()
    .single();

  await supabase.from("leads").insert({
    user_id: userId,
    linkedin_url: "https://www.linkedin.com/in/example-founder",
    full_name: "Alex Chen",
    title: "Founder & CEO",
    company_name: "Pipeline Labs",
    company_domain: "pipelinelabs.io",
    email: "alex@pipelinelabs.io",
    pasted_profile_text:
      "Building Pipeline Labs — helping B2B teams automate research workflows. Previously led sales at a Series B SaaS company. Passionate about outbound that doesn't feel like spam. Based in Austin, TX.",
    source: "manual",
    status: "new",
  });

  return { message: "Seed data created", offerId: offer?.id };
}
