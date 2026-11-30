import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "gold" | "outline";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const styles: Record<Variant, string> = {
  primary: "bg-teal text-white hover:bg-teal/90",
  gold: "bg-gold text-ink hover:bg-gold/90",
  outline: "border border-line bg-white text-ink hover:bg-paper",
};

export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      className={`min-h-[46px] rounded-xl px-5 text-sm font-semibold transition ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
