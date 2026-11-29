import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

/** The shared frame for the client detail side panels. */
export default function DetailPanel({ title, caption, action, className, children }) {
  return (
    <GlassCard variant="flush" className={className}>
      <header className="flex items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-section font-semibold text-foreground">{title}</h2>
          {caption && <p className="mt-1 text-caption text-muted-foreground">{caption}</p>}
        </div>
        {action && (
          <Link
            to={action.to}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-0.5 text-caption text-muted-foreground transition-colors hover:text-foreground"
          >
            {action.label}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </header>
      <div className={cn("px-5 py-4")}>{children}</div>
    </GlassCard>
  );
}

export function PanelEmpty({ children }) {
  return <p className="text-caption leading-relaxed text-muted-foreground">{children}</p>;
}