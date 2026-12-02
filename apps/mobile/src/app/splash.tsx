import { useSession } from "@core/providers/session-provider";
import { ROUTES } from "@core/routing/routes";
import { WearlySplash } from "@features/splash/wearly-splash";
import {
  markOnboardingComplete,
  readOnboardingRecord,
} from "@features/welcome/lib/onboarding-storage";
import { publicListingsQuery } from "@shared/hooks/use-public-listings";
import { useQueryClient } from "@tanstack/react-query";
import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";

/**
 * Boot brand moment.
 *
 * Plays the full performance on every launch, then routes onwards. The brand
 * moment is identical whether this is a first install or the hundredth open;
 * only the destination differs. The destination is decided from two facts,
 * never guessed:
 *
 * - a live Better Auth session → Home (an account never needs onboarding)
 * - a device that finished (or deliberately skipped) Welcome → Home
 * - anything else → Welcome
 *
 * The handover waits for the splash's own timer, the local onboarding read and
 * the session cookie. Waiting for the session is what stops a signed-in user
 * from flashing Welcome on a cold start; the timeout is what stops a slow
 * session read from stranding anyone on the splash forever. If the session has
 * not answered by then, Home is the safe destination — browsing is allowed
 * without an account, and Welcome is never shown to someone who may already
 * have one.
 */

/** Never hold the boot gate longer than this waiting for `/get-session`. */
const SESSION_WAIT_MS = 5000;

type BootState =
  | { status: "reading" }
  | { onboarded: boolean; status: "ready" };

export default function SplashScreen() {
  const router = useRouter();
  const { state } = useSession();
  const queryClient = useQueryClient();
  const [animationDone, setAnimationDone] = useState(false);
  const [boot, setBoot] = useState<BootState>({ status: "reading" });
  const [sessionWaitOver, setSessionWaitOver] = useState(false);
  const [target, setTarget] = useState<Href | null>(null);

  // Start the catalogue request while the brand moment plays. The first query
  // of a session is the one that pays for a serverless cold start, so it runs
  // here instead of waiting for Home to mount; Home joins the same in-flight
  // request through the shared query key. A failure is left to Home's own
  // query to report — the splash never blocks navigation on the feed.
  useEffect(() => {
    queryClient.prefetchQuery(publicListingsQuery).catch(() => undefined);
  }, [queryClient]);

  // Read the device record once. A storage failure is not a reason to trap the
  // user: assume a returning, onboarded device and let them browse.
  useEffect(() => {
    let active = true;

    readOnboardingRecord()
      .then((record) => {
        if (!active) {
          return;
        }
        setBoot({
          onboarded: record.completed,
          status: "ready",
        });
      })
      .catch(() => {
        if (active) {
          setBoot({
            onboarded: true,
            status: "ready",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSessionWaitOver(true), SESSION_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  const handOver = useCallback(() => setAnimationDone(true), []);

  useEffect(() => {
    if (target !== null || !animationDone || boot.status !== "ready") {
      return;
    }

    // A device that already finished (or deliberately skipped) Welcome needs
    // nothing else: its destination is Home whatever the session says. This is
    // the common reopen, so it must not wait on a cold `/get-session` after the
    // brand moment has ended — that wait is what used to leave the empty
    // background on screen after the logo settled.
    if (boot.onboarded) {
      setTarget(ROUTES.home);
      return;
    }

    const sessionStillReading =
      state.sessionStatus === "pending" && !sessionWaitOver;
    if (sessionStillReading) {
      return;
    }

    if (state.isAuthenticated) {
      // An account holder has implicitly finished onboarding. Marking it keeps
      // a later sign-out from resurrecting Welcome for them.
      markOnboardingComplete().catch(() => undefined);
      setTarget(ROUTES.home);
      return;
    }

    // Pending after the timeout counts as "unknown", which Home can serve
    // safely; Welcome is only for a device with no account and no onboarding.
    const skipWelcome = sessionWaitOver || state.sessionStatus === "pending";
    setTarget(skipWelcome ? ROUTES.home : ROUTES.welcome);
  }, [
    animationDone,
    boot,
    sessionWaitOver,
    state.isAuthenticated,
    state.sessionStatus,
    target,
  ]);

  // One navigation per resolved destination, even if the session store updates
  // again while the replace is in flight.
  useEffect(() => {
    if (target !== null) {
      router.replace(target);
    }
  }, [router, target]);

  return <WearlySplash onComplete={handOver} />;
}
