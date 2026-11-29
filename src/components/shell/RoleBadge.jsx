import { cn } from "@/lib/utils";
import { ACCESS_LEVELS } from "@/lib/accessPolicy";

export default function RoleBadge({ level, className }) {
  const isOwner = level === ACCESS_LEVELS.OWNER;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-medium uppercase tracking-[0.12em]",
        isOwner ? "status-primary" : "status-neutral",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", isOwner ? "bg-primary" : "bg-muted-foreground")}
      />
      {isOwner ? "OWNER" : "TEAM_MEMBER"}
    </span>
  );
}