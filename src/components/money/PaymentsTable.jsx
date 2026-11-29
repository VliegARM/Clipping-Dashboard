import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/currency";
import { formatDate } from "@/lib/dates";
import { paymentStatusLabel, paymentTone, paymentTypeLabel } from "@/lib/payments";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2 py-0.5 text-caption font-medium";

export default function PaymentsTable({
  rows,
  loading,
  hasAnyPayments,
  hasFilters,
  onClear,
  canMarkPaid,
  canReopen,
  onAction,
}) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Payments</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {loading ? "Loading payments" : `${rows.length} shown · sorted by due date`}
        </p>
      </header>

      {loading ? (
        <div className="space-y-2 px-5 py-4" aria-busy="true">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">
            {hasAnyPayments ? "No payments match these filters" : "No payments recorded yet"}
          </p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            {hasAnyPayments
              ? "Try another month, status, client or type. Clearing the filters shows every payment."
              : "Setup and monthly fees recorded for a client appear here, with their due dates and status."}
          </p>
          {hasAnyPayments && hasFilters && (
            <Button
              variant="outline"
              onClick={onClear}
              className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow className="border-[var(--hairline)] hover:bg-transparent">
                <TableHead className="pl-5 text-caption uppercase tracking-[0.12em]">Client</TableHead>
                <TableHead className="text-caption uppercase tracking-[0.12em]">Type</TableHead>
                <TableHead className="text-right text-caption uppercase tracking-[0.12em]">
                  Amount
                </TableHead>
                <TableHead className="text-caption uppercase tracking-[0.12em]">Due date</TableHead>
                <TableHead className="text-caption uppercase tracking-[0.12em]">Paid date</TableHead>
                <TableHead className="text-caption uppercase tracking-[0.12em]">Status</TableHead>
                <TableHead className="pr-5 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const canAct = row.status === "PAID" ? canReopen : canMarkPaid;
                return (
                  <TableRow key={row.id} className="border-[var(--hairline)] hover:bg-[var(--hover)]">
                    <TableCell className="pl-5 text-body font-medium text-foreground">
                      {row.clientName}
                    </TableCell>
                    <TableCell className="text-caption text-muted-foreground">
                      {paymentTypeLabel(row.type)}
                    </TableCell>
                    <TableCell className="numeric text-right text-body text-foreground">
                      {formatMoney(row.amount)}
                    </TableCell>
                    <TableCell className="numeric text-caption text-muted-foreground">
                      {formatDate(row.dueDate)}
                    </TableCell>
                    <TableCell className="numeric text-caption text-muted-foreground">
                      {row.paidDate ? formatDate(row.paidDate) : "—"}
                    </TableCell>
                    <TableCell>
                      <span className={cn(PILL, paymentTone(row.status))}>
                        {paymentStatusLabel(row.status)}
                      </span>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      {canAct ? (
                        <Button
                          size="sm"
                          variant={row.status === "PAID" ? "ghost" : "default"}
                          onClick={() =>
                            onAction({ payment: row, mode: row.status === "PAID" ? "reopen" : "mark" })
                          }
                          className="h-9 rounded-[10px]"
                        >
                          {row.status === "PAID" ? "Reopen payment" : "Mark paid"}
                        </Button>
                      ) : (
                        <span className="text-caption text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </GlassCard>
  );
}