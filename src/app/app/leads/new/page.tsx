"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/AppShell";
import Link from "next/link";

export default function NewLeadPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Not authenticated");
      setLoading(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("leads")
      .insert({
        user_id: user.id,
        linkedin_url: (form.get("linkedin_url") as string) || null,
        full_name: (form.get("full_name") as string) || null,
        title: (form.get("title") as string) || null,
        company_name: (form.get("company_name") as string) || null,
        company_domain: (form.get("company_domain") as string) || null,
        email: (form.get("email") as string) || null,
        pasted_profile_text: (form.get("pasted_profile_text") as string) || null,
        source: "manual",
        status: "new",
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/app/leads/${data.id}`);
    router.refresh();
  }

  return (
    <AppShell>
      <div className="max-w-2xl">
        <Link href="/app/leads" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to leads
        </Link>
        <h1 className="mt-4 text-2xl font-bold">New lead</h1>

        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
          LinkedIn scraping is disabled by design. The LinkedIn URL is stored as
          an identifier only. Paste profile or About text manually for
          personalization.
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="linkedin_url">
              LinkedIn URL (identifier only)
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              className="input"
              placeholder="https://www.linkedin.com/in/..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="full_name">
                Full name
              </label>
              <input id="full_name" name="full_name" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="title">
                Title
              </label>
              <input id="title" name="title" className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="company_name">
                Company name
              </label>
              <input id="company_name" name="company_name" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="company_domain">
                Company domain
              </label>
              <input
                id="company_domain"
                name="company_domain"
                className="input"
                placeholder="example.com"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="pasted_profile_text">
              Pasted LinkedIn / About text
            </label>
            <textarea
              id="pasted_profile_text"
              name="pasted_profile_text"
              className="input min-h-[120px]"
              rows={5}
              placeholder="Paste the lead's profile summary, About section, or any relevant context..."
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create lead"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
