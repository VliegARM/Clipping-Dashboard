import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import MrrByClientChart from "@/components/money/charts/MrrByClientChart";
import MonthlyFlowChart from "@/components/money/charts/MonthlyFlowChart";
import CollectionRateChart from "@/components/money/charts/CollectionRateChart";

const EMPTY = { mrrByClient: [], monthlyFlow: [], collection: [], teamCost: 0 };

export default function MoneyCharts({ charts, loading }) {
  if (loading || !charts) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true">
        {[0, 1, 2].map((card) => (
          <GlassCard
            key={card}
            variant="compact"
            className={card === 2 ? "lg:col-span-2" : undefined}
          >
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-56" />
            <Skeleton className="mt-3 h-[220px] w-full" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const data = charts ?? EMPTY;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <MrrByClientChart data={data.mrrByClient} />
      <MonthlyFlowChart data={data.monthlyFlow} teamCost={data.teamCost} />
      <div className="lg:col-span-2">
        <CollectionRateChart data={data.collection} />
      </div>
    </div>
  );
}