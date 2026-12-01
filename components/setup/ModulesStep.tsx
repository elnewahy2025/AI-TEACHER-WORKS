"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Chip } from "@/components/ui";

const MODULES = [
  { id: "lessons", label: "الدروس" },
  { id: "templates", label: "القوالب" },
  { id: "plans", label: "الخطط" },
  { id: "images", label: "الصور" },
  { id: "videos", label: "الفيديو" },
  { id: "games", label: "الألعاب" },
  { id: "exams", label: "الاختبارات" },
];

export function ModulesStep({
  initialModules,
  onDone,
}: {
  initialModules: string[];
  onDone: (modules: string[]) => void;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(
    initialModules.length ? initialModules : MODULES.map((m) => m.id),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  }

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/setup/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabledModules: selected }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "تعذر حفظ الوحدات.");
        return;
      }
      onDone(selected);
      router.push("/");
      router.refresh();
    } catch {
      setError("تعذر حفظ الوحدات.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">الوحدات المفعلة</h2>
      <p className="text-sm text-muted">اختر الوحدات التي تريد تفعيلها الآن.</p>
      <div className="flex flex-wrap gap-2">
        {MODULES.map((m) => {
          const active = selected.includes(m.id);
          return (
            <button key={m.id} type="button" onClick={() => toggle(m.id)}>
              <Chip label={m.label} tone={active ? "teal" : "neutral"} />
            </button>
          );
        })}
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button onClick={submit} disabled={loading || selected.length === 0}>
        {loading ? "جارٍ الإنهاء..." : "إنهاء الإعداد"}
      </Button>
    </section>
  );
}
