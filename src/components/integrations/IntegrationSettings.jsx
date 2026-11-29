import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  disconnectIntegration,
  getIntegrationState,
  testIntegration,
} from "@/lib/integrations-fns";
import { INTEGRATIONS } from "@/lib/integrations";
import GlassCard from "@/components/ui/glass-card";
import IntegrationCard from "@/components/integrations/IntegrationCard";
import SetupGuideSheet from "@/components/integrations/SetupGuideSheet";

export default function IntegrationSettings() {
  const queryClient = useQueryClient();
  const fetchState = useServerFn(getIntegrationState);
  const runTest = useServerFn(testIntegration);
  const disconnect = useServerFn(disconnectIntegration);
  const [guideId, setGuideId] = useState(null);

  const query = useQuery({ queryKey: ["integration-state"], queryFn: () => fetchState() });
  const stateById = new Map((query.data?.integrations ?? []).map((row) => [row.id, row]));

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["integration-state"] });
    queryClient.invalidateQueries({ queryKey: ["integration-welcome"] });
  };

  const test = useMutation({
    mutationFn: (id) => runTest({ data: { id } }),
    onSuccess: (result) => {
      invalidate();
      if (result.status === "CONNECTED") toast.success("Connection confirmed");
      else if (result.status === "ERROR") toast.error(result.message);
      else toast.warning(result.message);
    },
    onError: (error) => toast.error(error?.message || "The test could not run."),
  });

  const remove = useMutation({
    mutationFn: (id) => disconnect({ data: { id } }),
    onSuccess: () => {
      invalidate();
      toast.success("Integration disconnected");
    },
    onError: (error) => toast.error(error?.message || "It could not be disconnected."),
  });

  const activeGuide = INTEGRATIONS.find((integration) => integration.id === guideId) ?? null;

  if (query.isError) {
    return (
      <GlassCard className="text-center">
        <p className="text-body font-medium text-danger">Integrations could not be loaded.</p>
        <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
          {query.error?.message || "The request failed. Nothing was changed."}
        </p>
      </GlassCard>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-section font-semibold text-foreground">Integrations</h2>
          <p className="mt-1 max-w-2xl text-caption leading-relaxed text-muted-foreground">
            Only status and last-test time are stored here. Credentials live in Base44 Secrets and are
            read on the server.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
          <AlertTriangle className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Never paste a key or token into this app or into chat.
        </span>
      </div>

      {query.isPending ? (
        <GlassCard className="flex items-center gap-2 text-caption text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading integration status
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {INTEGRATIONS.map((integration) => (
            <IntegrationCard
              key={integration.id}
              integration={integration}
              state={stateById.get(integration.id)}
              testing={test.isPending && test.variables === integration.id}
              onGuide={() => setGuideId(integration.id)}
              onTest={() => test.mutate(integration.id)}
              onDisconnect={() => remove.mutate(integration.id)}
            />
          ))}
        </div>
      )}

      <SetupGuideSheet
        integration={activeGuide}
        state={activeGuide ? stateById.get(activeGuide.id) : null}
        open={Boolean(activeGuide)}
        onOpenChange={(open) => {
          if (!open) setGuideId(null);
        }}
        testing={test.isPending && test.variables === activeGuide?.id}
        onTest={() => activeGuide && test.mutate(activeGuide.id)}
      />
    </section>
  );
}