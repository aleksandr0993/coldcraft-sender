import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import type { Offer } from "@/types";

export default async function OffersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: offers } = await supabase
    .from("offers")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <AppShell>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Offers</h1>
            <p className="mt-1 text-gray-500">
              Define what you&apos;re selling and who you&apos;re targeting.
            </p>
          </div>
          <Link href="/app/offers/new" className="btn-primary">
            New offer
          </Link>
        </div>

        <div className="mt-8 space-y-4">
          {(offers as Offer[] | null)?.length === 0 && (
            <div className="card p-8 text-center text-gray-500">
              <p>No offers yet.</p>
              <Link
                href="/app/offers/new"
                className="text-brand-600 hover:underline mt-2 inline-block"
              >
                Create your first offer
              </Link>
            </div>
          )}
          {(offers as Offer[] | null)?.map((offer) => (
            <div key={offer.id} className="card p-6">
              <h3 className="font-semibold">{offer.name}</h3>
              {offer.target_persona && (
                <p className="mt-1 text-sm text-gray-500">
                  Target: {offer.target_persona}
                </p>
              )}
              {offer.value_prop && (
                <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                  {offer.value_prop}
                </p>
              )}
              <div className="mt-3 flex gap-2 text-xs text-gray-400">
                <span>{offer.language}</span>
                <span>·</span>
                <span>{offer.tone} tone</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
