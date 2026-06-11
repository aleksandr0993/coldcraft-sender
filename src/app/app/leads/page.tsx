import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import type { Lead } from "@/types";

export default async function LeadsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <AppShell>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Leads</h1>
            <p className="mt-1 text-gray-500">
              Manage leads with manual profile text — no scraping.
            </p>
          </div>
          <Link href="/app/leads/new" className="btn-primary">
            New lead
          </Link>
        </div>

        <div className="mt-8 space-y-4">
          {(leads as Lead[] | null)?.length === 0 && (
            <div className="card p-8 text-center text-gray-500">
              <p>No leads yet.</p>
              <Link
                href="/app/leads/new"
                className="text-brand-600 hover:underline mt-2 inline-block"
              >
                Add your first lead
              </Link>
            </div>
          )}
          {(leads as Lead[] | null)?.map((lead) => (
            <Link
              key={lead.id}
              href={`/app/leads/${lead.id}`}
              className="card p-6 block hover:border-brand-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">
                    {lead.full_name || "Unnamed lead"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {[lead.title, lead.company_name].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    lead.status === "researched"
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {lead.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
