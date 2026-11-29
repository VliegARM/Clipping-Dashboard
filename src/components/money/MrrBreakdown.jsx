import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/currency";
import { planLabel } from "@/lib/clients";
import { formatPercent, SETUP_STATUS_LABELS, SETUP_STATUS_TONES } from "@/lib/money";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2 py-0.5 text-caption font-medium";
const NUMERIC = "text-right";
const HEAD = "text-caption uppercase tracking-[0.12em]";

function Fee({ value }) {
  if (value === null || value === undefined) {
    return <span className="text-caption text-muted-foreground">Not set</span>;
  }
  return <span className="numeric text-body text-foreground">{formatMoney(value)}</span>;
}

export default function MrrBreakdown({ rows, totals, loading }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">MRR and gross delivery margin</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {loading
            ? "Loading client margins"
            : rows.length === 0
              ? "No active clients yet"
              : `Gross delivery margin is the monthly fee minus active team cost, before overheads · ${rows.length} active client${rows.length === 1 ? "" : "s"}`}
        </p>
        {!loading && totals?.clientsMissingFee > 0 && (
          <p className="mt-1 text-caption text-warning">
            {totals.clientsMissingFee} client{totals.clientsMissingFee === 1 ? " is" : "s are"} left
            out of the totals because no monthly fee is set.
          </p>
        )}
      </header>

      {loading ? (
        <div className="space-y-2 px-5 py-4" aria-busy="true">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">Nothing to break down</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            MRR comes from active clients&apos; monthly fees. Add a client to see the breakdown.
          </p>
          <Link
            to="/clients"
            className="mt-2 inline-flex min-h-[32px] items-center text-caption text-foreground underline underline-offset-2"
          >
            Open Clients
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="border-[var(--hairline)] hover:bg-transparent">
                <TableHead className={cn("pl-5", HEAD)}>Client</TableHead>
                <TableHead className={HEAD}>Plan</TableHead>
                <TableHead className={cn(NUMERIC, HEAD)}>Monthly fee</TableHead>
                <TableHead className={HEAD}>Setup fee</TableHead>
                <TableHead className={cn(NUMERIC, HEAD)}>Team cost</TableHead>
                <TableHead className={cn(NUMERIC, HEAD)}>Gross margin</TableHead>
                <TableHead className={cn(NUMERIC, "pr-5", HEAD)}>Margin %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.clientId} className="border-[var(--hairline)] hover:bg-[var(--hover)]">
                  <TableCell className="pl-5">
                    <Link
                      to="/clients/$clientId"
                      params={{ clientId: row.clientId }}
                      className="text-body font-medium text-foreground underline-offset-2 hover:underline"
                    >
                      {row.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-caption text-muted-foreground">
                    {planLabel(row)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Fee value={row.monthlyFee} />
                  </TableCell>
                  <TableCell>
                    <span className={cn(PILL, SETUP_STATUS_TONES[row.setupStatus])}>
                      {SETUP_STATUS_LABELS[row.setupStatus]}
                    </span>
                  </TableCell>
                  <TableCell className="numeric text-right text-body text-foreground">
                    {formatMoney(row.teamCost)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "numeric text-right text-body font-medium",
                      row.margin === null
                        ? "text-muted-foreground"
                        : row.margin < 0
                          ? "text-danger"
                          : "text-foreground",
                    )}
                  >
                    {row.margin === null ? "—" : formatMoney(row.margin)}
                  </TableCell>
                  <TableCell className="numeric pr-5 text-right text-caption text-muted-foreground">
                    {formatPercent(row.marginPercent)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter className="border-t border-[var(--hairline)] bg-transparent">
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={2} className="pl-5 text-label font-semibold text-foreground">
                  Totals
                </TableCell>
                <TableCell className="numeric text-right text-label font-semibold text-foreground">
                  {formatMoney(totals.monthlyFee)}
                </TableCell>
                <TableCell className="text-caption text-muted-foreground">—</TableCell>
                <TableCell className="numeric text-right text-label font-semibold text-foreground">
                  {formatMoney(totals.teamCost)}
                </TableCell>
                <TableCell
                  className={cn(
                    "numeric text-right text-label font-semibold",
                    totals.margin < 0 ? "text-danger" : "text-foreground",
                  )}
                >
                  {formatMoney(totals.margin)}
                </TableCell>
                <TableCell className="numeric pr-5 text-right text-label font-semibold text-muted-foreground">
                  {formatPercent(totals.marginPercent)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      )}
    </GlassCard>
  );
}