import { useSession } from "@core/providers/session-provider";
import { ROUTES, rentalFor } from "@core/routing/routes";
import { FilterSheet } from "@features/discover/components/filter-sheet";
import { useDiscoverListings } from "@features/discover/hooks/use-discover-listings";
import { HomeContent } from "@features/home/components/home-content";
import { HomeIntroCard } from "@features/home/components/home-intro-card";
import { HomeSearch } from "@features/home/components/home-search";
import { HomeSkeleton } from "@features/home/components/home-skeleton";
import { RecommendedGrid } from "@features/home/components/recommended-grid";
import { HomeRentalCard } from "@features/rental/components/home-rental-card";
import { useAllRentals } from "@features/rental/hooks/use-rentals";
import {
  HOME_MIN_PRIORITY,
  selectAttention,
} from "@features/rental/lib/rental-attention";
import { rentalSummary } from "@shared/data/catalogue";
import type { Filters } from "@shared/data/filters";
import {
  activeFilterCount,
  encodeFilters,
  NO_FILTERS,
} from "@shared/data/filters";
import { listingToPiece } from "@shared/data/listing-to-piece";
import { useCatalogueGrid } from "@shared/hooks/use-catalogue-grid";
import { usePublicListings } from "@shared/hooks/use-public-listings";
import { Text } from "@wearly/ui-native/text";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";

/**
 * Home — the magazine marketplace.
 *
 * Two full-bleed white cards separated by a `bg-muted` gap: the header card
 * on top (greeting + search, rounded on the bottom corners only) and the
 * content sheet below (rounded on the top corners only). The greeting scrolls
 * away; the search strip is the `ScrollView`'s sticky child (index 1) and
 * stays pinned — at rest the two white blocks read as one header card.
 * Everything inside the sheet keeps its existing order: hero → categories →
 * occasions → trending / new / looks, then the recommended grid.
 *
 * One vertical scroller owns the gesture. The rails inside are horizontal, and
 * the six-piece recommended grid is plain flex pairs — far below the count
 * where a nested virtualised list would pay for itself. Search hands off to
 * Discover with a `q` param — Home never filters locally.
 */

const RAIL_COUNT = 8;
const GRID_COUNT = 6;

