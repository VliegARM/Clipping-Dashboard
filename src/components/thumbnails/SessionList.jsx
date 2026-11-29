import GlassCard from "@/components/ui/glass-card";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export default function SessionList({ sessions, selectedId, onSelect }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-4 py-3">
        <h2 className="text-card font-semibold text-foreground">Saved history</h2>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {sessions.length} session{sessions.length === 1 ? "" : "s"}
        </p>
      </header>

      <nav aria-label="Thumbnail sessions" className="max-h-[520px] overflow-y-auto">
        <ul className="divide-y divide-[var(--hairline)]">
          {sessions.map((session) => {
            const active = session.id === selectedId;
            return (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => onSelect(session.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors",
                    active ? "bg-[var(--hover)]" : "hover:bg-[var(--hover)]",
                  )}
                >
                  <span
                    className={cn(
                      "truncate text-body font-medium",
                      active ? "text-foreground" : "text-foreground/90",
                    )}
                  >
                    {session.title}
                  </span>
                  <span className="truncate text-caption text-muted-foreground">
                    {session.clientName ?? "Client removed"}
                    {session.lastMessageAt
                      ? ` · ${relativeTime(session.lastMessageAt)}`
                      : " · no messages"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </GlassCard>
  );
}