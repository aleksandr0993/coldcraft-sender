"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/AppShell";
import Link from "next/link";
import type { Profile } from "@/types";

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.get("full_name") as string,
        company_name: form.get("company_name") as string,
        default_sender_name: form.get("default_sender_name") as string,
        default_sender_email: form.get("default_sender_email") as string,
      })
      .eq("user_id", user.id);

    setMessage(error ? error.message : "Settings saved");
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="label" htmlFor="full_name">
          Your name
        </label>
        <input
          id="full_name"
          name="full_name"
          className="input"
          defaultValue={profile?.full_name || ""}
        />
      </div>
      <div>
        <label className="label" htmlFor="company_name">
          Company name
        </label>
        <input
          id="company_name"
          name="company_name"
          className="input"
          defaultValue={profile?.company_name || ""}
        />
      </div>
      <div>
        <label className="label" htmlFor="default_sender_name">
          Default sender name
        </label>
        <input
          id="default_sender_name"
          name="default_sender_name"
          className="input"
          defaultValue={profile?.default_sender_name || ""}
        />
      </div>
      <div>
        <label className="label" htmlFor="default_sender_email">
          Default sender email (for test sends)
        </label>
        <input
          id="default_sender_email"
          name="default_sender_email"
          type="email"
          className="input"
          defaultValue={profile?.default_sender_email || ""}
        />
        <p className="mt-1 text-xs text-gray-500">
          Test emails are sent to this address.
        </p>
      </div>

      {message && (
        <p
          className={`text-sm ${message.includes("saved") ? "text-green-600" : "text-red-600"}`}
        >
          {message}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}

export function SettingsPageClient({ profile }: { profile: Profile | null }) {
  return (
    <AppShell>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-gray-500">Manage your profile and sender details.</p>

        <div className="mt-8 card p-6">
          <SettingsForm profile={profile} />
        </div>

        <div className="mt-6">
          <Link
            href="/app/settings/domain"
            className="card p-6 block hover:border-brand-300 transition-colors"
          >
            <h3 className="font-semibold">Domain setup</h3>
            <p className="mt-1 text-sm text-gray-500">
              Configure SPF, DKIM, DMARC, and sender email for production
              sending via Resend.
            </p>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
