import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { formatDate } from "@/lib/dates";
import { parseContentStrategy } from "@/lib/contentStrategy";
import { RefreshCw } from "lucide-react";

/**
 * contentStrategy as recommendation rows: what to change, what to change it to,
 * and the reasoning behind it once expanded. Legacy plain text is split into rows.
 */
export default function StrategyAccordion({ client, canRefresh, onRefresh }) {
  const { bullets, source, generated } = parseContentStrategy(client.contentStrategy);
  const expandable = bullets.some((row) => row.reasoning);

  return (
    <GlassCard variant="flush">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-section font-semibold text-foreground">Content strategy</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            {bullets.length === 0
              ? "No strategy recorded yet"
              : `${bullets.length} recommendation${bullets.length === 1 ? "" : "s"}`}
            {generated && source?.fetchedAt ? ` · from uploads fetched ${formatDate(source.fetchedAt)}` : ""}
          </p>
        </div>
        {canRefresh && (
          <Button
            variant="outline"
            onClick={onRefresh}
            className="h-11 shrink-0 gap-2 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh analysis
          </Button>
        )}
      </header>

      {bullets.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">The strategy is empty</p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            {canRefresh
              ? "Refresh the analysis to build a strategy from the channel's latest uploads, or write the strategy in the client's notes until then."
              : "An owner can refresh the analysis to build a strategy from the channel's latest uploads."}
          </p>
        </div>
      ) : expandable ? (
        <Accordion type="single" collapsible className="px-5">
          {bullets.map((row, index) => (
            <AccordionItem
              key={`${row.change}-${index}`}
              value={`row-${index}`}
              className="border-[var(--hairline)] last:border-b-0"
            >
              <AccordionTrigger
                disabled={!row.reasoning}
                className="gap-3 py-3 text-left text-body font-medium no-underline hover:no-underline disabled:cursor-default disabled:opacity-100 [&[disabled]>svg]:hidden"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-body font-medium text-foreground">{row.change}</span>
                  {row.to && (
                    <span className="text-caption font-normal text-muted-foreground">
                      Change to: {row.to}
                    </span>
                  )}
                </span>
              </AccordionTrigger>
              {row.reasoning && (
                <AccordionContent className="pb-4">
                  <p className="max-w-prose text-body leading-relaxed text-muted-foreground">
                    {row.reasoning}
                  </p>
                </AccordionContent>
              )}
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <ul className="divide-y divide-[var(--hairline)]">
          {bullets.map((row, index) => (
            <li key={`${row.change}-${index}`} className="px-5 py-3">
              <p className="text-body font-medium text-foreground">{row.change}</p>
              {row.to && (
                <p className="mt-1 text-caption text-muted-foreground">Change to: {row.to}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}