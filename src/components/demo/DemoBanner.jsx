import { useAuth } from "@/lib/AuthContext";
import { DEMO_MODE, isDemoReadOnly } from "@/lib/demoMode";

/** The one visible signal that a demo visitor is looking at a read-only copy. */
export default function DemoBanner() {
  const { user } = useAuth();
  if (!isDemoReadOnly(user)) return null;

  return (
    <div
      role="status"
      className="mb-4 rounded-[10px] border border-[var(--hairline)] bg-[var(--soft)] px-3 py-2 text-caption text-muted-foreground"
    >
      {DEMO_MODE.banner}
    </div>
  );
}