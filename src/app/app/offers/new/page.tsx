"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/AppShell";
import Link from "next/link";

export default function NewOfferPage() {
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

    const { error: insertError } = await supabase.from("offers").insert({
      user_id: user.id,
      name: form.get("name") as string,
      target_persona: form.get("target_persona") as string,
      pain_points: form.get("pain_points") as string,
      value_prop: form.get("value_prop") as string,
      proof_points: form.get("proof_points") as string,
      call_to_action: form.get("call_to_action") as string,
      language: form.get("language") as string,
      tone: form.get("tone") as string,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push("/app/offers");
    router.refresh();
  }

  return (
    <AppShell>
      <div className="max-w-2xl">
        <Link href="/app/offers" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to offers
        </Link>
        <h1 className="mt-4 text-2xl font-bold">New offer</h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="name">
              Offer name *
            </label>
            <input id="name" name="name" className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="target_persona">
              Target persona
            </label>
            <input id="target_persona" name="target_persona" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="pain_points">
              Pain points
            </label>
            <textarea
              id="pain_points"
              name="pain_points"
              className="input min-h-[80px]"
              rows={3}
            />
          </div>
          <div>
            <label className="label" htmlFor="value_prop">
              Value proposition
            </label>
            <textarea
              id="value_prop"
              name="value_prop"
              className="input min-h-[80px]"
              rows={3}
            />
          </div>
          <div>
            <label className="label" htmlFor="proof_points">
              Proof points
            </label>
            <textarea
              id="proof_points"
              name="proof_points"
              className="input min-h-[80px]"
              rows={3}
              placeholder="Only include real proof — no invented case studies"
            />
          </div>
          <div>
            <label className="label" htmlFor="call_to_action">
              Call to action
            </label>
            <input
              id="call_to_action"
              name="call_to_action"
              className="input"
              placeholder="Would you be open to a 15-minute call this week?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="language">
                Language
              </label>
              <select id="language" name="language" className="input" defaultValue="English">
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="tone">
                Tone
              </label>
              <select id="tone" name="tone" className="input" defaultValue="concise">
                <option value="concise">Concise</option>
                <option value="friendly">Friendly</option>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create offer"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
