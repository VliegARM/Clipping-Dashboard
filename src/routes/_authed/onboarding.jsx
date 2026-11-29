import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { NAV_ITEMS } from "@/lib/navigation";
import { getOnboardingAgreement } from "@/lib/onboarding-fns";
import AgreementPanel from "@/components/onboarding/AgreementPanel";
import GuideList from "@/components/onboarding/GuideList";

const page = NAV_ITEMS[10];

export const Route = createFileRoute("/_authed/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { user } = useAuth();
  const fetchAgreement = useServerFn(getOnboardingAgreement);
  const query = useQuery({
    queryKey: ["onboarding-agreement"],
    queryFn: () => fetchAgreement(),
  });

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-title font-semibold text-foreground">Onboarding</h1>
        <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
          {page.purpose}
        </p>
      </header>

      <AgreementPanel
        agreement={query.data ?? null}
        canReplace={user?.role === "admin"}
        loading={query.isPending}
      />

      <section className="space-y-3">
        <div>
          <h2 className="text-section font-semibold text-foreground">The onboarding guide</h2>
          <p className="mt-1 max-w-3xl text-caption leading-relaxed text-muted-foreground">
            The same eight steps for every client, in the order the agency works through them. This is
            guidance, not a per-client checklist.
          </p>
        </div>
        <GuideList />
      </section>
    </div>
  );
}