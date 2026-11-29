import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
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
import { STALE_AFTER_DAYS, formatCount, formatCtr, formatHours } from "@/lib/analytics";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2 py-0.5 text-caption font-medium";

const COLUMNS = [
  { key: "name", label: "Client", align: "left" },
  { key: "subscribers", label: "Subscribers", align: "right" },
  { key: "views", label: "Views", align: "right" },
  { key: "growth", label: "Growth", align: "right" },
  { key: "watchHours", label: "Watch hours", align: "right" },
  { key: "ctr", label: "CTR", align: "right" },
  { key: "daysOld", label: "Snapshot", align: "left" },
];

const isMissing = (value) => value === null || value === undefined;

/** A missing value never counts as zero: it always sorts to the end. */
function sortRows(rows, key, direction) {
  return [...rows].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (isMissing(left) || isMissing(right)) {
      if (isMissing(left) && isMissing(right)) return 0;
      return isMissing(left) ? 1 : -1;
    }
    const base = typeof left === "string" ? left.localeCompare(right) : left - right;
    return direction === "asc" ? base : -base;
  });
}

function freshness(row) {
  if (!row.hasSnapshot) return "Missing";
  if (row.daysOld === 0) return "Today";
  if (row.daysOld === 1) return "1 day ago";
  return `${row.daysOld} days ago`;
}

function growthLabel(value) {
  if (value === null || value === undefined) return "—";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatHours(Math.abs(value))}%`;
}

export default function PortfolioTable({ rows = [], loading = false }) {
  const [sort, setSort] = useState({ key: "views", direction: "desc" });

  const sorted = sortRows(rows, sort.key, sort.direction);
  const toggle = (key) =>
    setSort((previous) =>
      previous.key === key
        ? { key, direction: previous.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "name" ? "asc" : "desc" },
    );

  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Portfolio comparison</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {loading
            ? "Loading clients"
            : `${rows.length} active client${rows.length === 1 ? "" : "s"} · each client's latest snapshot`}
        </p>
      </header>

      {loading ? (
        <div className="space-y-2 px-5 py-4" aria-busy="true">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">No active clients yet</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            Active clients and their latest snapshot appear here once a client is added.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow className="border-[var(--hairline)] hover:bg-transparent">
                  {COLUMNS.map((column) => {
                    const active = sort.key === column.key;
                    const Icon = active ? (sort.direction === "asc" ? ArrowUp : ArrowDown) : ChevronsUpDown;
                    return (
                      <TableHead
                        key={column.key}
                        aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
                        className={cn(
                          "text-caption uppercase tracking-[0.12em]",
                          column.align === "right" && "text-right",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggle(column.key)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded text-caption uppercase tracking-[0.12em] transition-colors hover:text-foreground",
                            active ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {column.label}
                          <Icon className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((row) => (
                  <TableRow key={row.clientId} className="border-[var(--hairline)] hover:bg-[var(--hover)]">
                    <TableCell className="pl-5 text-body font-medium text-foreground">
                      {row.name}
                    </TableCell>
                    <TableCell className="numeric text-right text-body text-foreground">
                      {formatCount(row.subscribers)}
                    </TableCell>
                    <TableCell className="numeric text-right text-body text-foreground">
                      {formatCount(row.views)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "numeric text-right text-body",
                        row.growth === null || row.growth === undefined
                          ? "text-muted-foreground"
                          : row.growth > 0
                            ? "text-success"
                            : row.growth < 0
                              ? "text-danger"
                              : "text-foreground",
                      )}
                      title={
                        row.growth === null || row.growth === undefined
                          ? "No earlier snapshot to compare with"
                          : `Views change since the snapshot on ${formatDate(row.previousDate)}`
                      }
                    >
                      {growthLabel(row.growth)}
                    </TableCell>
                    <TableCell className="numeric text-right text-body text-foreground">
                      {formatHours(row.watchHours)}
                    </TableCell>
                    <TableCell className="numeric text-right text-body text-foreground">
                      {formatCtr(row.ctr)}
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex flex-wrap items-center gap-2">
                        {row.hasSnapshot ? (
                          <>
                            <span
                              className={cn(
                                PILL,
                                row.stale ? "status-danger" : "status-success",
                              )}
                            >
                              {row.stale ? "Stale" : "Fresh"}
                            </span>
                            <span className="numeric text-caption text-muted-foreground">
                              {freshness(row)} · {formatDate(row.snapshotDate)}
                            </span>
                            <span className={cn(PILL, "status-neutral")}>
                              {row.source === "YOUTUBE_SYNC" ? "YouTube sync" : "Manual"}
                            </span>
                          </>
                        ) : (
                          <span className={cn(PILL, "status-neutral")}>Missing snapshot</span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="border-t border-[var(--hairline)] px-5 py-3 text-caption leading-relaxed text-muted-foreground">
            Growth is the change in views since that client's previous snapshot; a dash means there is
            no earlier snapshot, not zero growth. A snapshot older than {STALE_AFTER_DAYS} days is
            flagged stale, and a client with no snapshot is never ranked as zero.
          </p>
        </>
      )}
    </GlassCard>
  );
}