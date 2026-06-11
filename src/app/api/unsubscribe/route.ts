import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email");
  const userId = request.nextUrl.searchParams.get("user");

  if (!email || !userId) {
    return new NextResponse("Missing email or user parameter", { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("unsubscribes")
    .select("id")
    .eq("user_id", userId)
    .eq("recipient_email", email.toLowerCase())
    .maybeSingle();

  if (!existing) {
    await supabase.from("unsubscribes").insert({
      user_id: userId,
      recipient_email: email.toLowerCase(),
      reason: "link_click",
    });
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head><title>Unsubscribed</title></head>
      <body style="font-family: sans-serif; max-width: 480px; margin: 80px auto; text-align: center;">
        <h1>You've been unsubscribed</h1>
        <p>${email} will no longer receive emails from this sender via ColdCraft.</p>
      </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html" },
  });
}
