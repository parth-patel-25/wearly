import { useSession } from "@core/providers/session-provider";
import { clearFavourites } from "@features/favourites/lib/favourites-storage";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@wearly/ui-native/toast";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { posthog } from "@/lib/posthog";
import { deleteOwnAccount } from "../services/account-api";

/**
 * Delete the account, then drop everything this device remembers about it.
 *
 * The server ends every session itself, so the sign-out that follows only
 * clears the local cookie and is allowed to fail.
 */
export function useDeleteAccount() {
  const toast = useToast();
  const { refreshSession } = useSession();
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteAccount = useCallback(async (): Promise<boolean> => {
    setIsDeleting(true);
    try {
      await deleteOwnAccount();
    } catch (error) {
      toast.show(
        error instanceof Error
          ? error.message
          : "Could not delete your account",
        "error"
      );
      setIsDeleting(false);
      return false;
    }

    // Past this point the account is gone, so nothing may report a failure.
    posthog?.capture("account_deleted");
    await authClient.signOut().catch(() => undefined);
    await refreshSession().catch(() => undefined);
    await clearFavourites().catch(() => undefined);
    queryClient.clear();
    toast.show("Your account was deleted", "success");
    setIsDeleting(false);
    return true;
  }, [queryClient, refreshSession, toast]);

  return { deleteAccount, isDeleting };
}
