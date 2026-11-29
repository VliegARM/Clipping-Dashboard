import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

/** Every person across clients, against the number of clients they can carry. */
export default function CapacitySummary({ people = [], totals, loading }) {
  if (loading || !totals) {
    return (
      <GlassCard variant="flush" aria-busy="true">
        <div className="space-y-2 px-5 py-4">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-10 w-full" />
          ))}
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard variant="flush">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-4">
        <div>
          <h2 className="text-section font-semibold text-foreground">Capacity across clients</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            {totals.people} {totals.people === 1 ? "person" : "people"} · {totals.assignments}{" "}
            assignments · {formatMoney(totals.teamCost)} team cost /mo
          </p>
        </div>
        {totals.overCount > 0 && (
          <span className={cn(PILL, "status-danger")}>{totals.overCount} over capacity</span>
        )}
      </header>

      {people.length === 0 ? (
        <p className="px-5 py-4 text-caption leading-relaxed text-muted-foreground">
          No one is assigned yet. Give every active client a channel manager, editors and a thumbnail
          designer.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--hairline)]">
          {people.map((person) => (
            <li
              key={person.name}
              className="flex flex-col gap-1.5 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="truncate text-body font-medium text-foreground">{person.name}</p>
                <p className="truncate text-caption text-muted-foreground">
                  {person.clients.join(" · ")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="numeric text-label text-foreground">
                  {formatMoney(person.cost)}
                  <span className="text-caption font-normal text-muted-foreground"> /mo</span>
                </p>
                <span className={cn(PILL, person.over ? "status-danger" : "status-neutral")}>
                  {person.assignments} of {person.capacity} clients
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}