import { createClient } from "@/lib/supabase/server";
import { SettingsPageClient } from "@/components/SettingsForm";
import type { Profile } from "@/types";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user!.id)
    .single();

  return <SettingsPageClient profile={(profile as Profile) ?? null} />;
}
