import { Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { pageTitleFor } from "@/lib/navigation";
import { useSidebarPreference } from "@/hooks/useSidebarPreference";
import { ThemeProvider } from "@/components/shell/ThemeProvider";
import Sidebar from "@/components/shell/Sidebar";
import MobileSidebar from "@/components/shell/MobileSidebar";
import TopBar from "@/components/shell/TopBar";
import DemoBanner from "@/components/demo/DemoBanner";

export default function AppShell() {
  const { user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, toggleSidebar] = useSidebarPreference(user?.id);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ThemeProvider>
      <div
        className="min-h-screen bg-background"
        style={{ "--sidebar-width": collapsed ? "72px" : "260px" }}
      >
        <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />
        <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

        <div className="md:pl-[var(--sidebar-width)]">
          <TopBar
            title={pageTitleFor(pathname)}
            onOpenSidebar={() => setMobileOpen(true)}
            navOpen={mobileOpen}
          />
          <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 lg:px-8 lg:py-8">
            <DemoBanner />
            <Outlet />
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}