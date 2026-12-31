import Image from "next/image";
import { APP_HIGHLIGHTS, SECTION_STOPS } from "../lib/content";
import { PlayStoreButton } from "./play-store-button";
import { Reveal } from "./reveal";

export function AppShowcase() {
  return (
    <section
      aria-labelledby="app-heading"
      className="scroll-mt-24 bg-secondary"
      id="app"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-page-inline py-section lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-5">
          <figure className="flex flex-col gap-4 rounded-card border border-border bg-card p-4 shadow-soft sm:p-5">
            <div className="overflow-hidden rounded-media bg-accent">
              <Image
                alt="Onboarding illustration from the Wearly app showing a woman in a straw hat, sunglasses and red dress carrying shopping bags"
                className="h-auto w-full"
                height={1080}
                loading="lazy"
                sizes="(min-width: 1024px) 38vw, 92vw"
                src="/marketing/onboarding-hero.webp"
                width={900}
              />
            </div>
            <figcaption className="flex flex-col gap-2 px-1 pb-1">
              <span className="font-mono text-caption text-muted-foreground uppercase tracking-wide">
                From the Wearly app
              </span>
              <span className="text-foreground text-heading-md">
                Get Ready For Fashion With Your Own Style
              </span>
              <span className="font-mono text-accent-foreground text-caption uppercase tracking-wide">
                Wear / Rent / Repeat
              </span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="flex flex-col items-start lg:col-span-6 lg:col-start-7">
          <Reveal className="flex flex-col items-start gap-5">
            <p className="font-mono text-caption text-secondary-foreground uppercase tracking-wide">
              {SECTION_STOPS.app}
            </p>
            <h2
              className="text-balance text-editorial-md text-foreground"
              id="app-heading"
            >
              The whole rental, in your pocket.
            </h2>
            <p className="text-body-lg text-secondary-foreground">
              Browse on your phone, choose the piece, and set the meetup. The
              outfit is the only thing left to think about.
            </p>
          </Reveal>

          <ul className="mt-8 w-full border-border border-t">
            {APP_HIGHLIGHTS.map((item, index) => (
              <li className="border-border border-b" key={item.title}>
                <Reveal
                  className="flex gap-4 py-5 sm:gap-6"
                  delay={index * 0.06}
                >
                  <span className="w-6 shrink-0 pt-1 font-mono text-caption text-secondary-foreground">
                    {`0${index + 1}`}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-foreground text-heading-sm">
                      {item.title}
                    </h3>
                    <p className="text-body-md text-secondary-foreground">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal className="mt-8" delay={0.1}>
            <PlayStoreButton />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
