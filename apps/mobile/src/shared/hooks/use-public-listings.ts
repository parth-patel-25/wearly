import { queryOptions, useQuery } from "@tanstack/react-query";
import { API_ROUTES } from "@wearly/shared/api/routes";
import type { Listing } from "@wearly/shared/api/types";

const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

async function fetchPublicListings(): Promise<Listing[]> {
  const response = await fetch(`${apiBase}${API_ROUTES.LISTINGS.PUBLIC}`);
  if (!response.ok) {
    throw new Error(`Failed to load listings (${response.status})`);
  }
  const data = (await response.json()) as Listing[];
  if (!Array.isArray(data)) {
    throw new Error("Failed to load listings");
  }
  return data;
}

/**
 * The public catalogue feed, and the query key every screen shares.
 *
 * Kept at a minute of freshness because this is a browsing feed, not an inbox:
 * a buyer flipping between Home and Discover should see the pieces they just
 * looked at without waiting on the network again, and the first request of a
 * session is the expensive one when the API is cold. Focus refetch still
 * happens, but only once the data is actually stale.
 *
 * Exported as an options object so the splash can prefetch it before Home
 * mounts — the cold-start request then overlaps the boot animation.
 */
export const publicListingsQuery = queryOptions<Listing[]>({
  queryFn: fetchPublicListings,
  queryKey: ["public-listings"],
  staleTime: 60_000,
});

export function usePublicListings() {
  return useQuery(publicListingsQuery);
}
