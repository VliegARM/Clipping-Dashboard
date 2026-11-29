/**
 * Money display. Stored amounts are whole currency units (a monthly fee of 2000
 * is 2000, not 200000): formatting only changes how the number is shown and never
 * the stored value. Change CURRENCY here if the agency bills in another currency.
 */
export const CURRENCY = "EUR";

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

export function formatMoney(value) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return money.format(amount);
}

const compactMoney = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Short money for chart axes, e.g. "€5K". */
export function formatMoneyCompact(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return compactMoney.format(amount);
}