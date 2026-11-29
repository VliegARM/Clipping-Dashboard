import { ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import GlassCard from "@/components/ui/glass-card";
import { formatMoney } from "@/lib/currency";
import { planLabel, stageLabel } from "@/lib/clients";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

function ChannelThumb({ client }) {
  return (
    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-2)]">
      {client.channelThumbnail ? (
        <Image src={client.channelThumbnail} alt="" className="h-full w-full" fittingType="fill" />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--surface-2)] via-[var(--surface)] to-[var(--soft)]"
        >
          <span className="text-section font-semibold text-muted-foreground">
            {(client.name ?? "?").trim().charAt(0).toUpperCase()}
          </span>
        </span>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-caption uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
      <dd className="numeric mt-1 text-card font-semibold text-foreground">{value}</dd>
    </div>
  );
}

export default function ClientHeader({ client, currentStage, canEdit, onEdit }) {
  return (
    <GlassCard>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <ChannelThumb client={client} />
            <div className="min-w-0">
              <h1 className="break-words text-title font-semibold text-foreground">{client.name}</h1>

              {client.channelUrl ? (
                <a
                  href={client.channelUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-1 inline-flex min-h-[32px] max-w-full items-center gap-1.5 truncate text-caption text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
                >
                  <span className="truncate">{client.channelUrl}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <p className="mt-1 text-caption text-muted-foreground">No channel link yet</p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={cn(PILL, "status-primary")}>{planLabel(client)}</span>
                <span
                  className={cn(PILL, client.status === "ACTIVE" ? "status-success" : "status-danger")}
                >
                  {client.status === "ACTIVE" ? "Active" : "Churned"}
                </span>
                <span className={cn(PILL, "status-neutral")}>{stageLabel(currentStage)}</span>
              </div>
            </div>
          </div>

          {canEdit && (
            <Button onClick={onEdit} className="h-11 shrink-0 gap-2 rounded-[12px]">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit client
            </Button>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-4 border-t border-[var(--hairline)] pt-4 sm:grid-cols-3">
          <Stat label="Monthly fee" value={formatMoney(client.monthlyFee)} />
          <Stat label="Setup fee" value={formatMoney(client.setupFee)} />
          <Stat label="Started" value={client.startDate ? formatDate(client.startDate) : "Not set"} />
        </dl>
      </div>
    </GlassCard>
  );
}