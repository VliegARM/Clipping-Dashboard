/**
 * Money metrics. Every number on the Money page is derived from the records that
 * already exist: Client fees, Payment rows and assigned TeamMember costs. Nothing
 * is stored twice, so a payment marked paid shows up everywhere it is counted.
 *
 * Overdue is a display state: an unpaid payment past its due date reads as overdue
 * whether or not the stored status was ever updated, so the page stays correct
 * even if the daily automation that persists OVERDUE never runs.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function londonParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const pick = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return { year: pick("year"), month: pick("month"), day: pick("day") };
}

/** Today in Europe/London as YYYY-MM-DD. */
export function londonToday(date = new Date()) {
  const { year, month, day } = londonParts(date);
  return `${year}-${month}-${day}`;
}

/** The current month in Europe/London as YYYY-MM. */
export function londonMonthKey(date = new Date()) {
  const { year, month } = londonParts(date);
  return `${year}-${month}`;
}

export function monthKeyOf(value) {
  const text = String(value ?? "");
  return /^\d{4}-\d{2}/.test(text) ? text.slice(0, 7) : "";
}

export function monthLabel(key) {
  if (!key) return "All months";
  const [year, month] = key.split("-");
  return `${MONTHS[Number(month) - 1] ?? month} ${year}`;
}

export function buildMonthOptions(payments) {
  const keys = new Set(payments.map((payment) => monthKeyOf(payment.dueDate)).filter(Boolean));
  return Array.from(keys)
    .sort()
    .reverse()
    .map((value) => ({ value, label: monthLabel(value) }));
}

const sum = (items, pick) => items.reduce((total, item) => total + (Number(pick(item)) || 0), 0);
const isPaid = (payment) => payment.status === "PAID";
const isActiveClient = (client) => client.status !== "CHURNED";
const isActiveMember = (member) => member.active !== false;

/**
 * What the payment actually is today: an unpaid row whose due date has passed reads
 * as OVERDUE. A PAID record is never overdue, whatever its due date was.
 */
export function effectivePaymentStatus(payment, today = londonToday()) {
  const status = payment?.status ?? "PENDING";
  if (status === "PAID" || status === "OVERDUE") return status;
  const dueDate = String(payment?.dueDate ?? "");
  return dueDate && dueDate < today ? "OVERDUE" : status;
}

/** Gross delivery margin as a share of revenue. Null when there is no revenue to divide by. */
export function marginPercent(revenue, margin) {
  const base = Number(revenue);
  if (!(base > 0)) return null;
  return ((Number(margin) || 0) / base) * 100;
}

/** "62%" or "—" when the percentage cannot be computed. */
export function formatPercent(value) {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number)) return "—";
  return `${Math.round(number)}%`;
}

export const SETUP_STATUS_LABELS = {
  PAID: "Paid",
  PENDING: "Pending",
  OVERDUE: "Overdue",
  NOT_INVOICED: "Not invoiced",
  NO_FEE: "No fee",
};

export const SETUP_STATUS_TONES = {
  PAID: "status-success",
  PENDING: "status-primary",
  OVERDUE: "status-danger",
  NOT_INVOICED: "status-neutral",
  NO_FEE: "status-neutral",
};

/** Where a client's setup fee stands, read from its Payment rows. */
export function setupFeeStatus(client, payments, today = londonToday()) {
  if (!(Number(client.setupFee) > 0)) return "NO_FEE";
  const rows = payments.filter(
    (payment) => payment.clientId === client.id && payment.type === "SETUP",
  );
  if (rows.some(isPaid)) return "PAID";
  if (rows.some((payment) => effectivePaymentStatus(payment, today) === "OVERDUE")) return "OVERDUE";
  if (rows.some((payment) => effectivePaymentStatus(payment, today) === "PENDING")) return "PENDING";
  return "NOT_INVOICED";
}

