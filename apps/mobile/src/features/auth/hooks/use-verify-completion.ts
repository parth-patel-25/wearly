import { useSession } from "@core/providers/session-provider";
import { ROUTES } from "@core/routing/routes";
import { markOnboardingComplete } from "@features/welcome/lib/onboarding-storage";
import { useToast } from "@wearly/ui-native/toast";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

export type VerifyCompletionStatus = "idle" | "signing-in" | "failed";

/** How often to retry reading the freshly minted session. */
const POLL_INTERVAL_MS = 250;
const MAX_POLLS = 10;

/**
 * Navigation is gated on the actual Better Auth session, not on the OTP
 * success response. Verification can resolve while `/get-session` is still
 * settling (and the Expo client's session signal can cancel an in-flight
 * refetch), so we poll the shared session store until it reports
 * authenticated, then mark onboarding complete and leave the auth stack.
 *
 * A timeout surfaces a recoverable failure state instead of dropping the user
 * on a guest screen.
 */
export function useVerifyCompletion() {
  const router = useRouter();
  const toast = useToast();
  const { refreshSession, state } = useSession();
  const [status, setStatus] = useState<VerifyCompletionStatus>("idle");
  const navigatedRef = useRef(false);

  useEffect(() => {
    if (
      (status !== "signing-in" && status !== "failed") ||
      !state.isAuthenticated ||
      navigatedRef.current
    ) {
      return;
    }
    navigatedRef.current = true;
    markOnboardingComplete()
      .catch(() => undefined)
      .then(() => {
        toast.show("Welcome to Wearly", "success");
        if (router.canDismiss()) {
          router.dismissAll();
        } else {
          router.replace(ROUTES.home);
        }
      })
      .catch(() => {
        navigatedRef.current = false;
        setStatus("failed");
      });
  }, [router, state.isAuthenticated, status, toast]);

  useEffect(() => {
    if (status !== "signing-in" || state.isAuthenticated) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      if (cancelled) {
        return;
      }
      attempts += 1;
      try {
        await refreshSession();
      } catch {
        // A failed read is retried until the poll budget runs out.
      }
      if (cancelled) {
        return;
      }
      if (attempts >= MAX_POLLS) {
        setStatus("failed");
        return;
      }
      timer = setTimeout(() => {
        poll().catch(() => undefined);
      }, POLL_INTERVAL_MS);
    };

    timer = setTimeout(() => {
      poll().catch(() => undefined);
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [refreshSession, state.isAuthenticated, status]);

  const startSigningIn = () => {
    navigatedRef.current = false;
    setStatus("signing-in");
  };

  return { startSigningIn, status };
}
