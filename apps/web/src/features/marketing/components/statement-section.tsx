import Image from "next/image";
import { SECTION_STOPS, STATEMENT_POINTS } from "../lib/content";
import { Reveal } from "./reveal";

export function StatementSection() {
  return (
    <section
      aria-labelledby="statement-heading"
      className="scroll-mt-24 bg-muted"
      id="idea"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-page-inline py-section lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-6">
          <figure className="overflow-hidden rounded-card bg-card">
            <Image
              alt="A model wearing a maroon floral tulle gown"
              className="h-auto w-full object-cover"
              height={1249}
              loading="lazy"
              sizes="(min-width: 1024px) 46vw, 92vw"
              src="/marketing/statement-gown.webp"
              width={900}
            />
          </figure>
        </Reveal>

        <div className="flex flex-col items-start lg:col-span-5 lg:col-start-8 lg:pt-6">
          <Reveal className="flex flex-col items-start gap-5">
            <p className="font-mono text-caption text-secondary-foreground uppercase tracking-wide">
              {SECTION_STOPS.idea}
            </p>
            <h2
              className="text-balance text-editorial-md text-foreground"
              id="statement-heading"
            >
              One night deserves one dress. Not one more.
            </h2>
            <p className="max-w-xl text-body-lg text-secondary-foreground">
              A new outfit for every invitation adds up in money, in closet
              space, and in pieces worn once. Wearly rents the piece for two
              days, then it goes back to its owner.
            </p>
          </Reveal>

          <Reveal className="mt-8 w-full" delay={0.08}>
            <dl className="grid gap-6 border-border border-t pt-6 sm:grid-cols-2">
              {STATEMENT_POINTS.map((point) => (
                <div key={point.term}>
                  <dt className="font-mono text-accent-foreground text-caption uppercase tracking-wide">
                    {point.term}
                  </dt>
                  <dd className="mt-2 text-body-md text-secondary-foreground">
                    {point.description}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
