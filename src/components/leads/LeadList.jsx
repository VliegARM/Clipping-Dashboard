import GlassCard from "@/components/ui/glass-card";
import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";
import LeadStatusSelect from "./LeadStatusSelect";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

/** The same pipeline as a grouped list, for phones where five columns cannot read. */
export default function LeadList({ leads, stages, onStatusChange, pendingId }) {
  const groups = stages
    .map((stage) => ({ ...stage, rows: leads.filter((lead) => lead.status === stage.value) }))
    .filter((stage) => stage.rows.length > 0);

  if (groups.length === 0) {
    return (
      <GlassCard variant="compact" className="md:hidden">
        <p className="text-body font-medium text-foreground">No leads yet</p>
        <p className="mt-1 text-caption text-muted-foreground">
          Prospects added to the pipeline appear here by stage.
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-2 md:hidden">
      {groups.map((stage) => (
        <GlassCard key={stage.value} variant="compact">
          <header className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className={cn(PILL, stage.tone)}>{stage.label}</span>
            <span className="numeric text-caption text-muted-foreground">
              {stage.count} · {formatMoney(stage.upfront)} upfront · {formatMoney(stage.monthly)} /mo
            </span>
          </header>
          <ul className="divide-y divide-[var(--hairline)]">
            {stage.rows.map((lead) => (
              <li key={lead.id} className="space-y-2 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 truncate text-body font-medium text-foreground">{lead.name}</p>
                  <p className="numeric shrink-0 text-caption text-muted-foreground">
                    {formatMoney(lead.upfrontCash)} · {formatMoney(lead.monthlyRecurring)}/mo
                  </p>
                </div>
                <LeadStatusSelect
                  value={lead.status}
                  onChange={(status) => onStatusChange(lead, status)}
                  disabled={pendingId === lead.id}
                />
              </li>
            ))}
          </ul>
        </GlassCard>
      ))}
    </div>
  );
}