import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Confirmation for every role change, worded differently for elevation. */
export default function RoleChangeDialog({ change, pending, onCancel, onConfirm }) {
  const elevating = change?.role === "admin";
  const who = change?.member?.full_name || change?.member?.email || "This person";

  return (
    <AlertDialog open={Boolean(change)} onOpenChange={(open) => (open ? null : onCancel())}>
      <AlertDialogContent className="border-[var(--hairline)] bg-background">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-section font-semibold text-foreground">
            {elevating ? "Give full administration?" : "Reduce to team member?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-body leading-relaxed text-muted-foreground">
            {elevating
              ? `${who} will become an OWNER: every client, payment and team record, plus integrations, secrets and the ability to change roles.`
              : `${who} will become a TEAM_MEMBER: operational pages only, with no access to settings, integrations, roles or deletions.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} className="min-h-[40px] rounded-[10px]">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
            className="min-h-[40px] rounded-[10px]"
          >
            {pending ? "Saving" : elevating ? "Make OWNER" : "Make TEAM_MEMBER"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}