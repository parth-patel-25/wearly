import { Button } from "@wearly/ui/components/ui/button";
import { ArrowDown } from "lucide-react";
import { HeroMedia } from "./hero-media";
import { PlayStoreButton } from "./play-store-button";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="scroll-mt-24 bg-background"
      id="top"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-page-inline pt-10 pb-section lg:grid-cols-12 lg:gap-8 lg:pt-16">
        <div className="flex flex-col items-start gap-6 lg:col-span-6 lg:pr-8">
          <p className="text-accent-foreground text-label uppercase tracking-brand">
            Wear / Rent / Repeat
          </p>
          <h1
            className="max-w-xl text-balance text-display text-foreground"
            id="hero-heading"
          >
            Dressed for the occasion, without the wardrobe.
          </h1>
          <p className="max-w-lg text-body-lg text-muted-foreground">
            Rent occasion wear from people near you. Choose a two-day rental,
            arrange a public meetup, and hand it back when the night is over.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <PlayStoreButton className="w-full sm:w-auto" size="lg" />
            <Button
              asChild
              className="w-full sm:w-auto"
              size="lg"
              variant="outline"
            >
              <a href="#how-it-works">
                See how it works
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </div>
          <p className="border-border border-t pt-6 text-body-sm text-muted-foreground">
            Two-day rentals · In-person public meetups
          </p>
        </div>

        <div className="lg:col-span-6">
          <HeroMedia />
        </div>
      </div>
    </section>
  );
}
