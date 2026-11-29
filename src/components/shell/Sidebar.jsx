import { Link } from "@tanstack/react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import SidebarNav from "@/components/shell/SidebarNav";

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[var(--hairline)] bg-background transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-[260px]",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-[var(--hairline)]",
          collapsed ? "justify-center px-2" : "px-5",
        )}
      >
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-2.5 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Agency Admin"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-primary text-[0.8125rem] font-semibold text-primary-foreground"
          >
            A
          </span>
          <span className={cn("font-heading text-[0.9375rem] font-semibold tracking-[-0.02em] text-foreground", collapsed && "sr-only")}>
            Agency Admin
          </span>
        </Link>
      </div>

      <SidebarNav id="app-sidebar-nav" collapsed={collapsed} />

      <div className={cn("mt-auto shrink-0 border-t border-[var(--hairline)] p-3", collapsed && "px-2")}>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar-nav"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex min-h-[44px] w-full items-center gap-2.5 rounded-[10px] border border-transparent px-3 text-label font-medium text-muted-foreground transition-colors",
            "hover:bg-[var(--soft)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          )}
          <span className={collapsed ? "sr-only" : ""}>Collapse</span>
        </button>
      </div>
    </aside>
  );
}