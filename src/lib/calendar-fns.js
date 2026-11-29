import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { buildMonthOptions, effectivePaymentStatus, londonMonthKey, londonToday } from "@/lib/money";
import { calendarTotals } from "@/lib/calendar";

/**
 * One month of the payment calendar, read straight from Payment.dueDate.
 * Overdue is derived from the due date, so the calendar stays correct even when
 * the daily automation that stores OVERDUE has not run.
 */
export const getPaymentCalendar = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const today = londonToday();
    const monthKey = data.month ?? londonMonthKey();

    const [clientsPage, paymentsPage] = await Promise.all([
      base44.entities.Client.filter({}, { sort: "name", limit: 300 }),
      base44.entities.Payment.filter({}, { sort: "dueDate", limit: 500 }),
    ]);

    const clients = clientsPage.items ?? [];
    const payments = paymentsPage.items ?? [];
    const clientsById = new Map(clients.map((client) => [client.id, client]));

    const rows = payments
      .filter((payment) => String(payment.dueDate ?? "").startsWith(monthKey))
      .map((payment) => ({
        id: payment.id,
        clientId: payment.clientId,
        clientName: clientsById.get(payment.clientId)?.name ?? "Unknown client",
        amount: Number(payment.amount) || 0,
        type: payment.type ?? "MONTHLY",
        dueDate: payment.dueDate ?? null,
        paidDate: payment.paidDate ?? null,
        status: effectivePaymentStatus(payment, today),
      }))
      .sort(
        (a, b) =>
          String(a.dueDate ?? "").localeCompare(String(b.dueDate ?? "")) ||
          a.clientName.localeCompare(b.clientName),
      );

    return {
      monthKey,
      today,
      rows,
      totals: calendarTotals(rows),
      monthOptions: buildMonthOptions(payments),
      hasAnyPayments: payments.length > 0,
    };
  });