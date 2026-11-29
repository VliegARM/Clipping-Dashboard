import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";
import { Image } from "@/components/ui/image";
import { Skeleton } from "@/components/ui/skeleton";
import { stageLabel } from "@/lib/clients";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2 py-0.5 text-caption font-medium";

const SOURCE_LABELS = {
  MANUAL: "Recorded manually",
  AI_DISCORD: "From Discord",
};

function stageTone(stage) {
  if (!stage) return "status-neutral";
  if (stage === "PUBLISHED") return "status-success";
  return "status-primary";
}

function sinceStart(days) {
  if (days === null || days === undefined) return "Start date not set";
  if (days === 0) return "Started today";
  return `${days} day${days === 1 ? "" : "s"} since start`;
}

function ClientCard({ client }) {
  return (
    <Link
      to="/clients/$clientId"
      params={{ clientId: client.clientId }}
      className="block rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <GlassCard variant="compact" className="h-full transition-colors hover:bg-[var(--hover)]">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-[var(--hairline)] bg-[var(--surface-2)]">
            {client.thumbnail ? (
              <Image src={client.thumbnail} alt="" className="h-full w-full" fittingType="fill" />
            ) : (
              <span
                className="flex h-full w-full items-center justify-center text-label font-semibold text-muted-foreground"
                aria-hidden="true"
              >
                {(client.name ?? "?").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-body font-medium text-foreground">{client.name}</p>
            <p className="truncate text-caption text-muted-foreground">
              {sinceStart(client.daysSinceStart)}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={cn(PILL, stageTone(client.stage))}>{stageLabel(client.stage)}</span>
          <span className="text-caption text-muted-foreground">
            {client.source ? SOURCE_LABELS[client.source] ?? "Recorded" : "No stage recorded"}
          </span>
        </div>

        <p className="mt-1.5 text-caption text-muted-foreground">
          {client.updatedAt ? `Updated ${relativeTime(client.updatedAt)}` : "Never updated"}
        </p>
      </GlassCard>
    </Link>
  );
}

/** One card per active client, the ones needing attention first. */
export default function DeliveryOverview({ clients = [], loading }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-section font-semibold text-foreground">Delivery</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          Active clients, the ones needing attention first.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[0, 1, 2, 3].map((card) => (
            <GlassCard key={card} variant="compact">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-[10px]" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="mt-2 h-3 w-20" />
                </div>
              </div>
              <Skeleton className="mt-3 h-4 w-32" />
            </GlassCard>
          ))}
        </div>
      ) : clients.length === 0 ? (
        <GlassCard>
          <p className="text-body font-medium text-foreground">No active clients yet</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            Add a client and its production stage to see where every channel stands.
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clients.map((client) => (
            <ClientCard key={client.clientId} client={client} />
          ))}
        </div>
      )}
    </section>
  );
}