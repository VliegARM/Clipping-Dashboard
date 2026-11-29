import { useState } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { getAnalysisAvailability, getClient } from "@/lib/server-fns";
import ClientHeader from "@/components/clients/detail/ClientHeader";
import StageTracker from "@/components/clients/detail/StageTracker";
import StageChangeDialog from "@/components/clients/detail/StageChangeDialog";
import StrategyAccordion from "@/components/clients/detail/StrategyAccordion";
import RefreshAnalysisDialog from "@/components/clients/detail/RefreshAnalysisDialog";
import ClientTeamPanel from "@/components/clients/detail/ClientTeamPanel";
import ClientPaymentsPanel from "@/components/clients/detail/ClientPaymentsPanel";
import ClientAnalyticsPanel from "@/components/clients/detail/ClientAnalyticsPanel";
import ClientNotesPanel from "@/components/clients/detail/ClientNotesPanel";
import ClientFormDialog from "@/components/clients/ClientFormDialog";

export const Route = createFileRoute("/_authed/clients/$clientId")({
  loader: async ({ params }) => {
    const result = await getClient({ data: { id: params.clientId } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.client?.name ?? "Client"} · Agency Admin` },
      {
        name: "description",
        content: "Client record: plan, fees, production stage, team, payments and strategy.",
      },
    ],
  }),
  component: ClientDetailPage,
});

function ClientDetailPage() {
  const { client, progress, teamMembers, payments, latestSnapshot } = Route.useLoaderData();
  const { user } = useAuth();
  const canEdit = can(user, "operations.write");
  const canMoveStage = can(user, "operations.act");
  const [editing, setEditing] = useState(false);
  const [stageTarget, setStageTarget] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const checkAvailability = useServerFn(getAnalysisAvailability);
  const availability = useQuery({
    queryKey: ["analysis-availability"],
    queryFn: () => checkAvailability(),
    staleTime: 60000,
  });

  const currentStage = progress[0]?.stage ?? null;

  return (
    <div className="space-y-5">
      <Link
        to="/clients"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-caption text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All clients
      </Link>

      <ClientHeader
        client={client}
        currentStage={currentStage}
        canEdit={canEdit}
        onEdit={() => setEditing(true)}
      />

      <StageTracker
        progress={progress}
        canMove={canMoveStage}
        onMove={(stage) => setStageTarget(stage)}
      />

      <StrategyAccordion
        client={client}
        canRefresh={canEdit}
        onRefresh={() => setRefreshing(true)}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ClientTeamPanel members={teamMembers} canSeeCost={canEdit} />
        <ClientAnalyticsPanel snapshot={latestSnapshot} />
        <ClientPaymentsPanel payments={payments} className="lg:col-span-2" />
        {canEdit && <ClientNotesPanel notes={client.notes} className="lg:col-span-2" />}
      </div>

      {canMoveStage && (
        <StageChangeDialog
          open={stageTarget !== null}
          onOpenChange={(open) => setStageTarget(open ? (stageTarget ?? currentStage) : null)}
          client={client}
          initialStage={stageTarget ?? currentStage}
        />
      )}

      {canEdit && (
        <>
          <ClientFormDialog
            open={editing}
            onOpenChange={setEditing}
            client={client}
            onSaved={() => {
              setEditing(false);
              router.invalidate();
            }}
          />
          <RefreshAnalysisDialog
            open={refreshing}
            onOpenChange={setRefreshing}
            client={client}
            available={Boolean(availability.data?.available)}
            onApplied={() => router.invalidate()}
          />
        </>
      )}
    </div>
  );
}