import { resolve } from "node:path";

const APP_ROOT = resolve(import.meta.dirname, "..");
const LOCALE = "en-US";

/**
 * Google Play phone screenshots.
 *
 * goldie only drives emulators, so the raw screens come from a physical phone:
 * `goldie/capture-phone.sh` writes them where `goldie frame` expects them.
 */
const screen = (id: string, headline: string, subhead: string) => ({
  flow: `store-${id}`,
  headline: { [LOCALE]: headline },
  id,
  kind: "screenshot" as const,
  subhead: { [LOCALE]: subhead },
});

export default {
  android: {
    applicationId: "com.parthpatel25.wearly",
    appPath:
      "../apps/mobile/android/app/build/outputs/apk/release/app-release.apk",
  },
  appearance: "light",
  appPath: "",
  appRoot: APP_ROOT,
  bundleId: "com.parthpatel25.wearly",
  devices: ["pixel-10-pro"],
  locales: [LOCALE],
  scenes: [
    screen(
      "home",
      "Rent outfits near you",
      "Weddings, parties and everyday looks."
    ),
    screen(
      "product",
      "See it before you ask",
      "Photos, size, condition and price per day."
    ),
    screen(
      "discover",
      "Find your next look",
      "Search and filter by size, type and price."
    ),
    screen("dates", "Pick your dates", "Booked days are already greyed out."),
    screen(
      "review",
      "Know the full price",
      "See the total before you send a request."
    ),
  ],
  store: {
    category: "Shopping",
    description: {
      [LOCALE]: "Rent outfits from people nearby, or lend your own.",
    },
    developer: "Wearly",
    name: "Wearly",
    price: "Free",
    subtitle: { [LOCALE]: "Rent clothes and outfits" },
  },
  theme: {
    background:
      "linear-gradient(165deg, #FBE3EB 0%, #FFF4F7 60%, #FFFBFC 100%)",
    copyHeightRatio: 0.2,
    deviceWidthRatio: 0.84,
    fontFamily: "Satoshi",
    fontFiles: [
      {
        family: "Satoshi",
        files: {
          400: "../apps/mobile/assets/fonts/satoshi-Medium.ttf",
          700: "../apps/mobile/assets/fonts/satoshi-Bold.ttf",
        },
      },
    ],
    headlineColor: "#2A1B22",
    subheadColor: "#7A4A5C",
    template: ["classic", "hero", "classic", "hero", "classic"],
  },
};
