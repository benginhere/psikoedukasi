import type { ComponentProps } from "react";

/* Kolom formulir dengan label (Figma 36:391). */
export function Field({
  label,
  hint,
  id,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string; id: string }) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={id} className="t-label-sm flex flex-col gap-2">
        {label}
        <input
          id={id}
          className="t-body h-[52px] w-full rounded-[14px] border-[1.5px] border-line bg-card px-4 font-normal text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-rose-600"
          {...props}
        />
      </label>
      {hint && <p className="t-caption text-ink-muted">{hint}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="t-caption w-full rounded-[14px] bg-rose-50 px-3.5 py-3 text-rose-700">
      {message}
    </p>
  );
}
