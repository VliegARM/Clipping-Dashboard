import { Link } from "@tanstack/react-router";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCESS_LEVELS, accessLevelOf } from "@/lib/accessPolicy";
import RoleBadge from "@/components/shell/RoleBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function initials(name, email) {
  const source = (name || email || "?").trim();
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return (parts[0]?.[0] ?? "?").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}

export default function UserMenu() {
  const { user, logout } = useAuth();
  const level = accessLevelOf(user);
  const isOwner = level === ACCESS_LEVELS.OWNER;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--soft)] text-caption font-medium text-foreground transition-colors hover:bg-[var(--hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {initials(user?.full_name, user?.email)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-[12px] border-[var(--hairline)] bg-[var(--surface-2)] p-1.5">
        <DropdownMenuLabel className="px-2 py-2 font-normal">
          <span className="block truncate text-label font-medium text-foreground">
            {user?.full_name || user?.email}
          </span>
          <span className="mt-0.5 block truncate text-caption text-muted-foreground">{user?.email}</span>
          <span className="mt-2 block">
            <RoleBadge level={level} />
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[var(--hairline)]" />
        {isOwner && (
          <DropdownMenuItem asChild className="min-h-[40px] cursor-pointer rounded-[8px] px-2 text-label">
            <Link to="/admin">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Access &amp; roles
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={() => logout()}
          className="min-h-[40px] cursor-pointer rounded-[8px] px-2 text-label"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}