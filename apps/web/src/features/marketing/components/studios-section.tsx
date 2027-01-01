import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { SECTION_STOPS, STUDIOS } from "../lib/content";
import { Reveal } from "./reveal";

const STUDIO_LINK_CLASS =
  "group inline-flex min-h-11 w-fit items-center rounded-xs text-body-sm text-foreground transition-colors duration-300 ease-out hover:text-primary";

/** Combined layout: one editorial section with two studio cards side by side. */
export function StudiosSection() {
  return (
    <section
      aria-labelledby="studios-heading"
      className="scroll-mt-24 bg-secondary"
      id="studios"
    >
      <div className="mx-auto w-full max-w-7xl px-page-inline py-section">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="font-mono text-caption text-secondary-foreground uppercase tracking-wide">
              {SECTION_STOPS.studios}
            </p>
            <h2
              className="text-balance text-editorial-md text-foreground"
              id="studios-heading"
            >
              Built by people who make software.
            </h2>
          </Reveal>
          <Reveal
            className="lg:col-span-4 lg:col-start-9 lg:self-end"
            delay={0.08}
          >
            <p className="text-body-lg text-secondary-foreground">
              Wearly is made by Timetrix. Have a product in mind? Our partner
              studio CiertoLab designs, builds and runs web, mobile, SaaS and AI
              software.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-10 md:grid-cols-2 lg:mt-16 lg:gap-12">
          {STUDIOS.map((studio, index) => (
            <li key={studio.href}>
              <Reveal className="h-full" delay={index * 0.08}>
                <article className="flex h-full flex-col gap-5">
                  <a
                    className="group block overflow-hidden rounded-card border border-border bg-card shadow-soft"
                    href={studio.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {/* Static pre-compressed WebP: skip the optimiser so the
                        card loads straight from the CDN, start early at low
                        priority so it never competes with the hero, and show
                        a blur immediately. */}
                    <Image
                      alt={studio.alt}
                      blurDataURL={studio.blurDataURL}
                      className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                      fetchPriority="low"
                      height={900}
                      loading="eager"
                      placeholder="blur"
                      src={studio.image}
                      unoptimized
                      width={1440}
                    />
                  </a>
                  <div className="flex flex-col gap-2">
                    <p className="font-mono text-caption text-muted-foreground uppercase tracking-wide">
                      {studio.role}
                    </p>
                    <h3 className="text-display-sm text-foreground">
                      {studio.label}
                    </h3>
                    <p className="text-body-lg text-foreground">
                      {studio.tagline}
                    </p>
                    <p className="max-w-lg text-body-md text-secondary-foreground">
                      {studio.description}
                    </p>
                  </div>
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 border-border border-t pt-4 font-mono text-caption text-muted-foreground uppercase tracking-wide">
                    {studio.services.map((service) => (
                      <li className="flex items-center gap-2" key={service}>
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-pill bg-primary"
                        />
                        {service}
                      </li>
                    ))}
                  </ul>
                  <a
                    className={STUDIO_LINK_CLASS}
                    href={studio.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Visit {studio.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-2 size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                    />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
