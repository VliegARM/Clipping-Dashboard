import { STATUS_LABELS } from "@/lib/integrations";
import { cn } from "@/lib/utils";

const TONE = {
  CONNECTED: "status-success",
  ERROR: "status-danger",
  NOT_CONFIGURED: "status-neutral",
};

export default function StatusPill({ status, className }) {
  const tone = TONE[status] ?? TONE.NOT_CONFIGURED;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium",
        tone,
        className,
      )}
    >
      {STATUS_LABELS[status] ?? STATUS_LABELS.NOT_CONFIGURED}
    </span>
  );
}