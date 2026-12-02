import { useSession } from "@core/providers/session-provider";
import type { Piece } from "@shared/data/catalogue";
import { listingToPiece } from "@shared/data/listing-to-piece";
import { usePublicListings } from "@shared/hooks/use-public-listings";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getAccountFavourites } from "../services/favourites-api";
import { useFavourites } from "./use-favourites";

/**
 * The saved grid on Profile: the account's saved pieces when signed in
 * (`GET /api/favourites` — only saved pieces, not the whole public catalogue);
 * for guests, the public catalogue filtered by the local ids.
 *
 * Returned as `Piece`s: Profile already lays the grid out through
 * `useCatalogueGrid`, so the screen never learns which source they came from.
 * `isPending` lets the screen show its grid skeleton instead of claiming the
 * user has nothing saved while the first request is still in flight.
 */
export function useSavedListings(): {
  isPending: boolean;
  items: readonly Piece[];
} {
  const { state } = useSession();
  const { ids } = useFavourites();
  const { data: accountFavourites, isPending: favouritesPending } = useQuery({
    enabled: state.isAuthenticated,
    queryFn: getAccountFavourites,
    queryKey: ["favourites"],
    staleTime: 30_000,
  });
  const { data: publicListings, isPending: publicPending } =
    usePublicListings();

  const items = useMemo(() => {
    if (state.isAuthenticated) {
      return (accountFavourites ?? []).map((listing) =>
        listingToPiece(listing)
      );
    }
    const byId = new Map(
      (publicListings ?? []).map((listing) => [listing.id, listing])
    );
    return [...new Set(ids)].flatMap((id) => {
      const listing = byId.get(id);
      return listing ? [listingToPiece(listing)] : [];
    });
  }, [accountFavourites, ids, publicListings, state.isAuthenticated]);

  return {
    isPending: state.isAuthenticated ? favouritesPending : publicPending,
    items,
  };
}
