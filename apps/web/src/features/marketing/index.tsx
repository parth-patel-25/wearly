import { AppShowcase } from "./components/app-showcase";
import { FinalCta } from "./components/final-cta";
import { HeroSection } from "./components/hero-section";
import { HowItWorks } from "./components/how-it-works";
import { OccasionsSection } from "./components/occasions-section";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { SmoothAnchors } from "./components/smooth-anchors";
import { StatementSection } from "./components/statement-section";
import { StudiosSection } from "./components/studios-section";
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
      <SmoothAnchors />
      <div className="flex min-h-dvh flex-col bg-background">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <main className="flex-1" id="main-content">
          <HeroSection />
          <StatementSection />
          <HowItWorks />
          <OccasionsSection />
          <AppShowcase />
          <StudiosSection />
          <FinalCta />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
