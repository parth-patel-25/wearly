import type { Metadata } from "next";
import { MarketingLandingPage } from "@/features/marketing";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/features/marketing/lib/content";
import { getSiteUrl } from "@/features/marketing/lib/seo";

// The marketing landing page has no request-time data: pre-render it once at
// build time and serve the same HTML from the CDN for every visit.
export const dynamic = "force-static";
export const revalidate = false;

const SOCIAL_IMAGE = "/marketing/og-wearly.jpg";
const SOCIAL_IMAGE_ALT =
  "Wearly: occasion wear for the night, handed back after.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(getSiteUrl()),
  openGraph: {
    description: SITE_DESCRIPTION,
    images: [
      {
        alt: SOCIAL_IMAGE_ALT,
        height: 630,
        url: SOCIAL_IMAGE,
        width: 1200,
      },
    ],
    locale: "en_US",
    siteName: "Wearly",
    title: SITE_TITLE,
    type: "website",
    url: "/",
  },
  title: { absolute: SITE_TITLE },
  twitter: {
    card: "summary_large_image",
    description: SITE_DESCRIPTION,
    images: [{ alt: SOCIAL_IMAGE_ALT, url: SOCIAL_IMAGE }],
    title: SITE_TITLE,
  },
};

export default function Home() {
  return <MarketingLandingPage />;
}