export default function HomeScreen() {
  const router = useRouter();
  const { state } = useSession();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { data: rawListings, error: listingsError } = usePublicListings();
  const { data: rentals } = useAllRentals();
  // The sheet's footer promises a real count. Asking the same server endpoint
  // while the sheet is open keeps Home honest without filtering the rails with
  // a second, local rule set. It is disabled while the sheet is closed.
  const { data: filterPreview, isFetching: filterCountLoading } =
    useDiscoverListings("", filters, null, { enabled: sheetOpen });
  const pieces = useMemo(
    () => (rawListings ?? []).map((listing) => listingToPiece(listing)),
    [rawListings]
  );
  const { favourites, items, onFavourite } = useCatalogueGrid(pieces);

  const trending = useMemo(
    () =>
      pieces.slice(0, RAIL_COUNT).map((piece, index) => ({
        fact: items[index]?.fact ?? piece.lender.neighbourhood,
        id: piece.id,
        name: piece.name,
        placeholderTone: piece.gallery[0] ?? "muted",
        price: rentalSummary(piece, 2),
        src: piece.images[0],
      })),
    [pieces, items]
  );
  const fresh = useMemo(
    () =>
      pieces
        .slice(-RAIL_COUNT)
        .reverse()
        .map((piece) => ({
          fact: "Just added",
          id: piece.id,
          name: piece.name,
          placeholderTone: piece.gallery[0] ?? "muted",
          price: rentalSummary(piece, 2),
          src: piece.images[0],
        })),
    [pieces]
  );
  const recommended = useMemo(() => items.slice(0, GRID_COUNT), [items]);
  /**
   * At most one rental clears the Home bar. Pending session and guests get
   * `null`, so the magazine never opens with a guest-shaped rental card or a
   * skeleton where the hero belongs.
   */
  const homeAttention = useMemo(() => {
    if (!state.isAuthenticated) {
      return null;
    }
    const [first] = selectAttention(rentals?.items ?? []);
    return first && first.priority >= HOME_MIN_PRIORITY ? first : null;
  }, [rentals, state.isAuthenticated]);
  const open = (id: string) => router.push(ROUTES.product(id));
  const toProfile = () => router.navigate(ROUTES.profile);
  const toNotifications = () => router.push(ROUTES.notifications);
  // Home search is an entry point: it opens the keyboard here, then hands the
  // finished query to Discover on submit. The filter sheet is the same one
  // Discover uses; applying hands its filters over rather than filtering Home.
  const toDiscover = () => router.navigate(ROUTES.discover);
  const submitSearch = () => {
    const next = query.trim();
    if (next.length === 0) {
      return;
    }
    Keyboard.dismiss();
    router.navigate({ params: { q: next }, pathname: ROUTES.discover });
  };
  const showFilteredResults = () => {
    setSheetOpen(false);
    router.navigate({
      params: {
        filters: encodeFilters(filters),
        filtersAt: String(Date.now()),
      },
      pathname: ROUTES.discover,
    });
  };
  const filterCount = activeFilterCount(filters);

  return (
    <View className="flex-1 bg-muted">
      {/* Direct children must stay Views: stickyHeaderIndices counts them.
          No container gap — spacing lives on the sheet wrapper so the two
          white blocks stay flush at rest. */}
      <ScrollView
        contentContainerClassName="pb-0"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
      >
        <View>
          <HomeIntroCard
            onNotifications={toNotifications}
            onProfile={toProfile}
          />
        </View>
        {/* The pinned strip: the white bottom half of the header card,
            rounded on the bottom corners only. `pt-4` stays constant in both
            resting and docked states so the sticky pin never re-lays-out
            mid-scroll. Solid `bg-card` so scrolled content slides
            underneath it. */}
        <View className="rounded-b-5xl bg-card px-gutter pt-4 pb-5">
          <HomeSearch
            activeFilterCount={filterCount}
            onChange={setQuery}
            onFilters={() => setSheetOpen(true)}
            onSubmit={submitSearch}
            value={query}
          />
        </View>
        {/* The muted gap lives here: transparent `pt-3` over the page
            background, then the full-bleed white sheet with rounded top
            corners only — grey shows in the notches on both facing edges. */}
        <View className="pt-3">
          <View className="rounded-t-5xl bg-card">
            <View className="gap-10 px-5 pt-5 pb-4">
              {homeAttention ? (
                <HomeRentalCard
                  attention={homeAttention}
                  onOpen={() => router.push(rentalFor(homeAttention.rental.id))}
                />
              ) : null}
              {rawListings === undefined && !listingsError ? (
                <HomeSkeleton />
              ) : (
                <>
                  <HomeContent
                    favourites={favourites}
                    fresh={fresh}
                    onExploreHero={toDiscover}
                    onFavourite={onFavourite}
                    onOpen={open}
                    onSeeAll={toDiscover}
                    pieces={pieces}
                    trending={trending}
                  />
                  <View className="gap-4">
                    <RecommendedGrid
                      favourites={favourites}
                      items={recommended}
                      onFavourite={onFavourite}
                      onOpen={open}
                    />
                    {pieces.length === 0 ? (
                      <Text tone="muted-foreground" variant="caption">
                        No pieces listed yet — be the first to share your
                        wardrobe.
                      </Text>
                    ) : null}
                  </View>
                </>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <FilterSheet
        filters={filters}
        isUpdating={filterCountLoading}
        onApply={setFilters}
        onClose={() => setSheetOpen(false)}
        onShowResults={showFilteredResults}
        open={sheetOpen}
        resultCount={filterPreview?.total ?? 0}
      />
    </View>
  );
}
