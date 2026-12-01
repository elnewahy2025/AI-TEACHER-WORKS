"use client";

import { useState } from "react";
import { Card, Stepper } from "@/components/ui";
import { GoogleStep } from "./GoogleStep";
import { AiKeyStep } from "./AiKeyStep";
import { CapStep } from "./CapStep";
import { ModulesStep } from "./ModulesStep";

type SetupState = {
  workspaceId: string | null;
  googleConnected: boolean;
  aiConnected: boolean;
  aiHint?: string | null;
  monthlyCapMicros: number | null;
  enabledModules: string[];
  setupCompleted: boolean;
};

const STEPS = [
  { id: "google", label: "Google و Drive" },
  { id: "ai", label: "مفتاح AI" },
  { id: "cap", label: "حد الإنفاق" },
  { id: "modules", label: "الوحدات" },
];

export function SetupWizard({ initialState }: { initialState: SetupState }) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState(initialState);

  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink md:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="text-sm font-semibold text-teal">الإعداد الأول</p>
          <h1 className="mt-2 font-heading text-3xl font-bold">جهّز مساحة المعلم</h1>
        </div>
        <Card className="space-y-6">
          <Stepper steps={STEPS} current={step} />
          {step === 0 && (
            <GoogleStep connected={state.googleConnected} onNext={() => setStep(1)} />
          )}
          {step === 1 && (
            <AiKeyStep
              connected={state.aiConnected}
              hint={state.aiHint}
              onDone={(hint) => {
                setState((s) => ({ ...s, aiConnected: true, aiHint: hint }));
                setStep(2);
              }}
            />
          )}
          {step === 2 && (
            <CapStep
              initialMicros={state.monthlyCapMicros}
              onDone={(micros) => {
                setState((s) => ({ ...s, monthlyCapMicros: micros }));
                setStep(3);
              }}
            />
          )}
          {step === 3 && (
            <ModulesStep
              initialModules={state.enabledModules}
              onDone={(modules) => setState((s) => ({ ...s, enabledModules: modules }))}
            />
          )}
        </Card>
      </div>
    </main>
  );
}
