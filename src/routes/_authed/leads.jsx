import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { NAV_ITEMS } from "@/lib/navigation";
import { leadStage } from "@/lib/leads";
import { getLeadsPipeline, updateLeadStatus } from "@/lib/leads-fns";
import { readableError } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import StageTotals from "@/components/leads/StageTotals";
import PipelineBoard from "@/components/leads/PipelineBoard";
import LeadList from "@/components/leads/LeadList";

const page = NAV_ITEMS[4];

export const Route = createFileRoute("/_authed/leads")({
  head: () => ({
    meta: [
      { title: "Leads · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: LeadsPage,
});

function LeadsPage() {
  const queryClient = useQueryClient();
  const fetchLeads = useServerFn(getLeadsPipeline);
  const updateStatus = useServerFn(updateLeadStatus);
  const [pendingId, setPendingId] = useState(null);

  const query = useQuery({ queryKey: ["leads"], queryFn: () => fetchLeads() });
  const leads = query.data?.leads ?? [];
  const stages = query.data?.stageTotals ?? [];

  async function handleStatusChange(lead, status) {
    setPendingId(lead.id);
    try {
      await updateStatus({ data: { id: lead.id, status } });
      await queryClient.invalidateQueries({ queryKey: ["leads"] });
      toast.success(`${lead.name} moved to ${leadStage(status).label}`);
    } catch (error) {
      toast.error(readableError(error, "The lead could not be moved."));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-title font-semibold text-foreground">Leads</h1>
        <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
          {page.purpose}
        </p>
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The pipeline could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {query.error?.message || "The request failed. Your data is unchanged."}
          </p>
          <Button
            variant="outline"
            onClick={() => query.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Retry
          </Button>
        </GlassCard>
      ) : (
        <>
          {query.isPending ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-busy="true">
              {[0, 1, 2, 3, 4].map((card) => (
                <GlassCard key={card} variant="compact">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="mt-3 h-6 w-24" />
                  <Skeleton className="mt-2 h-3 w-28" />
                </GlassCard>
              ))}
            </div>
          ) : (
            <StageTotals stages={stages} />
          )}

          {!query.isPending && leads.length === 0 ? (
            <GlassCard>
              <p className="text-body font-medium text-foreground">No leads in the pipeline yet</p>
              <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
                Every lead appears here in its stage, with the upfront cash and monthly recurring it
                could bring in.
              </p>
            </GlassCard>
          ) : (
            <>
              <PipelineBoard
                leads={leads}
                stages={stages}
                onStatusChange={handleStatusChange}
                pendingId={pendingId}
              />
              <LeadList
                leads={leads}
                stages={stages}
                onStatusChange={handleStatusChange}
                pendingId={pendingId}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}