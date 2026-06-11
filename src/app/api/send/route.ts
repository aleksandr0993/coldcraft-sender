import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail, isResendConfigured } from "@/lib/resend";
import { isUnsubscribed, logApiCall } from "@/lib/server-utils";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isResendConfigured()) {
      return NextResponse.json(
        { error: "Email sending is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL." },
        { status: 503 }
      );
    }

    const { email_generation_id, recipient_email } = await request.json();

    if (!email_generation_id || !recipient_email) {
      return NextResponse.json(
        { error: "email_generation_id and recipient_email are required" },
        { status: 400 }
      );
    }

    const unsubscribed = await isUnsubscribed(user.id, recipient_email);
    if (unsubscribed) {
      return NextResponse.json(
        { error: "Recipient has unsubscribed" },
        { status: 403 }
      );
    }

    const { data: emailGen } = await supabase
      .from("email_generations")
      .select("*")
      .eq("id", email_generation_id)
      .eq("user_id", user.id)
      .single();

    if (!emailGen) {
      return NextResponse.json({ error: "Email not found" }, { status: 404 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    const result = await sendEmail({
      to: recipient_email,
      subject: `[TEST] ${emailGen.subject}`,
      body: emailGen.body || "",
      fromName: profile?.default_sender_name || undefined,
      fromEmail: profile?.default_sender_email || undefined,
      userId: user.id,
    });

    await supabase.from("sends").insert({
      user_id: user.id,
      email_generation_id,
      recipient_email,
      resend_message_id: result?.id ?? null,
      status: "sent",
      sent_at: new Date().toISOString(),
    });

    await logApiCall({
      provider: "resend",
      endpoint: "emails/send",
      status: "success",
    });

    return NextResponse.json({ success: true, messageId: result?.id });
  } catch (error) {
    console.error("Send error:", error);
    await logApiCall({
      provider: "resend",
      endpoint: "emails/send",
      status: "error",
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Send failed" },
      { status: 500 }
    );
  }
}
