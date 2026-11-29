import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import GlassCard from "@/components/ui/glass-card";
import { formatMoney, formatMoneyCompact } from "@/lib/currency";

const TOOLTIP = {
  background: "var(--surface-2)",
  border: "1px solid var(--hairline)",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function MonthlyFlowChart({ data, teamCost }) {
  const collected = data.reduce((sum, row) => sum + row.collected, 0);

  return (
    <GlassCard variant="compact">
      <h3 className="text-card font-semibold text-foreground">Collected revenue vs team cost</h3>
      <p className="mt-0.5 text-caption text-muted-foreground">
        Payments received each month against today&apos;s assigned team cost
      </p>

      <div
        className="mt-3 h-[220px] w-full"
        role="img"
        aria-label={`Collected revenue by month against a team cost of ${formatMoney(teamCost)} per month: ${data
          .map((row) => `${row.month} collected ${formatMoney(row.collected)}`)
          .join(", ")}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 12, bottom: 4, left: 4 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--hairline)" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              stroke="var(--hairline)"
            />
            <YAxis
              tickFormatter={formatMoneyCompact}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              stroke="var(--hairline)"
              width={56}
            />
            <Tooltip
              formatter={(value) => formatMoney(value)}
              contentStyle={TOOLTIP}
              cursor={{ fill: "var(--hover)" }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "hsl(var(--muted-foreground))" }} />
            <Bar
              dataKey="collected"
              name="Collected"
              fill="hsl(var(--success))"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="teamCost"
              name="Team cost"
              fill="hsl(var(--warning))"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-caption leading-relaxed text-muted-foreground">
        {formatMoney(collected)} collected over the last {data.length} months, against{" "}
        {formatMoney(teamCost)} of team cost per month. Team cost uses today&apos;s assigned members,
        because member cost is not stored per month.
      </p>
    </GlassCard>
  );
}