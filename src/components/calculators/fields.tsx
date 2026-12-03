"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { cn } from "@/lib/utils/cn";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** Small "(i)" tooltip — hover on desktop, focus/tap on touch screens. */
export function InfoTip({ text, label }: { text: string; label: string }) {
  return (
    <span className="tip relative inline-flex">
      <button
        type="button"
        aria-label={`More info about ${label}`}
        className="flex h-4 w-4 items-center justify-center rounded-full border border-line-strong text-[10px] font-semibold leading-none text-ink-faint transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        i
      </button>
      <span
        role="tooltip"
        className="tip-bubble pointer-events-none absolute bottom-full left-1/2 z-40 mb-1.5 w-56 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs font-normal leading-snug text-white shadow-lg"
      >
        {text}
      </span>
    </span>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="mt-1 text-xs font-medium text-danger">
      {message}
    </p>
  );
}

interface BaseFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  perUnit?: string;
  className?: string;
}

function fieldHint(id: string, error: string | null | undefined, hint: string | undefined) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function MoneyField({
  id,
  label,
  value,
  onChange,
  currency,
  error,
  hint,
  perUnit,
  className,
}: BaseFieldProps & { currency: CurrencyCode }) {
  const symbol = getCurrency(currency).symbol;
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-ink">
        {label}
        {perUnit ? <span className="text-xs font-normal text-ink-faint">({perUnit})</span> : null}
        {hint ? <InfoTip label={label} text={hint} /> : null}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldHint(id, error, hint)}
          className={cn(
            "h-10 w-full rounded-lg border bg-surface px-3 pr-12 text-sm tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            error ? "border-danger" : "border-line-strong focus-visible:border-brand",
          )}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-faint">
          {symbol}
        </span>
      </div>
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PercentField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  className,
}: BaseFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-ink">
        {label}
        {hint ? <InfoTip label={label} text={hint} /> : null}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldHint(id, error, hint)}
          className={cn(
            "h-10 w-full rounded-lg border bg-surface px-3 pr-8 text-sm tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            error ? "border-danger" : "border-line-strong focus-visible:border-brand",
          )}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-faint">
          %
        </span>
      </div>
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  perUnit,
  className,
}: BaseFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-ink">
        {label}
        {perUnit ? <span className="text-xs font-normal text-ink-faint">({perUnit})</span> : null}
        {hint ? <InfoTip label={label} text={hint} /> : null}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldHint(id, error, hint)}
        className={cn(
          "mt-1.5 h-10 w-full rounded-lg border bg-surface px-3 text-sm tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          error ? "border-danger" : "border-line-strong focus-visible:border-brand",
        )}
      />
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  hint,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-ink">
        {label}
        {hint ? <InfoTip label={label} text={hint} /> : null}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-line-strong bg-surface px-3 pr-9 text-sm text-ink focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-[26px] h-4 w-4 -translate-y-1/2 text-ink-faint"
          aria-hidden
        />
      </div>
      {hint ? <p className="mt-1 text-xs text-ink-faint">{hint}</p> : null}
    </div>
  );
}

export function SegmentedField<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="text-sm font-medium text-ink">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="mt-1.5 grid grid-flow-col auto-cols-fr gap-1 rounded-lg border border-line-strong bg-background p-1"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-8 rounded-md px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              value === o.value ? "bg-surface text-brand-strong shadow-sm" : "text-ink-soft hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FieldGroup({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">{title}</legend>
      {children}
    </fieldset>
  );
}
