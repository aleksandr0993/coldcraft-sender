"use client";

import { useState } from "react";
import {
  ResearchCardDisplay,
  EmailVariantCard,
} from "@/components/ResearchAndEmails";
import type {
  Lead,
  Offer,
  LeadResearchCard,
  ResearchItem,
  EmailGeneration,
  Profile,
} from "@/types";

interface LeadDetailClientProps {
  lead: Lead;
  offers: Offer[];
  researchCard: LeadResearchCard | null;
  researchItems: ResearchItem[];
  emailGenerations: EmailGeneration[];
  profile: Profile | null;
}

export function LeadDetailClient({
  lead,
  offers,
  researchCard,
  researchItems,
  emailGenerations,
  profile,
}: LeadDetailClientProps) {
  const [selectedOfferId, setSelectedOfferId] = useState(offers[0]?.id || "");
  const [generating, setGenerating] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [card, setCard] = useState(researchCard);
  const [items, setItems] = useState(researchItems);
  const [emails, setEmails] = useState(emailGenerations);

  async function handleGenerate() {
    if (!selectedOfferId) {
      setError("Please select an offer");
      return;
    }

    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: lead.id, offer_id: selectedOfferId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      setCard({
        id: "",
        lead_id: lead.id,
        summary: data.research_card.summary,
        role_context: data.research_card.role_context,
        company_context: data.research_card.company_context,
        likely_pain_points: data.research_card.likely_pain_points,
        safe_personalization_angles:
          data.research_card.safe_personalization_angles,
        risky_or_unverified_claims:
          data.research_card.risky_or_unverified_claims,
        created_at: new Date().toISOString(),
      });

      setItems(
        data.research_items.map(
          (item: Omit<ResearchItem, "id" | "lead_id" | "created_at">, i: number) => ({
            ...item,
            id: `temp-${i}`,
            lead_id: lead.id,
            created_at: new Date().toISOString(),
          })
        )
      );

      setEmails(data.email_generations || []);
      setSuccess("Research and emails generated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    }

    setGenerating(false);
  }

  async function handleSendTest(emailGenerationId: string) {
    const recipientEmail = profile?.default_sender_email;
    if (!recipientEmail) {
      setError(
        "Set your default sender email in Settings before sending test emails."
      );
      return;
    }

    setSendingId(emailGenerationId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email_generation_id: emailGenerationId,
          recipient_email: recipientEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Send failed");
      }

      setSuccess(`Test email sent to ${recipientEmail}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    }

    setSendingId(null);
  }

  return (
    <div className="space-y-8">
      <div className="card p-6">
        <h2 className="font-semibold mb-4">Generate research + emails</h2>
        {offers.length === 0 ? (
          <p className="text-sm text-gray-500">
            Create an offer first before generating emails.
          </p>
        ) : (
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="label" htmlFor="offer">
                Select offer
              </label>
              <select
                id="offer"
                className="input"
                value={selectedOfferId}
                onChange={(e) => setSelectedOfferId(e.target.value)}
              >
                {offers.map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="btn-primary"
            >
              {generating
                ? "Generating..."
                : card
                  ? "Regenerate"
                  : "Generate research + emails"}
            </button>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-3 text-sm text-green-600">{success}</p>}
      </div>

      {card && (
        <ResearchCardDisplay card={card} researchItems={items} />
      )}

      {emails.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Email Variants</h2>
          <div className="space-y-6">
            {emails.map((email) => (
              <EmailVariantCard
                key={email.id}
                email={email}
                onSendTest={handleSendTest}
                sending={sendingId === email.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
