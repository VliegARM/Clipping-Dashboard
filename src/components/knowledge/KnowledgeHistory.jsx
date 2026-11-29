import GlassCard from "@/components/ui/glass-card";
import { relativeTime } from "@/lib/dates";

export default function KnowledgeHistory({ entries, total, scopeLabel }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Saved knowledge</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {total} approved {total === 1 ? "principle" : "principles"} for {scopeLabel}
        </p>
      </header>

      {entries.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">Nothing approved for this scope yet</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            Until something is approved here, generation for this scope works from the brief alone.
            Add a principle above, or pick another scope.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--hairline)]" aria-label="Approved knowledge">
          {entries.map((entry) => (
            <li key={entry.id} className="px-5 py-4">
              <p className="text-body leading-relaxed text-foreground">{entry.principle}</p>
              <p className="mt-1 text-caption text-muted-foreground">
                Approved {relativeTime(entry.timestamp)}
                {entry.note ? ` · from: ${entry.note.slice(0, 90)}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}