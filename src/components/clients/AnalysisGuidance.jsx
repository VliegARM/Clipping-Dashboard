import { Link } from "@tanstack/react-router";
import { LONG_FORM_THRESHOLD_SECONDS } from "@/lib/videoClassification";
import { cn } from "@/lib/utils";

/**
 * The one place that explains how to connect the YouTube key. Shown wherever the
 * analysis is disconnected, so nothing ever pretends to have run.
 */
export default function AnalysisGuidance({ bare = false, className }) {
  return (
    <div
      className={cn(
        !bare && "rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-4",
        className,
      )}
    >
      <p className="text-body leading-relaxed text-muted-foreground">
        This tool will be available once you connect your API key
      </p>
      <details className="group mt-2">
        <summary className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 text-caption font-medium text-foreground marker:content-none">
          Here&apos;s how
          <span aria-hidden="true" className="text-muted-foreground group-open:hidden">
            ▾
          </span>
          <span aria-hidden="true" className="hidden text-muted-foreground group-open:inline">
            ▴
          </span>
        </summary>
        <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
          Add your YouTube API key in Base44 Secrets under{" "}
          <code className="rounded bg-[var(--hover)] px-1 py-0.5 text-[0.7rem]">YOUTUBE_API_KEY</code>,
          then check the integration on{" "}
          <Link to="/settings" className="text-foreground underline underline-offset-2">
            Settings
          </Link>
          . Once connected, videos are classified by the four-minute rule:{" "}
          {LONG_FORM_THRESHOLD_SECONDS / 60} minutes or longer is long form.
        </p>
      </details>
    </div>
  );
}