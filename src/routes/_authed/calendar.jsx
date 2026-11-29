import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { buildCalendarCells } from "@/lib/calendar";
import { getPaymentCalendar } from "@/lib/calendar-fns";
import { londonMonthKey } from "@/lib/money";
import { NAV_ITEMS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import CalendarTotals from "@/components/calendar/CalendarTotals";
import MonthSwitcher from "@/components/calendar/MonthSwitcher";
import MonthGrid from "@/components/calendar/MonthGrid";
import DayList from "@/components/calendar/DayList";
import PaymentActionDialog from "@/components/money/PaymentActionDialog";

const page = NAV_ITEMS[3];

export const Route = createFileRoute("/_authed/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { user } = useAuth();
  const canMarkPaid = can(user, "operations.act");
  const queryClient = useQueryClient();
  const fetchCalendar = useServerFn(getPaymentCalendar);
  const currentMonth = londonMonthKey();
  const [month, setMonth] = useState(currentMonth);
  const [action, setAction] = useState(null);

  const query = useQuery({
    queryKey: ["calendar", month],
    queryFn: () => fetchCalendar({ data: { month } }),
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  // Totals and grid must both belong to the month on screen, never to the one before.
  const ready = Boolean(data) && data.monthKey === month;
  const cells = ready
    ? buildCalendarCells({ monthKey: data.monthKey, payments: data.rows ?? [], today: data.today })
    : [];
  const onSelect = canMarkPaid ? (payment) => setAction({ payment }) : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Calendar</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        <MonthSwitcher monthKey={month} currentMonth={currentMonth} onChange={setMonth} />
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The calendar could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {query.error?.message || "The request failed. Your data is unchanged."}
          </p>
          <Button
            variant="outline"
            onClick={() => query.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Retry
          </Button>
        </GlassCard>
      ) : (
        <>
          <CalendarTotals totals={ready ? data.totals : null} monthKey={month} loading={!ready} />

          {!ready ? (
            <GlassCard variant="flush" className="space-y-2 p-4" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <Skeleton key={row} className="h-14 w-full" />
              ))}
            </GlassCard>
          ) : data.hasAnyPayments ? (
            <>
              <MonthGrid cells={cells} onSelect={onSelect} />
              <DayList cells={cells} onSelect={onSelect} />
              <p className="text-caption leading-relaxed text-muted-foreground">
                {canMarkPaid
                  ? "Select an unpaid payment to mark it paid. It is the same Payment record, so Money and the dashboard update with it."
                  : "Each payment sits on its due date. Paid and outstanding days follow the payment record."}
              </p>
            </>
          ) : (
            <GlassCard className="text-center">
              <p className="text-body font-medium text-foreground">No payments recorded yet</p>
              <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
                The calendar is built from payment due dates. Record a setup or monthly payment and it
                appears here.
              </p>
              <Button asChild className="mt-3 h-11 rounded-[12px]">
                <Link to="/money">Open Money</Link>
              </Button>
            </GlassCard>
          )}
        </>
      )}

      <PaymentActionDialog
        open={action !== null}
        onOpenChange={(open) => setAction(open ? action : null)}
        payment={action?.payment ?? null}
        mode="mark"
        today={data?.today}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["calendar"] })}
      />
    </div>
  );
}