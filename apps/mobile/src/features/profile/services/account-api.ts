import { API_ROUTES } from "@wearly/shared/api/routes";
import { authClient } from "@/lib/auth-client";

const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

/** Erase the signed-in account. The server refuses while a rental is open. */
export async function deleteOwnAccount(): Promise<void> {
  const result = (await authClient.$fetch(`${apiBase}${API_ROUTES.ACCOUNT}`, {
    method: "DELETE",
  })) as { error?: { message?: string } | null };
  if (result.error) {
    throw new Error(result.error.message ?? "Could not delete your account");
  }
}
