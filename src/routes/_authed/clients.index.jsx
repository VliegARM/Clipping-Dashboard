import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCESS_LEVELS, accessLevelOf } from "@/lib/accessPolicy";
import { listClients } from "@/lib/server-fns";
import { NAV_ITEMS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import GlassCard from "@/components/ui/glass-card";
import ClientsFilters from "@/components/clients/ClientsFilters";
import ClientRow from "@/components/clients/ClientRow";
import ClientFormDialog from "@/components/clients/ClientFormDialog";

const page = NAV_ITEMS.find((item) => item.to === "/clients");
const EMPTY_FILTERS = { search: "", status: "ALL", planType: "ALL", stage: "ALL" };

export const Route = createFileRoute("/_authed/clients/")({
  head: () => ({
    meta: [
      { title: "Clients · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: ClientsPage,
});

function ClientsPage() {
  const { user } = useAuth();
  const isOwner = accessLevelOf(user) === ACCESS_LEVELS.OWNER;
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();
  const list = useServerFn(listClients);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const query = useQuery({
    queryKey: ["clients", debouncedSearch, filters.status, filters.planType, filters.stage],
    queryFn: () =>
      list({
        data: {
          search: debouncedSearch.trim() || undefined,
          status: filters.status === "ALL" ? undefined : filters.status,
          planType: filters.planType === "ALL" ? undefined : filters.planType,
          stage: filters.stage === "ALL" ? undefined : filters.stage,
        },
      }),
    placeholderData: keepPreviousData,
  });

  const clients = query.data?.clients ?? [];
  const hasFilters =
    filters.search.trim() !== "" ||
    filters.status !== "ALL" ||
    filters.planType !== "ALL" ||
    filters.stage !== "ALL";

  function handleCreated(client) {
    setDialogOpen(false);
    query.refetch();
    navigate({ to: "/clients/$clientId", params: { clientId: client.id } });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Clients</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        {isOwner && (
          <Button onClick={() => setDialogOpen(true)} className="h-11 shrink-0 gap-2 rounded-[12px]">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add client
          </Button>
        )}
      </div>

      <GlassCard variant="compact">
        <ClientsFilters
          values={filters}
          onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
          onClear={() => setFilters(EMPTY_FILTERS)}
          hasFilters={hasFilters}
        />
      </GlassCard>

      {query.isPending ? (
        <div className="space-y-2" aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading clients</span>
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center gap-3 rounded-[12px] border border-[var(--hairline)] bg-[var(--glass)] px-4 py-3"
            >
              <Skeleton className="h-11 w-11 rounded-[10px]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">Clients could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {query.error?.message || "The request failed. Your data is unchanged."}
          </p>
          <Button
            variant="outline"
            onClick={() => query.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Try again
          </Button>
        </GlassCard>
      ) : clients.length === 0 ? (
        <GlassCard className="text-center">
          <Users className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="mt-2 text-body font-medium text-foreground">
            {hasFilters ? "No clients match these filters" : "No clients yet"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-caption leading-relaxed text-muted-foreground">
            {hasFilters
              ? "Try a different search or clear the filters."
              : isOwner
                ? "Add your first client to start tracking plans, fees and production."
                : "An owner adds clients. They will appear here as soon as one is created."}
          </p>
          {hasFilters ? (
            <Button
              variant="outline"
              onClick={() => setFilters(EMPTY_FILTERS)}
              className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
            >
              Clear filters
            </Button>
          ) : (
            isOwner && (
              <Button onClick={() => setDialogOpen(true)} className="mt-3 h-11 gap-2 rounded-[12px]">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add client
              </Button>
            )
          )}
        </GlassCard>
      ) : (
        <div className="space-y-2">
          <p className="text-caption text-muted-foreground" aria-live="polite">
            {clients.length} {clients.length === 1 ? "client" : "clients"}
            {hasFilters ? " matching your filters" : ""}
          </p>
          <ul className="space-y-2">
            {clients.map((client) => (
              <li key={client.id}>
                <ClientRow client={client} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {isOwner && (
        <ClientFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSaved={handleCreated}
        />
      )}
    </div>
  );
}