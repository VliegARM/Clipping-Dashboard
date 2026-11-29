import { Menu } from "lucide-react";
import ThemeToggle from "@/components/shell/ThemeToggle";
import UserMenu from "@/components/shell/UserMenu";

export default function TopBar({ title, actions, onOpenSidebar, navOpen = false }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[var(--hairline)] bg-[var(--bar)] px-3 backdrop-blur-[36px] sm:px-5 lg:px-8">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-expanded={navOpen}
        aria-controls="app-mobile-nav"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--hairline)] text-muted-foreground transition-colors hover:bg-[var(--soft)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      <p className="min-w-0 truncate text-card font-semibold text-foreground">{title}</p>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {actions}
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}