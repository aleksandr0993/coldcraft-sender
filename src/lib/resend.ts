import { Resend } from "resend";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(apiKey);
}

export function isResendConfigured(): boolean {
  return !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

export function buildUnsubscribeFooter(recipientEmail: string, userId: string): string {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const unsubscribeUrl = `${appUrl}/api/unsubscribe?email=${encodeURIComponent(recipientEmail)}&user=${userId}`;
  return `\n\n---\nYou received this email from ColdCraft. If you'd prefer not to receive emails, unsubscribe here: ${unsubscribeUrl}`;
}

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  fromName?: string;
  fromEmail?: string;
  userId: string;
}

export async function sendEmail(params: SendEmailParams) {
  const resend = getResendClient();
  const fromEmail = params.fromEmail || process.env.RESEND_FROM_EMAIL!;
  const fromName = params.fromName || "ColdCraft";
  const bodyWithFooter = params.body + buildUnsubscribeFooter(params.to, params.userId);

  const result = await resend.emails.send({
    from: `${fromName} <${fromEmail}>`,
    to: params.to,
    subject: params.subject,
    text: bodyWithFooter,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}
