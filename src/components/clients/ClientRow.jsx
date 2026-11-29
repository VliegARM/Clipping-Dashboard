import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/currency";
import { planLabel, stageLabel } from "@/lib/clients";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

export default function ClientRow({ client }) {
  return (
    <Link
      to="/clients/$clientId"
      params={{ clientId: client.id }}
      className="flex flex-col gap-3 rounded-[12px] border border-[var(--hairline)] bg-[var(--glass)] px-4 py-3 transition-colors hover:bg-[var(--hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-[var(--hairline)] bg-[var(--surface-2)]">
          {client.channelThumbnail ? (
            <Image
              src={client.channelThumbnail}
              alt=""
              className="h-full w-full"
              fittingType="fill"
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-label font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              {(client.name ?? "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-body font-medium text-foreground">{client.name}</p>
          <p className="truncate text-caption text-muted-foreground">{planLabel(client)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:gap-3">
        <p className="numeric text-label text-foreground sm:w-24 sm:text-right">
          {formatMoney(client.monthlyFee)}
          <span className="text-caption font-normal text-muted-foreground"> /mo</span>
        </p>
        <span
          className={cn(
            PILL,
            client.status === "ACTIVE" ? "status-success" : "status-danger",
          )}
        >
          {client.status === "ACTIVE" ? "Active" : "Churned"}
        </span>
        <span className={cn(PILL, "status-neutral sm:w-44 sm:justify-center")}>
          {stageLabel(client.latestStage)}
        </span>
      </div>
    </Link>
  );
}