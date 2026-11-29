import GlassCard from "@/components/ui/glass-card";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export default function ThreadList({ threads, selectedId, onSelect }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-4 py-3">
        <h2 className="text-card font-semibold text-foreground">Saved history</h2>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {threads.length} thread{threads.length === 1 ? "" : "s"}
        </p>
      </header>

      <nav aria-label="Idea threads" className="max-h-[520px] overflow-y-auto">
        <ul className="divide-y divide-[var(--hairline)]">
          {threads.map((thread) => {
            const active = thread.id === selectedId;
            return (
              <li key={thread.id}>
                <button
                  type="button"
                  onClick={() => onSelect(thread.id)}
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
                    {thread.title}
                  </span>
                  <span className="truncate text-caption text-muted-foreground">
                    {thread.clientName ?? "No client"}
                    {thread.lastMessageAt ? ` · ${relativeTime(thread.lastMessageAt)}` : " · no messages"}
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