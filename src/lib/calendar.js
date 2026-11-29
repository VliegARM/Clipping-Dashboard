/**
 * The payment calendar's month maths. Everything is read from Payment.dueDate:
 * nothing is copied into a calendar record, so a payment marked paid moves
 * everywhere it is counted at once.
 */
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pad = (value) => String(value).padStart(2, "0");

/** The month key `offset` months away from `monthKey`, e.g. ("2026-01", -1) → "2025-12". */
export function shiftMonthKey(monthKey, offset) {
  const [year, month] = String(monthKey ?? "").split("-").map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

/**
 * Monday-first cells for one month, padded to whole weeks. Empty leading and
 * trailing cells are null; each day carries its own payments.
 */
export function buildCalendarCells({ monthKey, payments = [], today }) {
  const [year, month] = String(monthKey ?? "").split("-").map(Number);
  if (!year || !month) return [];

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;

  const byDate = new Map();
  for (const payment of payments) {
    const date = String(payment.dueDate ?? "").slice(0, 10);
    if (!date.startsWith(monthKey)) continue;
    const list = byDate.get(date) ?? [];
    list.push(payment);
    byDate.set(date, list);
  }

  const cells = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${monthKey}-${pad(day)}`;
    const items = (byDate.get(date) ?? []).sort(
      (a, b) => b.amount - a.amount || a.clientName.localeCompare(b.clientName),
    );
    cells.push({ date, day, isToday: date === today, payments: items });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

/** Collected, expected, outstanding and the collection rate for one month's payments. */
export function calendarTotals(payments = []) {
  const expected = payments.reduce((total, payment) => total + (Number(payment.amount) || 0), 0);
  const collected = payments
    .filter((payment) => payment.status === "PAID")
    .reduce((total, payment) => total + (Number(payment.amount) || 0), 0);
  const outstanding = expected - collected;

  return {
    expected,
    collected,
    outstanding,
    rate: expected > 0 ? (collected / expected) * 100 : null,
    count: payments.length,
    unpaidCount: payments.filter((payment) => payment.status !== "PAID").length,
  };
}