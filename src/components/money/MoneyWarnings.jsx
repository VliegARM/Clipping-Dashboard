import { Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import { WARNING_LABELS } from "@/lib/money";

export default function MoneyWarnings({ warnings = [] }) {
  if (warnings.length === 0) return null;

  return (
    <GlassCard variant="compact" className="border-warning/35">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-card font-semibold text-foreground">
            {warnings.length} active client{warnings.length === 1 ? "" : "s"}{" "}
            {warnings.length === 1 ? "needs" : "need"} commercial details
          </h2>
          <ul className="mt-2 space-y-2">
            {warnings.map((warning) => (
              <li key={warning.clientId} className="text-caption leading-relaxed text-muted-foreground">
                <Link
                  to="/clients/$clientId"
                  params={{ clientId: warning.clientId }}
                  className="font-medium text-foreground underline-offset-2 hover:underline"
                >
                  {warning.name}
                </Link>
                {": "}
                {warning.issues.map((issue) => WARNING_LABELS[issue] ?? issue).join("; ")}.
              </li>
            ))}
          </ul>
        </div>
      </div>
    </GlassCard>
  );
}