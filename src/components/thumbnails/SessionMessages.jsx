import GlassCard from "@/components/ui/glass-card";
import { Image } from "@/components/ui/image";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export default function SessionMessages({ session, messages }) {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">{session.title}</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          {session.clientName ?? "Client removed"} · {messages.length} message
          {messages.length === 1 ? "" : "s"}
        </p>
      </header>

      {messages.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">Nothing in this session yet</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            Describe the brief below and use Send to save it, or Generate to ask for thumbnail
            concepts built from approved knowledge and this session.
          </p>
        </div>
      ) : (
        <div role="log" aria-live="polite" aria-label="Session messages">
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
                      {fromOperator ? "Operator" : message.imageUrl ? "Generated thumbnail" : "Generated concepts"}
                    </span>
                    <span className="text-caption text-muted-foreground">
                      {relativeTime(message.timestamp)}
                    </span>
                    {message.rating !== null && (
                      <span className="text-caption text-muted-foreground">
                        · Rated {message.rating}/5
                      </span>
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-body leading-relaxed text-foreground">
                    {message.content}
                  </p>
                  {message.imageUrl && (
                    <Image
                      src={message.imageUrl}
                      alt={`Thumbnail attached to this message in ${session.title}`}
                      className="mt-3 aspect-video w-full max-w-md rounded-[10px] border border-[var(--hairline)] object-cover"
                    />
                  )}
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