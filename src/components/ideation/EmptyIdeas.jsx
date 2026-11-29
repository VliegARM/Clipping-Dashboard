import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

export default function EmptyIdeas({ onCreate }) {
  return (
    <GlassCard variant="flush">
      <div className="px-5 py-8 text-center sm:px-8">
        <h2 className="text-section font-semibold text-foreground">No idea threads yet</h2>
        <p className="mx-auto mt-1 max-w-prose text-body leading-relaxed text-muted-foreground">
          Start a thread to capture ideas and shape them with the agency&apos;s approved video
          knowledge. Nothing is generated until you press Generate, and nothing becomes knowledge
          until the owner approves it.
        </p>
        <Button onClick={onCreate} className="mt-4 h-11 rounded-[12px]">
          Start the first thread
        </Button>
        <p className="mt-3 text-caption text-muted-foreground">
          Client-specific knowledge lives on{" "}
          <Link to="/clients" className="underline underline-offset-2">
            client records
          </Link>
          , so a thread only sees the knowledge of the client it belongs to.
        </p>
      </div>
    </GlassCard>
  );
}