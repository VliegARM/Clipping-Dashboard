import GlassCard from "@/components/ui/glass-card";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export default function MessageList({ thread, messages }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">{thread.title}</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {thread.clientName ? `${thread.clientName} · ` : "No client · "}
          {messages.length} message{messages.length === 1 ? "" : "s"}
        </p>
      </header>

      {messages.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">Nothing in this thread yet</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            Write an idea below and use Send to save it, or Generate to ask for ideas built from
            approved knowledge and this thread.
          </p>
        </div>
      ) : (
        <div role="log" aria-live="polite" aria-label="Thread messages">
          <ol className="divide-y divide-[var(--hairline)]">
            {messages.map((message) => {
              const fromOperator = message.role === "USER";
              return (
                <li key={message.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span
                      className={cn(
                        "text-caption font-semibold uppercase tracking-[0.12em]",
                        fromOperator ? "text-muted-foreground" : "text-ai",
                      )}
                    >
                      {fromOperator ? "Operator" : "Generated ideas"}
                    </span>
                    <span className="text-caption text-muted-foreground">
                      {relativeTime(message.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-body leading-relaxed text-foreground">
                    {message.content}
                  </p>
                  {!fromOperator && (
                    <p className="mt-2 text-caption text-muted-foreground">
                      Draft output. It becomes knowledge only if the owner approves it below.
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </GlassCard>
  );
}