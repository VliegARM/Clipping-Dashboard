import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { londonToday } from "@/lib/money";

/**
 * Stores OVERDUE on unpaid payments whose due date has passed.
 *
 * The Money page derives overdue from the due date on its own, so this is only the
 * persistence half: if it never runs, the UI is still right. It only ever reads rows
 * whose stored status is PENDING, so a PAID record can never be touched.
 */
export const Route = createFileRoute("/api/payments/mark-overdue")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json(
            { error: "Only the owner can update payment status." },
            { status: 403 },
          );
        }

        const base44 = context.getBase44();
        const today = londonToday();
        const page = await base44.asServiceRole.entities.Payment.filter(
          { status: "PENDING" },
          { limit: 500 },
        );
        const pending = page.items ?? [];
        const overdue = pending.filter(
          (payment) => payment.dueDate && payment.dueDate < today,
        );

        if (overdue.length > 0) {
          await base44.asServiceRole.entities.Payment.bulkUpdate(
            overdue.map((payment) => ({ id: payment.id, status: "OVERDUE" })),
          );
        }

        return Response.json({
          today,
          checked: pending.length,
          marked: overdue.length,
          hasMore: Boolean(page.has_more),
        });
      },
    },
  },
});