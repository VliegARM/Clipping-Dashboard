import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import SidebarNav from "@/components/shell/SidebarNav";

export default function MobileSidebar({ open, onOpenChange }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[280px] border-r border-[var(--hairline)] bg-background p-0"
      >
        <SheetHeader className="space-y-1 border-b border-[var(--hairline)] px-5 py-4 pr-12 text-left">
          <SheetTitle className="text-card font-semibold text-foreground">Agency Admin</SheetTitle>
          <SheetDescription className="text-caption text-muted-foreground">
            Workspace navigation
          </SheetDescription>
        </SheetHeader>
        <SidebarNav id="app-mobile-nav" onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}