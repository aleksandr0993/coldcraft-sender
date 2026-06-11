import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { SeedButton } from "@/components/SeedButton";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { count: offerCount } = await supabase
    .from("offers")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const { count: leadCount } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const { count: emailCount } = await supabase
    .from("email_generations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  return (
    <AppShell>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-gray-500">
          Research-first cold email copilot — not a spam platform.
        </p>

        <div className="mt-8 grid sm:grid-cols-3 gap-4">
          <div className="card p-6">
            <p className="text-sm text-gray-500">Offers</p>
            <p className="text-3xl font-bold mt-1">{offerCount ?? 0}</p>
            <Link
              href="/app/offers/new"
              className="text-sm text-brand-600 hover:underline mt-2 inline-block"
            >
              Create offer →
            </Link>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-500">Leads</p>
            <p className="text-3xl font-bold mt-1">{leadCount ?? 0}</p>
            <Link
              href="/app/leads/new"
              className="text-sm text-brand-600 hover:underline mt-2 inline-block"
            >
              Add lead →
            </Link>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-500">Emails generated</p>
            <p className="text-3xl font-bold mt-1">{emailCount ?? 0}</p>
          </div>
        </div>

        <div className="mt-8 card p-6">
          <h2 className="font-semibold">Quick start</h2>
          <ol className="mt-4 space-y-3 text-sm text-gray-600 list-decimal list-inside">
            <li>
              <Link href="/app/offers/new" className="text-brand-600 hover:underline">
                Create an offer
              </Link>{" "}
              with your value prop and proof points
            </li>
            <li>
              <Link href="/app/leads/new" className="text-brand-600 hover:underline">
                Add a lead
              </Link>{" "}
              with pasted profile text (no LinkedIn scraping)
            </li>
            <li>Generate research + 3 email variants on the lead detail page</li>
            <li>Copy, save, or send a test email to yourself</li>
          </ol>
          <div className="mt-4">
            <SeedButton />
          </div>
        </div>

        <div className="mt-6 bg-brand-50 border border-brand-100 rounded-lg p-4 text-sm text-brand-800">
          LinkedIn scraping is disabled by design. Paste profile text manually or
          use Apollo enrichment when configured.
        </div>
      </div>
    </AppShell>
  );
}
