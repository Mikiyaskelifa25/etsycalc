/**
 * Money primitives. All amounts are `bigint` minor units (cents, pence, ...),
 * which avoids floating-point rounding errors in fee calculations. Percentage
 * math uses basis-point integers and rounds half-up (away from zero for
 * negatives) to the currency's minor unit — the same convention Etsy uses when
 * it rounds each fee line to two decimals.
 *
 * This module is pure and has no dependency on React or Next.js.
 */
import { getCurrency, type CurrencyCode } from "@/config/currencies";

export type Minor = bigint;

/** Largest major unit we accept from user input (999,999,999). */
const MAX_MAJOR = 999_999_999n;

/** Safe decimal-string parser → minor units. Returns null for invalid input. */
export function parseAmountToMinor(raw: string | number, currency: CurrencyCode): Minor | null {
  const info = getCurrency(currency);
  const input = typeof raw === "number" ? numberToDecimalString(raw) : raw.trim();
  if (input === "") return null;

  // Strip thousands separators, spaces and stray currency symbols around the
  // number, then validate the shape strictly. Scientific notation is rejected.
  let s = input.replace(/[\s,'’_]/g, "");
  s = s.replace(/^[^0-9.\-]+/, "").replace(/[^0-9]+$/, "");
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(s) || /[eE]/.test(s)) return null;

  const negative = s.startsWith("-");
  const body = negative ? s.slice(1) : s;
  const parts = body.split(".");
  const intPart = parts[0] ?? "";
  const fracRaw = parts[1] ?? "";
  const int = intPart === "" ? 0n : BigInt(intPart);
  if (int > MAX_MAJOR) return null;
  // Zero-decimal currencies: reject meaningful decimals rather than rounding.
  if (info.digits === 0 && /[1-9]/.test(fracRaw)) return null;

  const scale = 10n ** BigInt(info.digits);
  const kept = fracRaw.slice(0, info.digits).padEnd(info.digits, "0");
  let minor = int * scale + (kept === "" ? 0n : BigInt(kept));
  const firstDropped = fracRaw.slice(info.digits, info.digits + 1);
  if (firstDropped !== "" && Number(firstDropped) >= 5) minor += 1n;
  return negative ? -minor : minor;
}

function numberToDecimalString(value: number): string {
  if (!Number.isFinite(value)) return "";
  if (Math.abs(value) >= 1e15) return ""; // would carry precision loss
  const fixed = value.toFixed(12);
  return fixed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

/** Parse a percentage like "6.5" into basis points (650). Half-up on the 3rd decimal. */
export function parsePercentToBp(raw: string | number, opts?: { max?: number }): number | null {
  const max = opts?.max ?? 100;
  const s = String(raw).trim().replace(/[\s%]/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s) || s.length > 12) return null;
  const parts = s.split(".");
  const intPart = parts[0] ?? "0";
  const frac = parts[1] ?? "";
  if (intPart.length > 8) return null;
  let bp = BigInt(intPart) * 100n;
  bp += BigInt((frac + "00").slice(0, 2));
  const firstDropped = frac.slice(2, 3);
  if (firstDropped !== "" && Number(firstDropped) >= 5) bp += 1n;
  if (bp > BigInt(max) * 100n) return null;
  return Number(bp);
}

/** amount × bp/10 000, rounded half-up away from zero to the minor unit. */
export function mulBasisPoints(amount: Minor, bp: number): Minor {
  return mulDivRound(amount, BigInt(bp), 10_000n);
}

/** amount × num/den, rounded half-up away from zero to the minor unit. */
export function mulDivRound(amount: Minor, numerator: bigint, denominator: bigint): Minor {
  if (denominator === 0n) throw new Error("Division by zero in money math");
  const sign = amount < 0n ? -1n : 1n;
  const scaled = (amount < 0n ? -amount : amount) * numerator;
  const q = scaled / denominator;
  const r = scaled % denominator;
  const rounded = r * 2n >= denominator ? q + 1n : q;
  return sign * rounded;
}

export function sumMinor(values: Minor[]): Minor {
  return values.reduce((acc, v) => acc + v, 0n);
}

export function absMinor(value: Minor): Minor {
  return value < 0n ? -value : value;
}

export function minMinor(a: Minor, b: Minor): Minor {
  return a < b ? a : b;
}

export function maxMinor(a: Minor, b: Minor): Minor {
  return a > b ? a : b;
}

/** part ÷ whole × 100 as a display number; 0 when the whole is not positive. */
export function percentOf(part: Minor, whole: Minor): number {
  if (whole <= 0n) return 0;
  return (Number(part) * 100) / Number(whole);
}

/** a ÷ b as a display number; null when b is not positive. */
export function ratio(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0) return null;
  return a / b;
}

/** Format minor units as a currency string, e.g. 1625 USD → "$16.25". */
export function formatMoney(
  amount: Minor,
  currency: CurrencyCode,
  opts?: { signed?: boolean; codeFallback?: boolean },
): string {
  const info = getCurrency(currency);
  const value = Number(amount) / 10 ** info.digits;
  let formatted: string;
  try {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: info.digits,
      maximumFractionDigits: info.digits,
    }).format(value);
  } catch {
    formatted = `${value.toFixed(info.digits)} ${currency}`;
  }
  if (opts?.codeFallback) return formatted;
  return opts?.signed && amount > 0n ? `+${formatted}` : formatted;
}

/** Format a plain decimal amount with the currency code, e.g. "USD 16.25". */
export function formatMoneyCode(amount: Minor, currency: CurrencyCode): string {
  const info = getCurrency(currency);
  return `${currency} ${(Number(amount) / 10 ** info.digits).toFixed(info.digits)}`;
}

/** 650 → "6.5%", 114 → "1.14%", 500 → "5%". */
export function formatBp(bp: number, opts?: { decimals?: number }): string {
  const value = bp / 100;
  const decimals = opts?.decimals ?? (Number.isInteger(value) ? 0 : 2);
  return `${value.toFixed(decimals).replace(/\.?0+$/, "")}%`;
}

/** Format a display percentage, e.g. 20.47 → "20.5%" (1 decimal by default). */
export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(decimals)}%`;
}
