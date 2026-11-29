import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

export default function EmptyThumbnails({ onCreate, hasClients }) {
  return (
    <GlassCard variant="flush">
      <div className="px-5 py-8 text-center sm:px-8">
        <h2 className="text-section font-semibold text-foreground">No thumbnail sessions yet</h2>
        <p className="mx-auto mt-1 max-w-prose text-body leading-relaxed text-muted-foreground">
          {hasClients
            ? "Start a session to keep one client's thumbnail briefs, references and chat in one place. Nothing is generated until you press Generate, and nothing becomes knowledge until the owner approves it."
            : "A session belongs to a client, so add a client first. Nothing is generated until you press Generate, and nothing becomes knowledge until the owner approves it."}
        </p>
        {hasClients ? (
          <Button onClick={onCreate} className="mt-4 h-11 rounded-[12px]">
            Start the first session
          </Button>
        ) : (
          <Button asChild className="mt-4 h-11 rounded-[12px]">
            <Link to="/clients">Go to clients</Link>
          </Button>
        )}
        <p className="mt-3 text-caption text-muted-foreground">
          Client knowledge lives on{" "}
          <Link to="/clients" className="underline underline-offset-2">
            client records
          </Link>
          , so a session only sees the knowledge of its own client.
        </p>
      </div>
    </GlassCard>
  );
}