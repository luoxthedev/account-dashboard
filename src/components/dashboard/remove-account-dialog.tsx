"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";

export function RemoveAccountDialog({
  account,
  platform,
  pending,
  onCancel,
  onConfirm,
}: {
  account: PublicAccount | null;
  platform: PlatformMeta | null;
  pending: boolean;
  onCancel: () => void;
  onConfirm: (account: PublicAccount) => void;
}) {
  return (
    <Dialog open={account !== null} onOpenChange={(open) => !open && !pending && onCancel()}>
      <DialogContent className="gap-5 p-5 sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Retirer « {account?.label} » ?
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Le compte disparaît du tableau et son secret est effacé de ce serveur. Votre compte{" "}
            {platform?.name} n’est pas touché : vous pourrez le rajouter plus tard.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="-mx-5 -mb-5 px-5">
          <DialogClose render={<Button variant="outline" className="h-9 px-3" disabled={pending} />}>
            Garder
          </DialogClose>
          <Button
            className="h-9 bg-destructive px-3 text-white hover:bg-destructive/85 dark:text-background"
            disabled={pending}
            onClick={() => account && onConfirm(account)}
          >
            {pending ? "Suppression…" : "Retirer le compte"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
