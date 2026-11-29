import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { NAV_ITEMS } from "@/lib/navigation";
import { getTeamAllocation } from "@/lib/team-fns";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import CapacitySummary from "@/components/team/CapacitySummary";
import TeamLane from "@/components/team/TeamLane";
import TeamMemberDialog from "@/components/team/TeamMemberDialog";

const page = NAV_ITEMS[9];

export const Route = createFileRoute("/_authed/team")({
  head: () => ({
    meta: [
      { title: "Team · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  const { user } = useAuth();
  const canEdit = user?.role === "admin";
  const queryClient = useQueryClient();
  const fetchTeam = useServerFn(getTeamAllocation);
  const [dialog, setDialog] = useState(null);

  const query = useQuery({ queryKey: ["team-allocation"], queryFn: () => fetchTeam() });
  const data = query.data;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Team</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => setDialog({ clientId: data?.clientOptions?.[0]?.value ?? "" })}
            disabled={!data?.clientOptions?.length}
            className="h-11 rounded-[12px]"
          >
            Assign team member
          </Button>
        )}
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The team could not be loaded.</p>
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
          <CapacitySummary
            people={data?.people ?? []}
            totals={data?.totals}
            loading={query.isPending}
          />

          {query.isPending ? (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-busy="true">
              {[0, 1, 2, 3].map((card) => (
                <GlassCard key={card} variant="compact">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-3 h-10 w-full" />
                </GlassCard>
              ))}
            </div>
          ) : (data?.lanes ?? []).length === 0 ? (
            <GlassCard>
              <p className="text-body font-medium text-foreground">No active clients yet</p>
              <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
                Lanes appear here for every active client. Add a client first, then assign its team.
              </p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {data.lanes.map((lane) => (
                <TeamLane
                  key={lane.clientId}
                  lane={lane}
                  canEdit={canEdit}
                  onAssign={(clientId) => setDialog({ clientId })}
                  onEdit={(member, clientId) => setDialog({ member, clientId })}
                />
              ))}
            </div>
          )}
        </>
      )}

      <TeamMemberDialog
        key={dialog ? `${dialog.member?.id ?? "new"}-${dialog.clientId}` : "closed"}
        open={dialog !== null}
        onOpenChange={(open) => setDialog(open ? dialog : null)}
        member={dialog?.member ?? null}
        clientId={dialog?.clientId ?? ""}
        clientOptions={data?.clientOptions ?? []}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["team-allocation"] })}
      />
    </div>
  );
}