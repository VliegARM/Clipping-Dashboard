import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * The app's one card surface: translucent dark glass over the black page.
 * 32–40px backdrop blur, 1px hairline border, 16px radius, restrained shadow.
 *   default — 20–24px padding for panels
 *   compact — 16px padding for metrics
 *   row     — tighter radius and padding for list rows
 *   flush   — no padding, for panels with their own divided rows
 */
const glassCard = cva(
  "rounded-[16px] border border-[var(--hairline)] bg-[var(--glass)] shadow-glass backdrop-blur-[36px]",
  {
    variants: {
      variant: {
        default: "p-5 sm:p-6",
        compact: "p-4",
        row: "rounded-[12px] px-4 py-3",
        flush: "overflow-hidden",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export default function GlassCard({ variant, className, children, ...props }) {
  return (
    <div className={cn(glassCard({ variant }), className)} {...props}>
      {children}
    </div>
  );
}