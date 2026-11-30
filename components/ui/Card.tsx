import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement>;

export function Card({ className = "", ...props }: Props) {
  return (
    <div
      className={`rounded-card border border-line bg-white p-6 shadow-card ${className}`}
      {...props}
    />
  );
}
