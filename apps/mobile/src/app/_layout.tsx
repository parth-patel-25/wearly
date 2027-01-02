import { NotificationProvider } from "@core/providers/notification-provider";
import { QueryProvider } from "@core/providers/query-provider";
import { SessionProvider } from "@core/providers/session-provider";
import { useThemeOverride } from "@core/theme/use-theme-override";
import { FavouritesProvider } from "@features/favourites/providers/favourites-provider";
import { ListingDraftProvider } from "@features/listing/providers/listing-draft-provider";
// Registers the foreground presentation handler before any screen mounts.
import "@features/notifications/lib/notification-handler";
import { RentalDraftProvider } from "@features/rental/providers/rental-draft-provider";
import { HeroLayer } from "@wearly/ui-native/hero-layer";
import { HeroProvider } from "@wearly/ui-native/hero-provider";

import { AppProviders } from "@wearly/ui-native/providers";
import { ToastProvider } from "@wearly/ui-native/toast";
import { Stack, usePathname } from "expo-router";
import { hideAsync, preventAutoHideAsync } from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { PostHogProvider } from "posthog-react-native";
import { useEffect, useRef, type ReactNode } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useCSSVariable, useUniwind } from "uniwind";

import { useSatoshi } from "../lib/fonts";
import { posthog } from "../lib/posthog";
import "../global.css";

// Hold the native splash until Satoshi is ready, otherwise the first frame
// renders in the system font and then reflows once the family swaps in. The
// rejection is swallowed deliberately: a failed hold is cosmetic, and an
// unhandled rejection here would crash the app on launch.
preventAutoHideAsync().catch(() => {
  /* splash already hidden */
});

// Wraps the app in PostHog (when configured) and records a screen view per route
// change. Paths only, never route params, which can carry identifiers.
function PostHogRoot({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPathname = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      posthog?.screen(pathname, {
        previous_screen: previousPathname.current ?? null,
      });
      previousPathname.current = pathname;
    }
  }, [pathname]);

  if (!posthog) {
    return <>{children}</>;
  }

  return (
    <PostHogProvider
      client={posthog}
      autocapture={{ captureScreens: false, captureTouches: true }}
    >
      {children}
    </PostHogProvider>
  );
}

export default function RootLayout() {
  return (
    <PostHogRoot>
      <RootNavigator />
    </PostHogRoot>
  );
}

function RootNavigator() {
  const [fontsLoaded, fontError] = useSatoshi();
  const ready = Boolean(fontsLoaded || fontError);
  // A JS style object cannot hold a CSS custom property, so the navigator's
  // background has to be resolved through Uniwind rather than written as one.
  const background = String(useCSSVariable("--wearly-background") ?? "");
  // Not `style="auto"`: auto follows the *device*, which is exactly the mismatch
  // the theme toggle exists to create. Reading Uniwind's resolved theme keeps the
  // status bar legible against a forced palette instead of the OS one.
  const { theme } = useUniwind();

  useEffect(() => {
    // Hide on error too. A missing font is a visual regression, not a reason to
    // leave the user staring at a splash screen forever.
    if (ready) {
      hideAsync().catch(() => {
        /* already hidden */
      });
    }
  }, [ready]);

  // Applied before anything paints, so a forced theme never flashes.
  useThemeOverride();

  if (!ready) {
    return null;
  }

  return (
    // Outermost: the query client owns the focus events, so every provider and
    // screen below it is covered by refetch-on-focus.
    <KeyboardProvider>
      <QueryProvider>
        <AppProviders>
          <SessionProvider>
            <NotificationProvider>
              <RentalDraftProvider>
                <ListingDraftProvider>
                  <ToastProvider>
                    <FavouritesProvider>
                      <HeroProvider>
                        <StatusBar
                          style={theme === "dark" ? "light" : "dark"}
                        />
                        <Stack
                          screenOptions={{
                            // The hero expansion is the transition. A slide underneath it
                            // would fight it, so screen changes are a quiet fade. The
                            // tab shell is the exception: it is a destination, not an
                            // overlay, so it arrives with the standard native slide.
                            animation: "fade",
                            contentStyle: { backgroundColor: background },
                          }}
                        >
                          <Stack.Screen
                            name="splash"
                            options={{ animation: "none", headerShown: false }}
                          />
                          <Stack.Screen
                            name="welcome"
                            options={{
                              animation: "slide_from_right",
                              // iOS 26 swipes back from anywhere on screen,
                              // which steals the swipe-to-continue drag.
                              gestureEnabled: false,
                              headerShown: false,
                            }}
                          />
                          <Stack.Screen
                            name="index"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="(tabs)"
                            options={{
                              // Splash → Home: `ios_from_right` pushes Home in
                              // from the right while the splash slides out to
                              // the left, on the native driver (on iOS this is
                              // the system push). `push` makes a replace use the
                              // push direction instead of the default pop.
                              animation: "ios_from_right",
                              animationTypeForReplace: "push",
                              headerShown: false,
                            }}
                          />
                          <Stack.Screen
                            name="list/photos"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/details"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/price"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/availability"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/review"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/published"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="list/new"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="product/[id]"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="rent/dates"
                            options={{
                              headerShown: false,
                              presentation: "modal",
                            }}
                          />
                          <Stack.Screen
                            name="rent/checkout"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="rent/confirmed"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="rental/[id]"
                            options={{ headerShown: false }}
                          />
                          {/* Rentals is a secondary destination, not a tab: a root
                            stack route draws its own back row and never borrows a
                            tab's highlight. Activity is the bell's destination. */}
                          <Stack.Screen
                            name="rentals"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="activity"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="notifications"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="settings/notifications"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="sign-in"
                            options={{ headerShown: false }}
                          />
                          <Stack.Screen
                            name="auth"
                            // Same conflict with swipe-to-confirm. The screen
                            // has its own back button.
                            options={{
                              gestureEnabled: false,
                              headerShown: false,
                            }}
                          />
                          <Stack.Screen
                            name="verify-email"
                            options={{ headerShown: false }}
                          />
                        </Stack>
                        {/* Above every screen, so the expansion is not clipped by a route. */}
                        <HeroLayer />
                      </HeroProvider>
                    </FavouritesProvider>
                  </ToastProvider>
                </ListingDraftProvider>
              </RentalDraftProvider>
            </NotificationProvider>
          </SessionProvider>
        </AppProviders>
      </QueryProvider>
    </KeyboardProvider>
  );
}
