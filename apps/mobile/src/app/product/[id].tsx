import {
  type SessionState,
  useSession,
} from "@core/providers/session-provider";
import { datesFor, ROUTES } from "@core/routing/routes";
import { useFavourites } from "@features/favourites/hooks/use-favourites";
import { FullScreenImageViewer } from "@features/product/components/image-viewer";
import { ProductSkeleton } from "@features/product/components/product-skeleton";
import { ReportListing } from "@features/product/components/report-listing";
import { useHeroParallax } from "@features/product/hooks/use-hero-parallax";
import {
  type ProfileProgress,
  profileProgress,
} from "@features/profile/profile-progress";
import type { Piece } from "@shared/data/catalogue";
import {
  CONDITION_LABEL,
  conditionLabel,
  formatRupees,
  sizeOf,
} from "@shared/data/catalogue";
import { distanceLabelOf, listingToPiece } from "@shared/data/listing-to-piece";
import { formatDate } from "@shared/lib/format-date";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { API_ROUTES } from "@wearly/shared/api/routes";
import type { Listing } from "@wearly/shared/api/types";
import { Avatar } from "@wearly/ui-native/avatar";
import { Badge } from "@wearly/ui-native/badge";
import { Button, IconButton } from "@wearly/ui-native/button";
import { Card, Panel } from "@wearly/ui-native/card";
import { ProgressBar } from "@wearly/ui-native/display";
import type { IconName } from "@wearly/ui-native/icon";
import { Icon } from "@wearly/ui-native/icon";
import { Media } from "@wearly/ui-native/media";
import { KeyValueRow } from "@wearly/ui-native/status";
import { Text } from "@wearly/ui-native/text";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

/**
 * Product detail.
 *
 * The most important screen, and the one that most needs progressive disclosure.
 * The top is image and price. Everything a renter needs in order to decide — fit,
 * condition, dates, owner, policies — is a labelled section below, and none of
 * it competes with the imagery.
 *
 * `Rent this` is sticky. The alternative is a user who has scrolled past the
 * price and has to scroll back to find out what it costs.
 *
 * There is no Reviews content. The product spec forbids inventing social proof,
 * and three fabricated five-star entries under a "Reviews" heading would be
 * exactly that, so the section exists and is honestly empty.
 */

export default function ProductScreen() {
  const { band, id } = useLocalSearchParams<{ band?: string; id: string }>();
  const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";
  const queryClient = useQueryClient();
  // Home and Discover already hold the full public listing that opened this
  // screen. Seeding the detail query from that cache means the hero, price and
  // owner are on screen immediately; the request only reconciles them.
  const cachedListing = queryClient
    .getQueryData<Listing[]>(["public-listings"])
    ?.find((item) => item.id === id);
  const { data: listing, isError } = useQuery({
    enabled: typeof id === "string",
    initialData: cachedListing,
    queryFn: async () => {
      const response = await fetch(
        `${apiBase}${API_ROUTES.LISTINGS.BY_ID(id as string)}`
      );
      if (!response.ok) {
        throw new Error("Not found");
      }
      return (await response.json()) as Listing;
    },
    queryKey: ["listing", id],
    staleTime: 60_000,
  });
  // The band is the one thing the detail endpoint cannot know: it is relative to
  // wherever this renter searched from, so Discover hands it over.
  const piece = listing
    ? listingToPiece(listing, {
        band: typeof band === "string" ? band : null,
      })
    : undefined;

  if (typeof id !== "string") {
    return <MissingProduct />;
  }

  if (!(listing || isError)) {
    return <ProductSkeleton />;
  }

  if (!piece) {
    return <MissingProduct />;
  }

  return <ProductDetail piece={piece} />;
}

interface ProductDetailProps {
  piece: Piece;
}

/**
 * The "About Wearly" caption under the completion bar.
 *
 * The bar used to be a hardcoded 10% with guest copy, which told a signed-in
 * person they had barely started while telling a guest about progress they
 * cannot see. The number now comes from the same `profileProgress` the Profile
 * screen uses, and the sentence follows the session: an account hears its next
 * real step, a guest hears the truth that browsing needs no account, and a
 * session that has not answered yet is not called a guest.
 */
