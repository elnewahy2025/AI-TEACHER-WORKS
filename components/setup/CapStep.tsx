"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";

export function CapStep({
  initialMicros,
  onDone,
}: {
  initialMicros: number | null;
  onDone: (micros: number) => void;
}) {
  const [usd, setUsd] = useState(
    initialMicros ? String(initialMicros / 1_000_000) : "20",
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    const micros = Math.round(Number(usd) * 1_000_000);
    try {
      const res = await fetch("/api/setup/cap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyCapMicros: micros }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "تعذر حفظ الحد.");
        return;
      }
      onDone(micros);
    } catch {
      setError("تعذر حفظ الحد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">حد الإنفاق الشهري</h2>
      <p className="text-sm text-muted">حدد حدًا شهريًا بالدولار الأمريكي لحماية التكلفة.</p>
      <Input
        id="cap-usd"
        label="الحد الشهري (USD)"
        type="number"
        min="1"
        step="1"
        value={usd}
        onChange={(e) => setUsd(e.target.value)}
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button onClick={submit} disabled={loading || Number(usd) <= 0}>
        {loading ? "جارٍ الحفظ..." : "حفظ ومتابعة"}
      </Button>
    </section>
  );
}
