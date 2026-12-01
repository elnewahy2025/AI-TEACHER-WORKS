"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";

export function AiKeyStep({
  connected,
  hint,
  onDone,
}: {
  connected: boolean;
  hint?: string | null;
  onDone: (hint: string) => void;
}) {
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/setup/ai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = (await res.json()) as { ok: boolean; hint?: string; error?: string };
      if (!res.ok || !data.ok || !data.hint) {
        setError(data.error ?? "تعذر التحقق من المفتاح. تأكد منه ثم أعد المحاولة.");
        return;
      }
      setKey("");
      onDone(data.hint);
    } catch {
      setError("حدث خطأ أثناء التحقق. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">مفتاح مزود الذكاء الاصطناعي</h2>
      <p className="text-sm text-muted">
        أدخل مفتاح Gemini. سيتم التحقق منه بطلب بسيط ثم حفظه مشفرًا، ولن يظهر كاملًا مرة أخرى.
      </p>
      <Input
        id="ai-key"
        label="مفتاح Gemini API"
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        autoComplete="off"
      />
      {connected && hint ? (
        <p className="text-sm text-teal">تم حفظ مفتاح صالح: {hint}</p>
      ) : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button onClick={submit} disabled={loading || key.trim().length < 8}>
        {loading ? "جارٍ التحقق..." : "تحقق واحفظ"}
      </Button>
    </section>
  );
}
