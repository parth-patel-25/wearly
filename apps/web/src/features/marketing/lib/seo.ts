import { PLAY_STORE_URL, SITE_DESCRIPTION } from "./content";

const FALLBACK_SITE_URL = "http://localhost:3000";
const TRAILING_SLASH = /\/$/;

/** Canonical origin for metadata, read from env with a dev fallback. */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return FALLBACK_SITE_URL;
  }

  try {
    return new URL(raw).toString().replace(TRAILING_SLASH, "");
  } catch {
    return FALLBACK_SITE_URL;
  }
}

/** Honest schema.org data — only shipped facts and the Play listing. */
export function getMobileApplicationJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    applicationCategory: "LifestyleApplication",
    description: SITE_DESCRIPTION,
    image: `${siteUrl}/marketing/og-wearly.jpg`,
    installUrl: PLAY_STORE_URL,
    name: "Wearly",
    operatingSystem: "Android",
    publisher: { "@type": "Organization", name: "Timetrix" },
    url: PLAY_STORE_URL,
  };
}
