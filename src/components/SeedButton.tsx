"use client";

import { useState } from "react";

export function SeedButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSeed() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setMessage(data.message);
      if (data.message === "Seed data created") {
        window.location.reload();
      }
    } catch {
      setMessage("Failed to seed data");
    }
    setLoading(false);
  }

  return (
    <div>
      <button onClick={handleSeed} disabled={loading} className="btn-secondary text-sm">
        {loading ? "Seeding..." : "Load example offer & lead"}
      </button>
      {message && (
        <p className="mt-2 text-sm text-gray-500">{message}</p>
      )}
    </div>
  );
}
