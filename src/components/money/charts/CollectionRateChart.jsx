import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import GlassCard from "@/components/ui/glass-card";
import { formatMoney } from "@/lib/currency";

const TOOLTIP = {
  background: "var(--surface-2)",
  border: "1px solid var(--hairline)",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function CollectionRateChart({ data }) {
  const expected = data.reduce((sum, row) => sum + row.expected, 0);
  const paid = data.reduce((sum, row) => sum + row.paid, 0);
  const overall = expected > 0 ? Math.round((paid / expected) * 100) : null;

  return (
    <GlassCard variant="compact">
      <h3 className="text-card font-semibold text-foreground">Payment collection rate</h3>
      <p className="mt-0.5 text-caption text-muted-foreground">
        Paid amount as a share of the amount due each month
      </p>

      {data.length === 0 ? (
        <p className="mt-4 text-caption leading-relaxed text-muted-foreground">
          No payments are due in the last six months yet.
        </p>
      ) : (
        <>
          <div
            className="mt-3 h-[220px] w-full"
            role="img"
            aria-label={`Collection rate by month: ${data
              .map((row) => `${row.month} ${row.rate}%`)
              .join(", ")}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 16, right: 12, bottom: 4, left: 4 }} accessibilityLayer>
                <CartesianGrid vertical={false} stroke="var(--hairline)" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                  width={44}
                />
                <Tooltip
                  formatter={(value, name, entry) => [
                    `${value}% of ${formatMoney(entry?.payload?.expected)} due`,
                    "Collected",
                  ]}
                  contentStyle={TOOLTIP}
                  cursor={{ fill: "var(--hover)" }}
                />
                <Bar
                  dataKey="rate"
                  name="Collection rate"
                  fill="hsl(var(--analytics))"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="rate"
                    position="top"
                    formatter={(value) => `${value}%`}
                    style={{ fontSize: 11, fill: "hsl(var(--foreground))" }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-caption leading-relaxed text-muted-foreground">
            {formatMoney(paid)} of {formatMoney(expected)} due has been collected
            {overall === null ? "" : ` (${overall}% overall)`}.
          </p>
        </>
      )}
    </GlassCard>
  );
}