import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import GlassCard from "@/components/ui/glass-card";
import { formatShortDate } from "@/lib/dates";

const TOOLTIP = {
  background: "var(--surface-2)",
  border: "1px solid var(--hairline)",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

/**
 * One metric over time. The series carries a row per day, with null on days that
 * have no snapshot, and the line never joins across them.
 */
export default function TrendChart({ title, caption, points, dataKey, color, format, axisFormat, gapDays }) {
  const values = points.filter((point) => point[dataKey] !== null);
  const latest = values[values.length - 1];

  const summary =
    values.length === 0
      ? "No snapshot in this range."
      : `${values.length} snapshot ${values.length === 1 ? "day" : "days"} between ${formatShortDate(
          points[0].date,
        )} and ${formatShortDate(points[points.length - 1].date)}, latest ${format(latest[dataKey])}.`;
  const gapNote =
    gapDays > 0
      ? `${gapDays} day${gapDays === 1 ? "" : "s"} in this span ${
          gapDays === 1 ? "has" : "have"
        } no snapshot, so the line breaks there.`
      : "";

  return (
    <GlassCard variant="compact">
      <h3 className="text-card font-semibold text-foreground">{title}</h3>
      <p className="mt-0.5 text-caption text-muted-foreground">{caption}</p>

      {values.length === 0 ? (
        <p className="mt-4 text-caption leading-relaxed text-muted-foreground">{summary}</p>
      ) : (
        <>
          <div
            className="mt-3 h-[220px] w-full"
            role="img"
            aria-label={`${title} over time. ${summary} ${gapNote}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 6, right: 12, bottom: 4, left: 0 }} accessibilityLayer>
                <CartesianGrid vertical={false} stroke="var(--hairline)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatShortDate}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                  minTickGap={28}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={axisFormat}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  stroke="var(--hairline)"
                  width={52}
                />
                <Tooltip
                  formatter={(value) => [format(value), title]}
                  labelFormatter={(value) => formatShortDate(value)}
                  contentStyle={TOOLTIP}
                  cursor={{ stroke: "var(--hairline)" }}
                />
                <Line
                  type="linear"
                  dataKey={dataKey}
                  name={title}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 0, fill: color }}
                  activeDot={{ r: 4 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-caption leading-relaxed text-muted-foreground">
            {summary}
            {gapNote ? ` ${gapNote}` : ""}
          </p>
        </>
      )}
    </GlassCard>
  );
}