import { AppShowcase } from "./components/app-showcase";
import { FinalCta } from "./components/final-cta";
import { HeroSection } from "./components/hero-section";
import { HowItWorks } from "./components/how-it-works";
import { OccasionsSection } from "./components/occasions-section";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { StatementSection } from "./components/statement-section";
import { getMobileApplicationJsonLd, getSiteUrl } from "./lib/seo";

export function MarketingLandingPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = JSON.stringify(getMobileApplicationJsonLd(siteUrl)).replace(
    /</g,
    "\\u003c"
  );

  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      <div className="flex min-h-dvh flex-col bg-background">
        <SiteHeader />
        <main className="flex-1">
          <HeroSection />
          <StatementSection />
          <HowItWorks />
          <OccasionsSection />
          <AppShowcase />
          <FinalCta />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
