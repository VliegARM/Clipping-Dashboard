import { Link } from "@tanstack/react-router";
import AnalysisGuidance from "@/components/clients/AnalysisGuidance";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";

const ACTION =
  "mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]";

function State({ title, children, action }) {
  return (
    <GlassCard className="text-center">
      <p className="text-body font-medium text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
        {children}
      </p>
      {action}
    </GlassCard>
  );
}

export function AnalyticsNoClients() {
  return (
    <State
      title="No clients yet"
      action={
        <Button asChild variant="outline" className={ACTION}>
          <Link to="/clients">Open clients</Link>
        </Button>
      }
    >
      Analytics are recorded per client. Add a client and run the channel analysis to start
      collecting snapshots.
    </State>
  );
}

export function AnalyticsDisconnected() {
  return (
    <GlassCard className="text-center">
      <p className="text-body font-medium text-foreground">Channel analysis is not connected</p>
      <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
        Snapshots come from the YouTube sync. Until it is connected, the owner can record a day by
        hand with Add snapshot.
      </p>
      <AnalysisGuidance className="mx-auto mt-3 max-w-md text-left" />
    </GlassCard>
  );
}

/** No snapshot to show: either none on record at all, or none inside the window. */
export function AnalyticsEmpty({ mode, range, hasSnapshots, onShowAll }) {
  const whose = mode === "CLIENT" ? "this client" : "any client";

  if (hasSnapshots) {
    return (
      <State
        title={`No snapshots in ${range.label.toLowerCase()}`}
        action={
          <Button variant="outline" onClick={onShowAll} className={ACTION}>
            Show all time
          </Button>
        }
      >
        {whose === "any client" ? "Snapshots exist" : "This client has snapshots"} outside this
        window. Widen the range to see them.
      </State>
    );
  }

  return (
    <State
      title="No snapshots yet"
      action={
        <Button asChild variant="outline" className={ACTION}>
          <Link to="/clients">Open clients</Link>
        </Button>
      }
    >
      Analytics appear once the channel analysis has run for {whose} and stored a day of
      performance. Run it from a client's page.
    </State>
  );
}