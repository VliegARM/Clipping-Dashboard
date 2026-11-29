import { Image as ImageIcon, Loader2, MessagesSquare, NotebookText, Sparkles, Youtube } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import StatusPill from "@/components/integrations/StatusPill";

const ICONS = {
  sparkles: Sparkles,
  image: ImageIcon,
  youtube: Youtube,
  messages: MessagesSquare,
  notebook: NotebookText,
};

function testedLabel(iso) {
  if (!iso) return "Never tested";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Never tested";
  return `Last tested ${date.toLocaleString("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export default function IntegrationCard({
  integration,
  state,
  testing,
  onGuide,
  onTest,
  onDisconnect,
}) {
  const Icon = ICONS[integration.icon] ?? Sparkles;

  return (
    <GlassCard className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-card font-semibold text-foreground">{integration.name}</h3>
            {integration.optional ? (
              <span className="rounded-full border border-[var(--hairline)] px-2 py-0.5 text-caption text-muted-foreground">
                Optional
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{integration.summary}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={state?.status} />
        <span className="text-caption text-muted-foreground">{testedLabel(state?.lastTestedAt)}</span>
        {integration.builtIn ? (
          <span className="text-caption text-muted-foreground">· Built into Base44</span>
        ) : state?.secretPresent ? (
          <span className="text-caption text-muted-foreground">· Secret present</span>
        ) : (
          <span className="text-caption text-muted-foreground">· No secret yet</span>
        )}
      </div>

      {state?.message ? (
        <p className="rounded-[10px] border border-[var(--hairline)] bg-[var(--soft)] px-3 py-2 text-caption leading-relaxed text-muted-foreground">
          {state.message}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onGuide}
          className="min-h-[40px] rounded-[10px] border border-[var(--hairline)] bg-[var(--soft)] px-3 text-label font-medium text-foreground transition-colors hover:bg-[var(--hover)]"
        >
          Setup guide
        </button>
        <button
          type="button"
          onClick={onTest}
          disabled={testing}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] border border-primary/40 bg-primary/10 px-3 text-label font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-60"
        >
          {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
          {testing ? "Testing" : "Test"}
        </button>
        <button
          type="button"
          onClick={onDisconnect}
          disabled={integration.builtIn || state?.status === "NOT_CONFIGURED"}
          title={
            integration.builtIn
              ? "Built into Base44, so there is no key to disconnect."
              : "Clear this integration's stored status."
          }
          className="min-h-[40px] rounded-[10px] border border-[var(--hairline)] px-3 text-label font-medium text-muted-foreground transition-colors hover:bg-[var(--hover)] disabled:opacity-50"
        >
          Disconnect
        </button>
      </div>
    </GlassCard>
  );
}