import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import GlassCard from "@/components/ui/glass-card";
import { formatMoney, formatMoneyCompact } from "@/lib/currency";

const TOOLTIP = {
  background: "var(--surface-2)",
  border: "1px solid var(--hairline)",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function MrrByClientChart({ data }) {
  const total = data.reduce((sum, row) => sum + row.mrr, 0);
  const largest = data[0];

  return (
    <GlassCard variant="compact">
      <h3 className="text-card font-semibold text-foreground">MRR by client</h3>
      <p className="mt-0.5 text-caption text-muted-foreground">Monthly fee of each active client</p>

      {data.length === 0 ? (
        <p className="mt-4 text-caption leading-relaxed text-muted-foreground">
          No active client has a monthly fee set yet.
        </p>
      ) : (
        <>
          <div
            className="mt-3 h-[220px] w-full"
            role="img"
            aria-label={`Monthly recurring revenue per client: ${data
              .map((row) => `${row.name} ${formatMoney(row.mrr)}`)
              .join(", ")}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
                accessibilityLayer
              >
                <CartesianGrid horizontal={false} stroke="var(--hairline)" />
                <XAxis
                  type="number"
                  tickFormatter={formatMoneyCompact}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={96}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                />
                <Tooltip
                  formatter={(value) => formatMoney(value)}
                  contentStyle={TOOLTIP}
                  cursor={{ fill: "var(--hover)" }}
                />
                <Bar
                  dataKey="mrr"
                  name="Monthly fee"
                  fill="hsl(var(--chart-1))"
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-caption leading-relaxed text-muted-foreground">
            {formatMoney(total)} a month across {data.length} client{data.length === 1 ? "" : "s"}
            {largest ? `, largest ${largest.name} at ${formatMoney(largest.mrr)}` : ""}.
          </p>
        </>
      )}
    </GlassCard>
  );
}