function profileHintFor(
  state: SessionState,
  progress: ProfileProgress
): string {
  if (state.sessionStatus === "pending") {
    return "One moment — we are checking your Wearly profile.";
  }
  if (!state.isAuthenticated) {
    return "Browsing never needs an account. You will only be asked when you rent, save or list.";
  }
  if (progress.nextStep) {
    return `Next: ${progress.nextStep.label.toLowerCase()}. It takes a minute, and nothing else waits on it.`;
  }
  return "Your profile is complete. Everything else is optional.";
}

function ProductDetail({ piece }: ProductDetailProps) {
  const router = useRouter();
  const { state } = useSession();
  const progress = profileProgress(state);
  const { isSaved, toggle } = useFavourites();
  const size = sizeOf(piece);
  const parallax = useHeroParallax();
  const { scrollY } = parallax;
  const buttonAnimStyle = useAnimatedStyle(() => {
    const y = scrollY.value;
    const translateY = y <= 0 ? 0 : -y * 0.5;
    const opacity = y <= 0 ? 1 : Math.max(0, 1 - y / 100);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });
  const { width } = useWindowDimensions();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [heroFrame, setHeroFrame] = useState({
    height: 0,
    width: 0,
    x: 0,
    y: 0,
  });

  return (
    // The status strip is its own `bg-card` backdrop (inset height only),
    // fading in with the rest of the chrome: the parallax photo drifts up
    // underneath it instead of showing through the status bar. The header
    // row's own `pt-4` is the gap below the inset, which keeps the back
    // button clear of the notch on a device that has one.
    <View className="flex-1 bg-background">
      <Animated.View
        className="z-10 bg-card pt-safe"
        style={parallax.chromeStyle}
      />
      {/* Fixed header column (`z-10`): a flex sibling above the scroller, so
          it stays put while photo and sheet move underneath it. The solid
          background is a fading layer (`h-20`, exactly the row's
          buttons + `pt-4` + `pb-4`) with the content row pulled over it
          (`-mt-20`), plus a 1px hairline — all three chrome pieces share one
          animated opacity, so nothing pops. Symmetric `pt-4`/`pb-4` keeps the
          hairline clear of the icons. The title is always mounted and fades
          in once the in-content title has scrolled past it. The photo is
          pulled up by the header's exact height (`-mt-20`) without any
          absolute positioning. */}
      <View
        className="z-10"
        onLayout={parallax.onCrossingLayout}
        ref={parallax.headerRef}
      >
        <Animated.View className="h-20 bg-card" style={parallax.chromeStyle} />
        <View className="-mt-20 flex-row items-center justify-between px-gutter pt-4 pb-4">
          <IconButton
            accessibilityLabel="Go back"
            icon="arrow-left"
            onPress={() => router.back()}
            variant="outline"
          />
          <Animated.View
            aria-hidden={!parallax.titleHidden}
            className="flex-1 items-center justify-center"
            style={parallax.titleFadeStyle}
          >
            <Text
              className="w-full text-center"
              numberOfLines={1}
              variant="headingSm"
            >
              {piece.name}
            </Text>
          </Animated.View>
          <IconButton
            accessibilityLabel={
              isSaved(piece.id) ? "Remove from saved" : "Save this piece"
            }
            icon={isSaved(piece.id) ? "heart-filled" : "heart"}
            onPress={() => toggle(piece.id)}
            tone="primary"
            variant="soft"
          />
        </View>
        <Animated.View
          className="h-px w-full bg-border"
          style={parallax.chromeStyle}
        />
      </View>

      {/* Parallax hero: fixed outside the scroller and drifting up slower than
          the sheet (see `useHeroParallax`) instead of scrolling with it. */}
      <Animated.View
        className="-mt-20"
        onLayout={(e) => {
          parallax.onPhotoLayout(e);
          setHeroFrame(e.nativeEvent.layout);
        }}
        style={parallax.photoStyle}
      >
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
        >
          {piece.images
            .filter((img) => !!img)
            .map((img, i) => (
              <View key={img} style={{ width }}>
                <Media
                  aspect="3/4"
                  contentFit="contain"
                  src={img}
                  tone={piece.gallery[i] ?? "secondary"}
                />
              </View>
            ))}
        </ScrollView>
      </Animated.View>

      <Animated.ScrollView
        className="flex flex-1 flex-col bg-transparent"
        // Transparent: the photo shows through the spacer until the sheet
        // slides up to cover it. Bottom breathing room lives inside the
        // sheet (`pb-8`) so it meets the footer bar with only the bar's
        // hairline between them.
        contentContainerClassName="flex flex-col bg-transparent"
        onScroll={parallax.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={{ marginTop: parallax.scrollerMarginTop }}
      >
        <View
          className="w-full bg-transparent"
          style={{ height: parallax.spacerHeight }}
        />

        {/* The content sheet rests over the photo's bottom edge (`SHEET_PEEK`
            in `useHeroParallax`) so the rounded top corners read clearly
            against the photograph. Pure
            `bg-card` white, same as the Home sheet, at one radius step larger
            (`rounded-t-6xl`), plus `shadow-lift` — one step above the sheet
            elevation — so the white lifts off light imagery instead of
            blending into it. Rose-tinted, never grey. */}
        <View className="flex flex-col gap-10 rounded-t-6xl bg-card pt-8 pb-8 shadow-lift">
          <View className="gap-2 px-gutter">
            {/* Measured (see `useHeroParallax`): when this title scrolls fully
                past the header, the header takes over showing the piece name. */}
            <View onLayout={parallax.onCrossingLayout} ref={parallax.titleRef}>
              <Text variant="headingXl">{piece.name}</Text>
            </View>
            <Text variant="price">{`${formatRupees(piece.dailyRate)} / day`}</Text>
            <Text tone="muted-foreground" variant="bodySm">
              {[
                piece.areaLabel.length > 0 ? `In ${piece.areaLabel}` : null,
                distanceLabelOf(piece),
                "Meet in person",
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-2 px-gutter">
            {piece.condition ? (
              <Badge variant="primary">
                {CONDITION_LABEL[piece.condition]}
              </Badge>
            ) : null}
            <Badge>{`Size ${size}`}</Badge>
            <Badge variant="success">Available now</Badge>
          </View>

          <Section title="About this piece">
            <Text tone="muted-foreground" variant="bodyMd">
              {piece.description}
            </Text>
          </Section>

          <Section subtitle="Known before you book" title="Fit and condition">
            <KeyValueRow label="Size" value={size} />
            <KeyValueRow
              label="Condition"
              value={conditionLabel(piece.condition)}
            />
          </Section>

          <Section subtitle="You pick the dates next" title="Availability">
            <KeyValueRow
              label="Earliest start"
              value={formatDate(piece.availableFrom)}
            />
            <KeyValueRow
              label="Already committed"
              value={`${piece.unavailable.length} days this month`}
            />
            <View className="flex-row flex-wrap gap-2 pt-3">
              {piece.unavailable.map((day) => (
                <Badge key={day} variant="warning">
                  {formatDate(day)}
                </Badge>
              ))}
            </View>
          </Section>

          <Section title="Who you are renting from">
            <Card className="flex-row items-center gap-4 p-5">
              <Avatar
                name={piece.lender.name}
                size="lg"
                src={piece.lender.image ?? undefined}
              />
              <View className="flex-1 gap-1">
                <Text variant="bodyMd">{piece.lender.name}</Text>
                <View className="flex-row items-center gap-1">
                  <Icon name="map-pin" size="xs" tone="muted-foreground" />
                  <Text tone="muted-foreground" variant="caption">
                    {piece.lender.neighbourhood}
                  </Text>
                </View>
              </View>
              {piece.lender.verified ? (
                <Badge variant="success">ID verified</Badge>
              ) : (
                <Badge>Not verified</Badge>
              )}
            </Card>
          </Section>

          <Section title="Good to know">
            <Policy
              icon="map-pin"
              text="You meet the lender in person at a public place. Exact addresses are never shared."
            />
            <Policy
              icon="lock"
              text="Wearly does not take payments in the app yet, so no money is taken or reserved here."
            />
            <Policy
              icon="sparkles"
              text="Cleaning is included in the price above. Dry clean only."
            />
          </Section>

          <Section title="Reviews">
            {/* `pb-3` instead of the symmetric `p-5` bottom: the card's own
                padding stacks with the sheet's `gap-10`, which otherwise leaves
                ~60px below this card versus ~48px at every other junction. */}
            <View className="flex-row items-center gap-4 rounded-card bg-muted p-5 pb-3">
              <View className="size-11 items-center justify-center rounded-pill bg-card">
                <Icon name="sparkles" size="sm" tone="muted-foreground" />
              </View>
              <View className="flex-1 gap-1">
                <Text variant="bodySm">Not reviewed yet</Text>
                <Text tone="muted-foreground" variant="caption">
                  Reviews will appear here once people have rented this piece.
                </Text>
              </View>
            </View>
          </Section>

          <ReportListing listingId={piece.id} title={piece.name} />

          <Section title="About Wearly">
            <View className="gap-3">
              {state.isAuthenticated ? (
                <ProgressBar
                  label="Your Wearly profile"
                  value={progress.percent}
                />
              ) : null}
              <Text tone="muted-foreground" variant="caption">
                {profileHintFor(state, progress)}
              </Text>
            </View>
          </Section>
        </View>
      </Animated.ScrollView>

      {heroFrame.height > 0 && (
        <Animated.View
          style={[
            buttonAnimStyle,
            {
              elevation: 50,
              position: "absolute",
              right: 12,
              top: heroFrame.y + heroFrame.height - 120,
              zIndex: 50,
            },
          ]}
        >
          <IconButton
            accessibilityLabel="View full screen"
            icon="zoom"
            onPress={() => setViewerOpen(true)}
            variant="soft"
          />
        </Animated.View>
      )}

      <FullScreenImageViewer
        images={piece.images.filter((img) => !!img) as string[]}
        onClose={() => setViewerOpen(false)}
        visible={viewerOpen}
      />

      <StickyCta
        dailyRate={piece.dailyRate}
        pieceId={piece.id}
        status={piece.status}
      />
    </View>
  );
}

interface SectionProps {
  children: React.ReactNode;
  subtitle?: string;
  title: string;
}

function Section({ children, subtitle, title }: SectionProps) {
  return (
    <View className="px-gutter">
      <Panel subtitle={subtitle} title={title}>
        {children}
      </Panel>
    </View>
  );
}

interface PolicyProps {
  icon: Extract<IconName, "lock" | "map-pin" | "sparkles">;
  text: string;
}

function Policy({ icon, text }: PolicyProps) {
  return (
    <View className="flex-row items-start gap-3 py-2">
      <View className="size-9 items-center justify-center rounded-pill bg-accent">
        <Icon name={icon} size="sm" tone="accent-foreground" />
      </View>
      <Text className="flex-1" tone="muted-foreground" variant="bodySm">
        {text}
      </Text>
    </View>
  );
}

interface StickyCtaProps {
  dailyRate: number;
  pieceId: string;
  /** Hidden when the listing is not published — you cannot rent a draft. */
  status: Piece["status"];
}

function StickyCta({ dailyRate, pieceId, status }: StickyCtaProps) {
  const router = useRouter();

  if (status !== "published") {
    return null;
  }

  return (
    <View className="border-border border-t bg-card px-gutter pt-4 pb-10">
      <Button onPress={() => router.push(datesFor(pieceId))} size="lg">
        {"Rent this  "}
        <Text tone="primary-foreground" variant="caption">
          {`${formatRupees(dailyRate)} / day`}
        </Text>
      </Button>
    </View>
  );
}

function MissingProduct() {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-6 bg-background px-gutter">
      <Text className="text-center" variant="headingMd">
        We could not find that piece
      </Text>
      <Button onPress={() => router.replace(ROUTES.discover)}>
        Back to Discover
      </Button>
    </View>
  );
}
