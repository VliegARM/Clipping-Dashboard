import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/navigation";

export default function SidebarNav({ id, collapsed = false, onNavigate }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      id={id}
      aria-label="Primary"
      className={cn("flex-1 overflow-y-auto py-3", collapsed ? "px-2" : "px-3")}
    >
      <ul className="space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
          return (
            <li key={to}>
              <Link
                to={to}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-[10px] border px-3 text-label font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0",
                  collapsed && "justify-center px-0",
                  active
                    ? "border-primary/25 bg-primary/12 text-primary"
                    : "border-transparent text-muted-foreground hover:bg-[var(--soft)] hover:text-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}