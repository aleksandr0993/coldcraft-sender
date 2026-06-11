import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { isResendConfigured } from "@/lib/resend";

const checklist = [
  {
    title: "SPF Record",
    description:
      "Add a TXT record to your domain DNS allowing Resend to send on your behalf.",
    example: "v=spf1 include:amazonses.com ~all",
    docs: "https://resend.com/docs/dashboard/domains/introduction",
  },
  {
    title: "DKIM Record",
    description:
      "Add the CNAME records provided by Resend in your domain dashboard.",
    example: "Provided by Resend after domain verification",
    docs: "https://resend.com/docs/dashboard/domains/introduction",
  },
  {
    title: "DMARC Record",
    description:
      "Add a DMARC policy to monitor and protect your domain from spoofing.",
    example: "v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com",
    docs: "https://resend.com/docs/dashboard/domains/introduction",
  },
  {
    title: "Sender Email",
    description:
      "Set RESEND_FROM_EMAIL to a verified address on your domain (e.g. hello@yourdomain.com).",
    example: process.env.RESEND_FROM_EMAIL || "hello@yourdomain.com",
    docs: "https://resend.com/docs/send-with-nextjs",
  },
  {
    title: "Unsubscribe Link",
    description:
      "ColdCraft automatically appends an unsubscribe footer to all sent emails. The link points to /api/unsubscribe.",
    example: `${process.env.APP_URL || "http://localhost:3000"}/api/unsubscribe?email=...&user=...`,
    docs: null,
  },
];

export default function DomainSettingsPage() {
  const resendConfigured = isResendConfigured();

  return (
    <AppShell>
      <div className="max-w-3xl">
        <Link
          href="/app/settings"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back to settings
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Domain setup</h1>
        <p className="mt-1 text-gray-500">
          Configure your sending domain before sending emails to leads.
          MVP supports test sends to yourself only.
        </p>

        <div
          className={`mt-6 rounded-lg p-4 text-sm ${
            resendConfigured
              ? "bg-green-50 border border-green-200 text-green-800"
              : "bg-yellow-50 border border-yellow-200 text-yellow-800"
          }`}
        >
          {resendConfigured
            ? "Resend is configured. Test sends are available."
            : "Resend is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL in your environment."}
        </div>

        <div className="mt-8 space-y-4">
          {checklist.map((item) => (
            <div key={item.title} className="card p-6">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{item.description}</p>
                  <code className="mt-2 block text-xs bg-gray-50 rounded p-2 text-gray-700 break-all">
                    {item.example}
                  </code>
                  {item.docs && (
                    <a
                      href={item.docs}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm text-brand-600 hover:underline"
                    >
                      View docs →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-600">
          <strong>Note:</strong> Production sending to leads requires a verified
          domain. The MVP only supports sending test emails to your own address
          configured in Settings.
        </div>
      </div>
    </AppShell>
  );
}
