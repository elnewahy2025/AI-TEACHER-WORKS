type Step = { id: string; label: string };

type Props = {
  steps: Step[];
  current: number;
};

export function Stepper({ steps, current }: Props) {
  return (
    <ol className="flex flex-wrap gap-3" aria-label="الخطوات">
      {steps.map((step, index) => {
        const active = index === current;
        const done = index < current;
        return (
          <li key={step.id} className="flex items-center gap-2 text-sm">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border font-semibold ${
                done || active ? "border-teal bg-teal text-white" : "border-line bg-white text-muted"
              }`}
            >
              {index + 1}
            </span>
            <span className={active ? "font-semibold text-ink" : "text-muted"}>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
