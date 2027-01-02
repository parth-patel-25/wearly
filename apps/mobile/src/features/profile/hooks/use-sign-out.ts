import { useSession } from "@core/providers/session-provider";
import { clearFavourites } from "@features/favourites/lib/favourites-storage";
import { notificationKeys } from "@features/notifications/lib/notification-keys";
import { notificationApi } from "@features/notifications/services/notification-api";
import { rentalKeys } from "@features/rental/hooks/use-rentals";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@wearly/ui-native/toast";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { posthog } from "@/lib/posthog";

/**
 * Sign out.
 *
 * Calls Better Auth's `signOut` so the server session is revoked as well as the
 * local cookie being cleared — clearing local state alone would leave the
 * session alive on the server. The shared session is then re-fetched so the UI
 * reflects the guest state immediately.
 *
 * Saved pieces: the account context is empty, and the device copy is wiped —
 * the next sign-in starts from a clean slate on the shared phone.
 */
export function useSignOut() {
  const toast = useToast();
  const { refreshSession } = useSession();
  const queryClient = useQueryClient();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = useCallback(async (): Promise<boolean> => {
    setIsSigningOut(true);
    try {
      // Revoke this install's push token while the session can still authorise
      // it. Best effort: a failed revoke must never trap someone in the app.
      // The next account on this phone re-registers its own token on sign-in.
      await notificationApi.revokeDevice({}).catch(() => undefined);

      const { error } = await authClient.signOut();
      if (error) {
        toast.show(error.message ?? "Could not sign out", "error");
        return false;
      }
      posthog?.capture("user_signed_out");
      await refreshSession();
      // Rentals are account data, not device data. Dropping the cache on the
      // way out means the next account never sees a frame of the previous
      // account's Home card or list while the first fetch is in flight.
      queryClient.removeQueries({ queryKey: rentalKeys.all });
      queryClient.removeQueries({ queryKey: notificationKeys.all });
      // Saved pieces on the account, then the device copy, so a shared phone
      // starts the next account from empty.
      queryClient.removeQueries({ queryKey: ["favourites"] });
      await clearFavourites();
      toast.show("Signed out", "success");
      return true;
    } catch {
      toast.show("Could not sign out", "error");
      return false;
    } finally {
      setIsSigningOut(false);
    }
  }, [queryClient, refreshSession, toast]);

  return { isSigningOut, signOut };
}
