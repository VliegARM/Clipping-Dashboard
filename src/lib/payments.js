/** Payment labels and the upcoming / history split used by the client panels. */
export const PAYMENT_STATUSES = [
  { value: "PENDING", label: "Pending", tone: "status-primary" },
  { value: "PAID", label: "Paid", tone: "status-success" },
  { value: "OVERDUE", label: "Overdue", tone: "status-danger" },
];

export function paymentStatusLabel(status) {
  return PAYMENT_STATUSES.find((item) => item.value === status)?.label ?? "—";
}

export function paymentTone(status) {
  return PAYMENT_STATUSES.find((item) => item.value === status)?.tone ?? "status-neutral";
}

export function paymentTypeLabel(type) {
  if (type === "SETUP") return "Setup fee";
  if (type === "MONTHLY") return "Monthly fee";
  return "Payment";
}

const byDate = (key, direction) => (a, b) =>
  String(a[key] ?? "").localeCompare(String(b[key] ?? "")) * direction;

/** Unpaid items soonest first, paid items most recently paid first. */
export function splitPayments(payments = []) {
  return {
    upcoming: payments.filter((payment) => payment.status !== "PAID").sort(byDate("dueDate", 1)),
    history: payments
      .filter((payment) => payment.status === "PAID")
      .sort((a, b) => byDate("paidDate", -1)(a, b) || byDate("dueDate", -1)(a, b)),
  };
}