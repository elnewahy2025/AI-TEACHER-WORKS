type Props = {
  label: string;
  tone?: "neutral" | "teal" | "gold";
};

const tones = {
  neutral: "bg-paper text-ink border-line",
  teal: "bg-teal/10 text-teal border-teal/20",
  gold: "bg-gold/15 text-ink border-gold/30",
};

export function Chip({ label, tone = "neutral" }: Props) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${tones[tone]}`}>
      {label}
    </span>
  );
}
