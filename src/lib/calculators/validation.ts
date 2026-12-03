/**
 * Input validation shared by every calculator UI. The engine works on parsed
 * minor-unit values; these helpers turn free-form input into either a parsed
 * value or an inline error, so calculation can continue on valid fields while
 * invalid ones are flagged.
 */
import { isCurrencyCode, type CurrencyCode } from "@/config/currencies";
import {
  parseAmountToMinor,
  parsePercentToBp,
  type Minor,
} from "@/lib/money";

export interface ParsedField<T> {
  value: T;
  error: string | null;
}

const MAX_QUANTITY = 10_000;
const MAX_MINUTES = 10_000;

export function parseMoneyField(
  raw: string,
  currency: CurrencyCode,
  opts?: { label?: string; allowZero?: boolean },
): ParsedField<Minor> {
  const label = opts?.label ?? "This field";
  const trimmed = raw.trim();
  if (trimmed === "") return { value: 0n, error: null };
  const parsed = parseAmountToMinor(trimmed, currency);
  if (parsed === null) {
    return { value: 0n, error: `${label}: enter a valid amount in ${currency} (e.g. 12.50).` };
  }
  if (parsed < 0n) {
    return { value: 0n, error: `${label}: negative amounts are not allowed here.` };
  }
  return { value: parsed, error: null };
}

export function parsePercentField(raw: string, opts?: { label?: string; max?: number }): ParsedField<number> {
  const label = opts?.label ?? "This field";
  const max = opts?.max ?? 100;
  const trimmed = raw.trim();
  if (trimmed === "") return { value: 0, error: null };
  const parsed = parsePercentToBp(trimmed, { max });
  if (parsed === null) {
    return { value: 0, error: `${label}: enter a percentage between 0 and ${max}.` };
  }
  return { value: parsed, error: null };
}

export function parseIntField(
  raw: string,
  opts?: { label?: string; min?: number; max?: number; defaultValue?: number },
): ParsedField<number> {
  const label = opts?.label ?? "This field";
  const min = opts?.min ?? 0;
  const max = opts?.max ?? MAX_QUANTITY;
  const defaultValue = opts?.defaultValue ?? min;
  const trimmed = raw.trim();
  if (trimmed === "") return { value: defaultValue, error: null };
  if (!/^\d+$/.test(trimmed)) {
    return { value: defaultValue, error: `${label}: enter a whole number.` };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return { value: defaultValue, error: `${label}: enter a number between ${min} and ${max}.` };
  }
  return { value: parsed, error: null };
}

export function parseLaborMinutes(raw: string, label = "Labor time"): ParsedField<number> {
  return parseIntField(raw, { label, min: 0, max: MAX_MINUTES, defaultValue: 0 });
}

export function parseQuantity(raw: string, label = "Quantity"): ParsedField<number> {
  return parseIntField(raw, { label, min: 1, max: MAX_QUANTITY, defaultValue: 1 });
}

export function safeCurrency(raw: string, fallback: CurrencyCode): CurrencyCode {
  return isCurrencyCode(raw) ? raw : fallback;
}

/* ------------------------------------------------------------------ */
/* Zod schemas — used for structured payloads (contact form, reports). */
/* ------------------------------------------------------------------ */

export const contactFormSchema = {
  name: (v: string) => v.trim().length >= 1 && v.trim().length <= 100,
  email: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  topic: (v: string) => ["general", "bug", "fee-data", "business"].includes(v),
  message: (v: string) => v.trim().length >= 10 && v.trim().length <= 5000,
} as const;
