import { cn } from "cn";
import Image from "next/image";
import { OCCASIONS, SECTION_STOPS } from "../lib/content";
import { Reveal } from "./reveal";

export function OccasionsSection() {
  return (
    <section
      aria-labelledby="occasions-heading"
      className="scroll-mt-24 bg-background"
      id="occasions"
    >
      <div className="mx-auto w-full max-w-7xl px-page-inline py-section">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="font-mono text-caption text-muted-foreground uppercase tracking-wide">
              {SECTION_STOPS.invitations}
            </p>
            <h2
              className="text-balance text-editorial-md text-foreground"
              id="occasions-heading"
            >
              A look for every invitation.
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.08}>
            <p className="text-body-lg text-muted-foreground">
              From the big day to the night that deserves one. Find the piece
              that fits the moment, then give it back.
            </p>
          </Reveal>
        </div>

        <ol className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-16">
          {OCCASIONS.map((occasion) => (
            <li className={cn(occasion.cellClass)} key={occasion.title}>
              <Reveal>
                <figure>
                  <div className="overflow-hidden rounded-card bg-muted">
                    <Image
                      alt={occasion.alt}
                      className="h-auto w-full object-cover"
                      height={occasion.height}
                      loading="lazy"
                      sizes="(min-width: 768px) 46vw, 92vw"
                      src={occasion.image}
                      width={occasion.width}
                    />
                  </div>
                  <figcaption className="mt-4 flex items-start gap-4">
                    <span className="mt-2 font-mono text-caption text-muted-foreground">
                      {occasion.number}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-display-sm text-foreground">
                        {occasion.title}
                      </h3>
                      <p className="max-w-md text-body-md text-muted-foreground">
                        {occasion.line}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