/** A monthly fee that was never entered stays null, so it is never counted as zero revenue. */
function feeOf(client) {
  const raw = client.monthlyFee;
  if (raw === null || raw === undefined || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * One row per active client. Rows without a monthly fee keep a null fee and are left
 * out of the totals, so the totals only ever add up numbers that were actually set.
 */
export function buildBreakdown({ clients, payments, teamMembers, today = londonToday() }) {
  const rows = clients
    .filter(isActiveClient)
    .map((client) => {
      const monthlyFee = feeOf(client);
      const teamCost = sum(
        teamMembers.filter(
          (member) => member.clientId === client.id && isActiveMember(member),
        ),
        (member) => member.monthlyCost,
      );
      const margin = monthlyFee === null ? null : monthlyFee - teamCost;
      return {
        clientId: client.id,
        name: client.name,
        planType: client.planType,
        customPlanLabel: client.customPlanLabel,
        monthlyFee,
        teamCost,
        margin,
        marginPercent: monthlyFee === null ? null : marginPercent(monthlyFee, margin),
        counted: monthlyFee !== null,
        setupStatus: setupFeeStatus(client, payments, today),
      };
    })
    .sort((a, b) => (b.monthlyFee ?? -1) - (a.monthlyFee ?? -1) || a.name.localeCompare(b.name));

  const counted = rows.filter((row) => row.counted);
  const monthlyFee = sum(counted, (row) => row.monthlyFee);
  const margin = sum(counted, (row) => row.margin);

  return {
    rows,
    totals: {
      monthlyFee,
      teamCost: sum(counted, (row) => row.teamCost),
      margin,
      marginPercent: marginPercent(monthlyFee, margin),
      clientsMissingFee: rows.length - counted.length,
    },
  };
}

export function computeMetrics({ clients, payments, teamMembers, monthKey, today = londonToday() }) {
  const { totals } = buildBreakdown({ clients, payments, teamMembers, today });
  const paidThisMonth = payments.filter(
    (payment) => isPaid(payment) && monthKeyOf(payment.paidDate) === monthKey,
  );
  const unpaid = payments.filter((payment) => !isPaid(payment));
  const overdue = unpaid.filter((payment) => effectivePaymentStatus(payment, today) === "OVERDUE");

  return {
    mrr: totals.monthlyFee,
    teamCost: totals.teamCost,
    grossMargin: totals.margin,
    grossMarginPercent: totals.marginPercent,
    clientsMissingFee: totals.clientsMissingFee,
    setupRevenueThisMonth: sum(
      paidThisMonth.filter((payment) => payment.type === "SETUP"),
      (payment) => payment.amount,
    ),
    // Payments recorded without a type are monthly fees.
    monthlyCollectedThisMonth: sum(
      paidThisMonth.filter((payment) => payment.type !== "SETUP"),
      (payment) => payment.amount,
    ),
    outstanding: sum(unpaid, (payment) => payment.amount),
    overdueAmount: sum(overdue, (payment) => payment.amount),
    overdueCount: overdue.length,
    projectedArr: totals.monthlyFee * 12,
  };
}

/** The payment table: filtered on the server call, sorted by due date, status derived. */
export function filterPaymentRows({ payments, clientsById, filters, today = londonToday() }) {
  return payments
    .map((payment) => ({
      id: payment.id,
      clientId: payment.clientId,
      clientName: clientsById.get(payment.clientId)?.name ?? "Unknown client",
      type: payment.type ?? "MONTHLY",
      amount: Number(payment.amount) || 0,
      dueDate: payment.dueDate ?? null,
      paidDate: payment.paidDate ?? null,
      status: effectivePaymentStatus(payment, today),
      storedStatus: payment.status ?? "PENDING",
    }))
    .filter((payment) => filters.month === "ALL" || monthKeyOf(payment.dueDate) === filters.month)
    .filter((payment) => filters.status === "ALL" || payment.status === filters.status)
    .filter((payment) => filters.type === "ALL" || payment.type === filters.type)
    .filter((payment) => filters.clientId === "ALL" || payment.clientId === filters.clientId)
    .sort(
      (a, b) =>
        String(a.dueDate ?? "").localeCompare(String(b.dueDate ?? "")) ||
        a.clientName.localeCompare(b.clientName),
    );
}

/** The last `count` month keys, oldest first, ending with `monthKey`. */
export function monthSequence(monthKey, count) {
  const [year, month] = String(monthKey ?? "").split("-").map(Number);
  if (!year || !month) return [];
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (count - 1 - index), 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

/**
 * Chart inputs, all from the same records the tables use.
 * `teamCost` is today's assigned cost: TeamMember holds no history, so every month
 * in the flow chart carries the current figure and the caption says so.
 */
export function buildChartData({ clients, payments, teamMembers, monthKey, months = 6 }) {
  const mrrByClient = clients
    .filter(isActiveClient)
    .map((client) => ({ name: client.name, mrr: feeOf(client) }))
    .filter((row) => row.mrr !== null && row.mrr > 0)
    .sort((a, b) => b.mrr - a.mrr);

  const teamCost = sum(teamMembers.filter(isActiveMember), (member) => member.monthlyCost);
  const keys = monthSequence(monthKey, months);

  const monthlyFlow = keys.map((key) => ({
    key,
    month: monthLabel(key),
    collected: sum(
      payments.filter((payment) => isPaid(payment) && monthKeyOf(payment.paidDate) === key),
      (payment) => payment.amount,
    ),
    teamCost,
  }));

  const collection = keys
    .map((key) => {
      const due = payments.filter((payment) => monthKeyOf(payment.dueDate) === key);
      const expected = sum(due, (payment) => payment.amount);
      const paid = sum(due.filter(isPaid), (payment) => payment.amount);
      return {
        key,
        month: monthLabel(key),
        expected,
        paid,
        rate: expected > 0 ? Math.round((paid / expected) * 100) : null,
      };
    })
    .filter((row) => row.expected > 0);

  return { mrrByClient, monthlyFlow, collection, teamCost };
}

export const WARNING_LABELS = {
  NO_MONTHLY_FEE: "No monthly fee set, so MRR and margin leave this client out",
  NO_EXPECTED_PAYMENT: "No payment due this month or later, so nothing is scheduled to collect",
};

/** Commercial gaps on active clients: missing fees and missing expected payments. */
export function buildClientWarnings({ clients, payments, monthKey }) {
  return clients
    .filter(isActiveClient)
    .flatMap((client) => {
      const issues = [];
      if (feeOf(client) === null) issues.push("NO_MONTHLY_FEE");
      const hasExpected = payments.some(
        (payment) => payment.clientId === client.id && monthKeyOf(payment.dueDate) >= monthKey,
      );
      if (!hasExpected) issues.push("NO_EXPECTED_PAYMENT");
      return issues.length > 0 ? [{ clientId: client.id, name: client.name, issues }] : [];
    });
}