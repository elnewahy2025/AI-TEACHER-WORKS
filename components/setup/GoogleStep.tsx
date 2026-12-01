"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui";

export function GoogleStep({
  connected,
  onNext,
}: {
  connected: boolean;
  onNext: () => void;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">ربط Google و Drive</h2>
      <p className="text-sm text-muted">
        سجّل الدخول بحساب Google المسموح به، وامنح صلاحية Drive لإنشاء ملفات التطبيق فقط.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => signIn("google", { callbackUrl: "/setup" })}
          variant={connected ? "outline" : "primary"}
        >
          {connected ? "إعادة ربط Google" : "ربط Google"}
        </Button>
        <Button onClick={onNext} variant="gold" disabled={!connected}>
          التالي
        </Button>
      </div>
      {connected ? (
        <p className="text-sm text-teal">تم ربط حساب Google بنجاح.</p>
      ) : (
        <p className="text-sm text-muted">أكمل الربط للمتابعة.</p>
      )}
    </section>
  );
}
