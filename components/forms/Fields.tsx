"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

const controlBase =
  "w-full rounded-xl border bg-white px-4 text-[15px] text-ink transition-colors " +
  "placeholder:text-muted/60 focus:outline-none focus-visible:outline-none " +
  "focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25";

const controlState = (invalid?: boolean) =>
  invalid ? "border-red-400 bg-red-50/40" : "border-line hover:border-navy-900/25";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  optional,
  optionalLabel,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  optionalLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-2 text-sm font-semibold text-navy-900"
      >
        {label}
        {optional && optionalLabel ? (
          <span className="text-xs font-normal text-muted">
            ({optionalLabel})
          </span>
        ) : null}
      </label>

      {children}

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput({
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      aria-invalid={error ? true : undefined}
      className={cn(controlBase, controlState(!!error), "h-12", className)}
    />
  );
}

export function TextArea({
  error,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return (
    <textarea
      {...props}
      aria-invalid={error ? true : undefined}
      className={cn(controlBase, controlState(!!error), "py-3 leading-relaxed", className)}
    />
  );
}

export function Select({
  error,
  placeholder,
  options,
  className,
  ...props
}: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  error?: string;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="relative">
      <select
        {...props}
        aria-invalid={error ? true : undefined}
        className={cn(
          controlBase,
          controlState(!!error),
          "h-12 appearance-none pe-11",
          className,
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m5 7.5 5 5 5-5" />
      </svg>
    </div>
  );
}

/** Segmented pill group — reads better than radio dots for 2–3 short choices. */
export function RadioGroup({
  name,
  options,
  defaultValue,
  error,
}: {
  name: string;
  options: Array<{ value: string; label: string }>;
  defaultValue?: string;
  error?: string;
}) {
  const groupId = useId();

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 rounded-xl border p-1.5",
        error ? "border-red-400 bg-red-50/40" : "border-line bg-white",
      )}
    >
      {options.map((option) => (
        <div key={option.value} className="flex-1">
          <input
            type="radio"
            id={`${groupId}-${option.value}`}
            name={name}
            value={option.value}
            defaultChecked={defaultValue === option.value}
            className="peer sr-only"
          />
          <label
            htmlFor={`${groupId}-${option.value}`}
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center rounded-lg px-3",
              "text-sm font-semibold text-muted transition-colors",
              "hover:bg-tint hover:text-navy-900",
              "peer-checked:bg-navy-900 peer-checked:text-white",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-gold-500/40",
            )}
          >
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
}

export function Checkbox({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  const id = useId();

  return (
    <div className="flex items-center gap-3">
      <input
        type="checkbox"
        id={id}
        name={name}
        defaultChecked={defaultChecked}
        className="h-5 w-5 cursor-pointer rounded border-line text-navy-900 accent-navy-900 focus-visible:ring-2 focus-visible:ring-gold-500/40"
      />
      <label
        htmlFor={id}
        className="cursor-pointer text-sm font-medium text-navy-900"
      >
        {label}
      </label>
    </div>
  );
}
