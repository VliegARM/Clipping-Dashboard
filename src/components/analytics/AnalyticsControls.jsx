import GlassCard from "@/components/ui/glass-card";
import FilterSelect from "@/components/shell/FilterSelect";
import { cn } from "@/lib/utils";

const MODES = [
  { value: "ALL", label: "All clients" },
  { value: "CLIENT", label: "Single client" },
];

/** Mode, client and date range: the same controls in both modes. */
export default function AnalyticsControls({
  mode,
  onMode,
  clientId,
  onClient,
  clientOptions,
  range,
  onRange,
  rangeOptions,
  canPickClient,
}) {
  return (
    <GlassCard variant="compact">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">View</p>
          <div
            role="group"
            aria-label="Analytics view"
            className="mt-1.5 inline-flex rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-1"
          >
            {MODES.map((option) => {
              const active = option.value === mode;
              const disabled = option.value === "CLIENT" && !canPickClient;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onMode(option.value)}
                  disabled={disabled}
                  aria-pressed={active}
                  className={cn(
                    "h-9 rounded-[9px] px-3.5 text-label font-medium transition-colors disabled:opacity-40",
                    active
                      ? "bg-[var(--hover)] text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[520px]">
          <FilterSelect
            id="analytics-client"
            label="Client"
            value={clientId ?? ""}
            options={clientOptions}
            onChange={onClient}
            disabled={mode === "ALL"}
          />
          <FilterSelect
            id="analytics-range"
            label="Date range"
            value={range}
            options={rangeOptions}
            onChange={onRange}
          />
        </div>
      </div>
      <p className="mt-3 text-caption leading-relaxed text-muted-foreground">
        {mode === "ALL"
          ? "Every client added together. Choose Single client to focus on one channel."
          : "One client's channel. The cards and charts below use the same layout as All clients."}
      </p>
    </GlassCard>
  );
}