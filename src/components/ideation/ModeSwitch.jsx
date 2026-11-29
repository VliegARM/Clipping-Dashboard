import { cn } from "@/lib/utils";

const MODES = [
  { value: "IDEAS", label: "Ideas" },
  { value: "TITLES", label: "Titles" },
];

/** Chooses what Generate writes: client-tailored ideas, or titles for the uploads. */
export default function ModeSwitch({ mode, onChange, disabled }) {
  return (
    <div
      role="group"
      aria-label="What to generate"
      className="flex w-fit flex-wrap gap-1 rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-1"
    >
      {MODES.map((option) => {
        const active = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            disabled={disabled}
            className={cn(
              "h-9 rounded-[10px] px-4 text-label font-medium transition-colors disabled:opacity-60",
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
  );
}