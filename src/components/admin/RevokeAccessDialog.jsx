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

/** Revoking ends someone's sign-in to this app; it is never a silent click. */
export default function RevokeAccessDialog({ member, pending, onCancel, onConfirm }) {
  const who = member?.full_name || member?.email || "This person";

  return (
    <AlertDialog open={Boolean(member)} onOpenChange={(open) => (open ? null : onCancel())}>
      <AlertDialogContent className="border-[var(--hairline)] bg-background">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-section font-semibold text-foreground">
            Revoke access?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-body leading-relaxed text-muted-foreground">
            {who} will no longer be able to sign in to this app. The records they created stay as
            they are. You can invite them again later.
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
            className="min-h-[40px] rounded-[10px] bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {pending ? "Revoking" : "Revoke access"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}