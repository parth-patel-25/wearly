import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { authClient } from "@/lib/auth-client";
import { posthog } from "@/lib/posthog";
import {
  type StyleAnswers,
  type StyleAnswersPatch,
  useStylePreferences,
} from "./use-style-preferences";

/**
 * Session state.
 *
 * One context over two kinds of facts: the account identity, which comes from
 * the Better Auth session (`authClient.useSession`, cookie in SecureStore), and
 * the two style answers, which are device-local for guests and account-bound
 * once signed in (`useStylePreferences`). `sessionStatus`, `isAuthenticated`,
 * `name`, `email` and `image` are derived on every read; the persisted answers
 * hydrate on cold start and merge into an account on sign-in / sign-up.
 *
 * Rentals and saved pieces are not here. Rentals belong to the account and
 * their state lives on the server; saved pieces are the neighbouring feature —
 * `features/favourites` — because they belong to an account when one exists.
 */

/**
 * Whether there is an account, kept as three states rather than a boolean.
 *
 * A boolean cannot tell "still reading the cookie from SecureStore" apart from
 * "there is no session", so every guest screen flashed for a signed-in user on
 * a cold start. Screens that gate on the session read `sessionStatus`; the
 * derived `isAuthenticated` stays for the many places that only care whether
 * an account exists once the answer is known.
 */
export type SessionStatus = "pending" | "authenticated" | "unauthenticated";

export interface SessionState extends StyleAnswers {
  /** The account's email, when the session exposes it. */
  email: string | null;
  /** Profile photo from the auth provider, when it exposes one. */
  image: string | null;
  isAuthenticated: boolean;
  /** The account's display name. Editable through Better Auth. */
  name: string | null;
  sessionStatus: SessionStatus;
}

interface SessionApi {
  /**
   * Re-fetch the Better Auth session and resolve only once the shared session
   * store holds the fresh data. Auth success handlers await this before
   * navigating, so the destination screen never renders the guest state while
   * `/get-session` is still in flight (the source of the post-sign-in flash).
   */
  refreshSession: () => Promise<void>;
  /** Persist style answers locally for guests or to the account when signed in. */
  saveStyleAnswers: (patch: StyleAnswersPatch) => Promise<void>;
  state: SessionState;
}

const SessionContext = createContext<SessionApi | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession();
  let sessionStatus: SessionStatus = "unauthenticated";
  if (isPending) {
    sessionStatus = "pending";
  } else if (data) {
    sessionStatus = "authenticated";
  }
  const { answers, saveStyleAnswers } = useStylePreferences(sessionStatus);

  // Identify once when the Better Auth session yields a user, reset when it
  // ends (sign-out, expiry, revoked session). Keyed on the stable user id so a
  // session refetch for the same user never re-identifies. PII goes on the
  // person, never the distinct id.
  const userId = data?.user.id;
  const userEmail = data?.user.email;
  const userName = data?.user.name;
  const identifiedId = useRef<string | null>(null);
  useEffect(() => {
    if (isPending) {
      return;
    }
    if (userId) {
      if (identifiedId.current !== userId) {
        identifiedId.current = userId;
        posthog?.identify(userId, {
          $set: { email: userEmail, name: userName },
        });
      }
    } else if (identifiedId.current !== null) {
      identifiedId.current = null;
      posthog?.reset();
    }
  }, [isPending, userId, userEmail, userName]);

  const state = useMemo<SessionState>(
    () => ({
      ...answers,
      email: data?.user.email ?? null,
      image: data?.user.image ?? null,
      isAuthenticated: sessionStatus === "authenticated",
      name: data?.user.name ?? null,
      sessionStatus,
    }),
    [answers, data, sessionStatus]
  );
  const api = useMemo<SessionApi>(
    () => ({ refreshSession: refetch, saveStyleAnswers, state }),
    [refetch, saveStyleAnswers, state]
  );

  return (
    <SessionContext.Provider value={api}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionApi {
  const api = useContext(SessionContext);
  if (api === null) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }
  return api;
}
