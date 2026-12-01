"use client";

import { useState } from "react";
import { Button, Card } from "@/components/ui";

type Check = { id: string; label: string; ok: boolean; message: string };

export function HealthList({ initialChecks }: { initialChecks: Check[] }) {
  const [checks, setChecks] = useState(initialChecks);
  const [loading, setLoading] = useState(false);

  async function recheck() {
    setLoading(true);
    try {
      const res = await fetch("/api/health/recheck", { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; checks?: Check[] };
      if (data.ok && data.checks) setChecks(data.checks);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold">فحص الحالة</h1>
        <Button variant="outline" onClick={recheck} disabled={loading}>
          {loading ? "جارٍ الفحص..." : "إعادة الفحص"}
        </Button>
      </div>
      <ul className="space-y-3">
        {checks.map((c) => (
          <li
            key={c.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3"
          >
            <div>
              <p className="font-semibold">{c.label}</p>
              <p className="text-sm text-muted">{c.message}</p>
            </div>
            <span
              className={`mt-1 inline-flex h-3 w-3 rounded-full ${c.ok ? "bg-teal" : "bg-red-600"}`}
              aria-label={c.ok ? "سليم" : "مشكلة"}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
