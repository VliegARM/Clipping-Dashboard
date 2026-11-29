import { cn } from "@/lib/utils";
import LeadCard from "./LeadCard";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

/** The pipeline as five columns, from tablet width up. Phones get the list view. */
export default function PipelineBoard({ leads, stages, onStatusChange, pendingId }) {
  return (
    <div className="hidden gap-3 md:grid md:grid-cols-5">
      {stages.map((stage) => {
        const rows = leads.filter((lead) => lead.status === stage.value);
        return (
          <section
            key={stage.value}
            className="rounded-[16px] border border-[var(--hairline)] bg-[var(--glass)] p-2.5 shadow-glass backdrop-blur-[36px]"
          >
            <header className="mb-2 flex items-center justify-between gap-2 px-1">
              <span className={cn(PILL, stage.tone)}>{stage.label}</span>
              <span className="numeric text-caption text-muted-foreground">{rows.length}</span>
            </header>
            <div className="space-y-2">
              {rows.length === 0 ? (
                <p className="px-1 py-3 text-caption text-muted-foreground">No leads</p>
              ) : (
                rows.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onStatusChange={onStatusChange}
                    pending={pendingId === lead.id}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}