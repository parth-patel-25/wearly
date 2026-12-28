import Image from "next/image";
import { Reveal } from "./reveal";

export function StatementSection() {
  return (
    <section
      aria-labelledby="statement-heading"
      className="scroll-mt-24 bg-muted"
      id="why-wearly"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-page-inline py-section lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-5">
          <div className="group overflow-hidden rounded-card bg-card shadow-soft">
            <Image
              alt="A model wearing a maroon floral gown"
              className="aspect-4/5 w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
              height={1249}
              sizes="(min-width: 1024px) 40vw, 100vw"
              src="/marketing/statement-gown.webp"
              width={900}
            />
          </div>
        </Reveal>

        <Reveal
          className="flex flex-col items-start gap-6 lg:col-span-7"
          delay={0.08}
        >
          <p className="text-accent-foreground text-label uppercase tracking-brand">
            The Wearly idea
          </p>
          <h2
            className="max-w-xl text-balance text-foreground text-heading-xl"
            id="statement-heading"
          >
            More occasions. Less wardrobe clutter.
          </h2>
          <p className="max-w-xl text-body-lg text-secondary-foreground">
            A new outfit for every invitation adds up — in money, in closet
            space, and in pieces worn once. Wearly lets you rent the piece for
            the day and hand it back when the night is over.
          </p>
          <dl className="grid w-full gap-6 border-border border-t pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-accent-foreground text-label uppercase tracking-brand">
                For the occasion
              </dt>
              <dd className="mt-2 text-body-md text-secondary-foreground">
                A look for the night without a permanent place in your closet.
              </dd>
            </div>
            <div>
              <dt className="text-accent-foreground text-label uppercase tracking-brand">
                For the wardrobe
              </dt>
              <dd className="mt-2 text-body-md text-secondary-foreground">
                Fewer one-time buys, more room for the pieces you reach for
                every week.
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
