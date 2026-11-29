import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAnalysisAvailability } from "@/lib/server-fns";
import AnalysisGuidance from "@/components/clients/AnalysisGuidance";

/**
 * Channel analysis stays off until the YouTube API key exists. Nothing here fakes
 * a result: the manual client fields above remain fully usable either way.
 */
export default function AnalyzeChannelSection() {
  const checkAvailability = useServerFn(getAnalysisAvailability);
  const { data, isLoading } = useQuery({
    queryKey: ["analysis-availability"],
    queryFn: () => checkAvailability(),
    staleTime: 60000,
  });

  return (
    <section
      aria-labelledby="analyze-channel-heading"
      className="rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-4"
    >
      <h3 id="analyze-channel-heading" className="text-label font-medium text-foreground">
        Analyze channel
      </h3>

      {isLoading ? (
        <p className="mt-1 text-caption text-muted-foreground">Checking the connection…</p>
      ) : data?.available ? (
        <p className="mt-1 text-caption text-muted-foreground">
          The API key is connected. Refresh the analysis from the client page.
        </p>
      ) : (
        <AnalysisGuidance bare className="mt-1" />
      )}
    </section>
  );
}