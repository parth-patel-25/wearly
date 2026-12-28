import Image from "next/image";
import { APP_HIGHLIGHTS } from "../lib/content";
import { PlayStoreButton } from "./play-store-button";
import { Reveal } from "./reveal";

export function AppShowcase() {
  return (
    <section
      aria-labelledby="app-heading"
      className="scroll-mt-24 bg-background"
      id="app"
    >
      <div className="mx-auto w-full max-w-6xl px-page-inline pb-section">
        <div className="rounded-5xl bg-secondary px-6 py-12 sm:px-10 lg:px-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-5">
              <figure className="flex flex-col gap-2 rounded-card border border-border bg-card p-3 shadow-soft">
                <div className="overflow-hidden rounded-media bg-accent">
                  <Image
                    alt="Onboarding illustration from the Wearly app showing a woman in a fashion outfit"
                    className="h-auto w-full object-cover"
                    height={1080}
                    loading="lazy"
                    sizes="(min-width: 1024px) 36vw, 100vw"
                    src="/marketing/onboarding-hero.webp"
                    width={900}
                  />
                </div>
                <figcaption className="flex flex-col gap-1 px-2 py-4">
                  <p className="text-accent-foreground text-label uppercase tracking-brand">
                    From the Wearly app
                  </p>
                  <p className="text-foreground text-heading-sm">
                    Get Ready For Fashion With Your Own Style
                  </p>
                  <p className="text-body-sm text-secondary-foreground">
                    WEAR / RENT / REPEAT
                  </p>
                </figcaption>
              </figure>
            </Reveal>

            <Reveal
              className="flex flex-col items-start gap-6 lg:col-span-7"
              delay={0.08}
            >
              <p className="text-accent-foreground text-label uppercase tracking-brand">
                The app
              </p>
              <h2
                className="max-w-lg text-balance text-foreground text-heading-xl"
                id="app-heading"
              >
                The whole rental, in your pocket.
              </h2>
              <p className="max-w-xl text-body-lg text-secondary-foreground">
                Browse from your phone, choose the piece, and arrange an
                in-person public meetup. Wearly keeps the rental simple so the
                outfit is the only thing left to think about.
              </p>

              <ul className="flex w-full flex-col">
                {APP_HIGHLIGHTS.map((highlight) => (
                  <li
                    className="flex flex-col gap-1 border-border border-t py-4 last:pb-0"
                    key={highlight.title}
                  >
                    <h3 className="text-foreground text-heading-sm">
                      {highlight.title}
                    </h3>
                    <p className="text-body-md text-secondary-foreground">
                      {highlight.description}
                    </p>
                  </li>
                ))}
              </ul>

              <PlayStoreButton className="w-full sm:w-auto" size="lg" />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
