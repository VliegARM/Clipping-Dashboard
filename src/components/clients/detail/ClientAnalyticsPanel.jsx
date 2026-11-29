import DetailPanel, { PanelEmpty } from "@/components/clients/detail/DetailPanel";
import { formatDate } from "@/lib/dates";

const COUNT = new Intl.NumberFormat("en-GB");
const DECIMAL = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

function metric(value, format) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return format(number);
}

export default function ClientAnalyticsPanel({ snapshot, className }) {
  return (
    <DetailPanel
      title="Analytics"
      caption={snapshot ? `Snapshot from ${formatDate(snapshot.date)}` : "No snapshot yet"}
      action={{ label: "Open Analytics", to: "/analytics" }}
      className={className}
    >
      {!snapshot ? (
        <PanelEmpty>
          No analytics have been captured for this client yet. Snapshots from the Analytics page
          appear here.
        </PanelEmpty>
      ) : (
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-caption uppercase tracking-[0.12em] text-muted-foreground">Views</dt>
            <dd className="numeric mt-1 text-card font-semibold text-foreground">
              {metric(snapshot.views, (value) => COUNT.format(value))}
            </dd>
          </div>
          <div>
            <dt className="text-caption uppercase tracking-[0.12em] text-muted-foreground">
              Subscribers
            </dt>
            <dd className="numeric mt-1 text-card font-semibold text-foreground">
              {metric(snapshot.subscribers, (value) => COUNT.format(value))}
            </dd>
          </div>
          <div>
            <dt className="text-caption uppercase tracking-[0.12em] text-muted-foreground">
              Watch hours
            </dt>
            <dd className="numeric mt-1 text-card font-semibold text-foreground">
              {metric(snapshot.watchHours, (value) => DECIMAL.format(value))}
            </dd>
          </div>
          <div>
            <dt className="text-caption uppercase tracking-[0.12em] text-muted-foreground">CTR</dt>
            <dd className="numeric mt-1 text-card font-semibold text-foreground">
              {metric(snapshot.impressionsCTR, (value) => `${DECIMAL.format(value)}%`)}
            </dd>
          </div>
        </dl>
      )}
    </DetailPanel>
  );
}