import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { LeadDetailClient } from "@/components/LeadDetailClient";
import type { Lead, Offer, LeadResearchCard, ResearchItem, EmailGeneration, Profile } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: lead } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!lead) notFound();

  const { data: offers } = await supabase
    .from("offers")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const { data: researchCards } = await supabase
    .from("lead_research_cards")
    .select("*")
    .eq("lead_id", id)
    .order("created_at", { ascending: false })
    .limit(1);

  const { data: researchItems } = await supabase
    .from("research_items")
    .select("*")
    .eq("lead_id", id)
    .order("confidence", { ascending: false });

  const { data: emailGenerations } = await supabase
    .from("email_generations")
    .select("*")
    .eq("lead_id", id)
    .order("created_at", { ascending: false });

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user!.id)
    .single();

  const typedLead = lead as Lead;
  const card = researchCards?.[0] as LeadResearchCard | undefined;

  return (
    <AppShell>
      <div className="max-w-4xl">
        <Link href="/app/leads" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to leads
        </Link>

        <div className="mt-4 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {typedLead.full_name || "Unnamed lead"}
            </h1>
            <p className="mt-1 text-gray-500">
              {[typedLead.title, typedLead.company_name]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded ${
              typedLead.status === "researched"
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {typedLead.status}
          </span>
        </div>

        <div className="mt-6 card p-6 text-sm space-y-2">
          {typedLead.linkedin_url && (
            <p>
              <span className="text-gray-500">LinkedIn:</span>{" "}
              <a
                href={typedLead.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline"
              >
                {typedLead.linkedin_url}
              </a>
              <span className="ml-2 text-xs text-gray-400">
                (identifier only — not scraped)
              </span>
            </p>
          )}
          {typedLead.email && (
            <p>
              <span className="text-gray-500">Email:</span> {typedLead.email}
            </p>
          )}
          {typedLead.company_domain && (
            <p>
              <span className="text-gray-500">Domain:</span>{" "}
              {typedLead.company_domain}
            </p>
          )}
          {typedLead.pasted_profile_text && (
            <div>
              <p className="text-gray-500 mb-1">Pasted profile text:</p>
              <p className="bg-gray-50 rounded-lg p-3 whitespace-pre-wrap">
                {typedLead.pasted_profile_text}
              </p>
            </div>
          )}
        </div>

        <div className="mt-8">
          <LeadDetailClient
            lead={typedLead}
            offers={(offers as Offer[]) || []}
            researchCard={card ?? null}
            researchItems={(researchItems as ResearchItem[]) || []}
            emailGenerations={(emailGenerations as EmailGeneration[]) || []}
            profile={(profile as Profile) ?? null}
          />
        </div>
      </div>
    </AppShell>
  );
}
