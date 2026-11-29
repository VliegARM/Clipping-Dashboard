import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const TIME = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

export default function MoneyStatusBar({ updatedAt, refreshing, onRefresh }) {
  const time = updatedAt ? TIME.format(new Date(updatedAt)) : null;

  return (
    <div className="flex flex-wrap items-center gap-1 text-caption text-muted-foreground">
      <span>{time ? `Last refreshed at ${time}` : "Not refreshed yet"}</span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRefresh}
        disabled={refreshing}
        className="h-8 gap-1.5 rounded-[10px] px-2 text-caption text-muted-foreground hover:text-foreground"
      >
        <RefreshCw
          className={refreshing ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
          aria-hidden="true"
        />
        {refreshing ? "Refreshing" : "Refresh"}
      </Button>
    </div>
  );
}