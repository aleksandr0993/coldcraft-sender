"use client";

import { useState } from "react";
import { getScoreColor, getConfidenceColor, VARIANT_LABELS } from "@/lib/format";
import type {
  LeadResearchCard,
  ResearchItem,
  EmailGeneration,
} from "@/types";

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button onClick={handleCopy} className="btn-secondary text-xs">
      {copied ? "Copied!" : label}
    </button>
  );
}

export function ResearchCardDisplay({
  card,
  researchItems,
}: {
  card: LeadResearchCard;
  researchItems: ResearchItem[];
}) {
  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">Research Card</h3>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-medium text-gray-500">Summary</p>
            <p className="mt-1">{card.summary}</p>
          </div>
          <div>
            <p className="font-medium text-gray-500">Role Context</p>
            <p className="mt-1">{card.role_context}</p>
          </div>
          <div>
            <p className="font-medium text-gray-500">Company Context</p>
            <p className="mt-1">{card.company_context}</p>
          </div>
          {card.likely_pain_points?.length > 0 && (
            <div>
              <p className="font-medium text-gray-500">Likely Pain Points</p>
              <ul className="mt-1 list-disc list-inside space-y-1">
                {card.likely_pain_points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          {card.safe_personalization_angles?.length > 0 && (
            <div>
              <p className="font-medium text-gray-500">
                Safe Personalization Angles
              </p>
              <ul className="mt-1 list-disc list-inside space-y-1">
                {card.safe_personalization_angles.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
          {card.risky_or_unverified_claims?.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="font-medium text-red-700">
                Risky or Unverified Claims
              </p>
              <ul className="mt-1 list-disc list-inside space-y-1 text-red-600">
                {card.risky_or_unverified_claims.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {researchItems.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Source-Backed Claims</h3>
          <div className="space-y-3">
            {researchItems.map((item) => (
              <div
                key={item.id}
                className="border border-gray-100 rounded-lg p-4 text-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="flex-1">{item.claim}</p>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded ${getConfidenceColor(item.confidence ?? 0)}`}
                  >
                    {Math.round((item.confidence ?? 0) * 100)}% confidence
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                  <span className="bg-gray-100 px-2 py-0.5 rounded">
                    {item.source_type}
                  </span>
                  {item.source_url && (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 hover:underline truncate max-w-xs"
                    >
                      {item.source_url}
                    </a>
                  )}
                  {item.used_in_email && (
                    <span className="text-green-600">Used in email</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface EmailVariantCardProps {
  email: EmailGeneration;
  onSendTest: (id: string) => void;
  sending: boolean;
}

export function EmailVariantCard({
  email,
  onSendTest,
  sending,
}: EmailVariantCardProps) {
  const fullText = `Subject: ${email.subject}\n\n${email.body}`;
  const riskFlags = (email.risk_flags as string[]) || [];

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded">
            {VARIANT_LABELS[email.variant_type || ""] ||
              email.variant_type}
          </span>
          <h4 className="mt-2 font-semibold">{email.subject}</h4>
        </div>
        {email.quality_score != null && (
          <span
            className={`text-sm font-bold px-3 py-1 rounded-lg ${getScoreColor(email.quality_score)}`}
          >
            {email.quality_score}/100
          </span>
        )}
      </div>

      <div className="text-sm whitespace-pre-wrap bg-gray-50 rounded-lg p-4 mb-4">
        {email.body}
      </div>

      {email.personalization_notes && (
        <p className="text-xs text-gray-500 mb-4">
          <span className="font-medium">Notes:</span>{" "}
          {email.personalization_notes}
        </p>
      )}

      {riskFlags.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <p className="text-xs font-medium text-yellow-800">Risk flags</p>
          <ul className="mt-1 list-disc list-inside text-xs text-yellow-700">
            {riskFlags.map((flag, i) => (
              <li key={i}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex gap-2">
        <CopyButton text={fullText} label="Copy email" />
        <CopyButton text={email.body || ""} label="Copy body" />
        <button
          onClick={() => onSendTest(email.id)}
          disabled={sending}
          className="btn-secondary text-xs"
        >
          {sending ? "Sending..." : "Send test to myself"}
        </button>
      </div>
    </div>
  );
}
