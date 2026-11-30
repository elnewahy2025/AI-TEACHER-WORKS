import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
};

export function Input({ id, label, className = "", ...props }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        className={`min-h-[46px] rounded-xl border border-line bg-white px-4 text-ink outline-none focus:border-teal ${className}`}
        {...props}
      />
    </div>
  );
}
