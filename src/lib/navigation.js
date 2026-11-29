import {
  LayoutDashboard,
  Wallet,
  Building2,
  CalendarDays,
  Filter,
  Lightbulb,
  Image as ImageIcon,
  Brain,
  BarChart3,
  Users,
  ListChecks,
  Settings as SettingsIcon,
} from "lucide-react";

/** The sidebar map: order is fixed, every destination has its own route. */
export const NAV_ITEMS = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    purpose: "The operating picture for the agency: what needs attention today across clients, clips and money.",
  },
  {
    to: "/money",
    label: "Money",
    icon: Wallet,
    purpose: "Invoices, payouts and revenue per client, tracked in one place.",
  },
  {
    to: "/clients",
    label: "Clients",
    icon: Building2,
    purpose: "Every personal-brand client the agency builds an in-house content team for.",
  },
  {
    to: "/calendar",
    label: "Calendar",
    icon: CalendarDays,
    purpose: "The agency schedule of shoots, editing deadlines and publishing slots.",
  },
  {
    to: "/leads",
    label: "Leads",
    icon: Filter,
    purpose: "Prospects moving through the agency pipeline from first contact to signed client.",
  },
  {
    to: "/ideation",
    label: "Ideation",
    icon: Lightbulb,
    purpose: "The idea bank where concepts are captured, shaped and approved for production.",
  },
  {
    to: "/thumbnails",
    label: "Thumbnails",
    icon: ImageIcon,
    purpose: "Thumbnail concepts and versions reviewed before a clip is published.",
  },
  {
    to: "/knowledge",
    label: "Teach the AI",
    icon: Brain,
    purpose: "The principles the AI writes and designs by, kept global or scoped to one client.",
  },
  {
    to: "/analytics",
    label: "Analytics",
    icon: BarChart3,
    purpose: "Performance across clients, platforms and published clips.",
  },
  {
    to: "/team",
    label: "Team",
    icon: Users,
    purpose: "The in-house editors, clippers and managers who make up each client team.",
  },
  {
    to: "/onboarding",
    label: "Onboarding",
    icon: ListChecks,
    purpose: "The steps a new client or new team member follows to get set up.",
  },
  {
    to: "/settings",
    label: "Settings",
    icon: SettingsIcon,
    purpose: "Workspace configuration, integrations and access for this agency.",
  },
];

/** Title shown in the top bar for the current route. */
export function pageTitleFor(pathname) {
  const match = NAV_ITEMS.find((item) => item.to === pathname);
  if (match) return match.label;
  if (pathname === "/admin") return "Access & roles";
  if (pathname.startsWith("/clients/")) return "Client";
  return "Agency Admin";
}