import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateColdEmails } from "@/lib/claude";
import { enrichLead, isApolloConfigured } from "@/lib/apollo";
import { logApiCall } from "@/lib/server-utils";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { lead_id, offer_id } = body;

    if (!lead_id || !offer_id) {
      return NextResponse.json(
        { error: "lead_id and offer_id are required" },
        { status: 400 }
      );
    }

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("*")
      .eq("id", lead_id)
      .eq("user_id", user.id)
      .single();

    if (leadError || !lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const { data: offer, error: offerError } = await supabase
      .from("offers")
      .select("*")
      .eq("id", offer_id)
      .eq("user_id", user.id)
      .single();

    if (offerError || !offer) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    let apolloData = null;
    if (isApolloConfigured()) {
      apolloData = await enrichLead({
        email: lead.email,
        linkedin_url: lead.linkedin_url,
        company_domain: lead.company_domain,
        full_name: lead.full_name,
      });
      await logApiCall({
        provider: "apollo",
        endpoint: "people/match",
        status: apolloData ? "success" : "no_match",
      });
    }

    const { data: generated, costEstimate } = await generateColdEmails({
      lead: {
        full_name: lead.full_name,
        title: lead.title,
        company_name: lead.company_name,
        company_domain: lead.company_domain,
        email: lead.email,
        linkedin_url: lead.linkedin_url,
        pasted_profile_text: lead.pasted_profile_text,
      },
      offer: {
        name: offer.name,
        target_persona: offer.target_persona,
        pain_points: offer.pain_points,
        value_prop: offer.value_prop,
        proof_points: offer.proof_points,
        call_to_action: offer.call_to_action,
        language: offer.language,
        tone: offer.tone,
      },
      apolloData: apolloData?.raw ?? null,
    });

    await logApiCall({
      provider: "anthropic",
      endpoint: "messages/create",
      status: "success",
      costEstimate,
    });

    await supabase.from("research_items").delete().eq("lead_id", lead_id);
    await supabase.from("lead_research_cards").delete().eq("lead_id", lead_id);
    await supabase.from("email_generations").delete().eq("lead_id", lead_id);

    const { research_card, research_items, email_variants } = generated;

    await supabase.from("lead_research_cards").insert({
      lead_id,
      summary: research_card.summary,
      role_context: research_card.role_context,
      company_context: research_card.company_context,
      likely_pain_points: research_card.likely_pain_points,
      safe_personalization_angles: research_card.safe_personalization_angles,
      risky_or_unverified_claims: research_card.risky_or_unverified_claims,
    });

    if (research_items.length > 0) {
      await supabase.from("research_items").insert(
        research_items.map((item) => ({
          lead_id,
          source_type: item.source_type,
          source_url: item.source_url,
          claim: item.claim,
          confidence: item.confidence,
          used_in_email: item.used_in_email,
        }))
      );
    }

    const emailRecords = [];
    for (const variant of email_variants) {
      const { data: emailGen } = await supabase
        .from("email_generations")
        .insert({
          user_id: user.id,
          lead_id,
          offer_id,
          variant_type: variant.variant_type,
          subject: variant.subject,
          body: variant.body,
          personalization_notes: variant.personalization_notes,
          quality_score: variant.quality_score,
          risk_flags: variant.risk_flags,
        })
        .select()
        .single();
      if (emailGen) emailRecords.push(emailGen);
    }

    await supabase
      .from("leads")
      .update({ status: "researched" })
      .eq("id", lead_id);

    return NextResponse.json({
      research_card,
      research_items,
      email_variants,
      email_generations: emailRecords,
    });
  } catch (error) {
    console.error("Generate error:", error);
    await logApiCall({
      provider: "anthropic",
      endpoint: "messages/create",
      status: "error",
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}
