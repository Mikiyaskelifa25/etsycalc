/**
 * Currency registry for EtsyCalc.
 *
 * `digits` follows ISO 4217 minor-unit conventions so that every amount in the
 * app is stored as an integer number of minor units (cents, pence, sen, ...).
 * Currencies with zero minor units (JPY, VND) are handled explicitly.
 */
export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "NZD"
  | "JPY"
  | "CHF"
  | "SEK"
  | "DKK"
  | "NOK"
  | "PLN"
  | "CZK"
  | "HUF"
  | "RON"
  | "TRY"
  | "INR"
  | "IDR"
  | "MYR"
  | "MXN"
  | "MAD"
  | "PHP"
  | "SGD"
  | "HKD"
  | "ILS"
  | "ZAR"
  | "THB"
  | "UAH"
  | "VND";

export interface CurrencyInfo {
  code: CurrencyCode;
  name: string;
  /** Symbol used as an input suffix. Ambiguous "$" variants get a country hint. */
  symbol: string;
  /** ISO 4217 minor units (0 or 2 for every currency we support). */
  digits: 0 | 2;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: "USD", name: "US Dollar", symbol: "$", digits: 2 },
  EUR: { code: "EUR", name: "Euro", symbol: "€", digits: 2 },
  GBP: { code: "GBP", name: "British Pound", symbol: "£", digits: 2 },
  CAD: { code: "CAD", name: "Canadian Dollar", symbol: "CA$", digits: 2 },
  AUD: { code: "AUD", name: "Australian Dollar", symbol: "A$", digits: 2 },
  NZD: { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", digits: 2 },
  JPY: { code: "JPY", name: "Japanese Yen", symbol: "¥", digits: 0 },
  CHF: { code: "CHF", name: "Swiss Franc", symbol: "CHF", digits: 2 },
  SEK: { code: "SEK", name: "Swedish Krona", symbol: "kr", digits: 2 },
  DKK: { code: "DKK", name: "Danish Krone", symbol: "kr", digits: 2 },
  NOK: { code: "NOK", name: "Norwegian Krone", symbol: "kr", digits: 2 },
  PLN: { code: "PLN", name: "Polish Złoty", symbol: "zł", digits: 2 },
  CZK: { code: "CZK", name: "Czech Koruna", symbol: "Kč", digits: 2 },
  HUF: { code: "HUF", name: "Hungarian Forint", symbol: "Ft", digits: 2 },
  RON: { code: "RON", name: "Romanian Leu", symbol: "lei", digits: 2 },
  TRY: { code: "TRY", name: "Turkish Lira", symbol: "₺", digits: 2 },
  INR: { code: "INR", name: "Indian Rupee", symbol: "₹", digits: 2 },
  IDR: { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", digits: 2 },
  MYR: { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", digits: 2 },
  MXN: { code: "MXN", name: "Mexican Peso", symbol: "MX$", digits: 2 },
  MAD: { code: "MAD", name: "Moroccan Dirham", symbol: "MAD", digits: 2 },
  PHP: { code: "PHP", name: "Philippine Peso", symbol: "₱", digits: 2 },
  SGD: { code: "SGD", name: "Singapore Dollar", symbol: "S$", digits: 2 },
  HKD: { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", digits: 2 },
  ILS: { code: "ILS", name: "Israeli New Shekel", symbol: "₪", digits: 2 },
  ZAR: { code: "ZAR", name: "South African Rand", symbol: "R", digits: 2 },
  THB: { code: "THB", name: "Thai Baht", symbol: "฿", digits: 2 },
  UAH: { code: "UAH", name: "Ukrainian Hryvnia", symbol: "₴", digits: 2 },
  VND: { code: "VND", name: "Vietnamese Đồng", symbol: "₫", digits: 0 },
};

export const CURRENCY_LIST: CurrencyInfo[] = Object.values(CURRENCIES);

export function getCurrency(code: CurrencyCode): CurrencyInfo {
  return CURRENCIES[code];
}

export function isCurrencyCode(value: string): value is CurrencyCode {
  return Object.prototype.hasOwnProperty.call(CURRENCIES, value);
}

/** Common listing currencies shown first in currency pickers. */
export const COMMON_CURRENCIES: CurrencyCode[] = [
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "NZD",
  "JPY",
  "CHF",
  "SEK",
  "DKK",
  "NOK",
  "PLN",
];
