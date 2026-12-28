import { cn } from "cn";
import Image from "next/image";
import { OCCASIONS } from "../lib/content";
import { Reveal } from "./reveal";

export function OccasionsSection() {
  return (
    <section
      aria-labelledby="occasions-heading"
      className="scroll-mt-24 bg-background"
      id="occasions"
    >
      <div className="mx-auto w-full max-w-6xl px-page-inline py-section">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="text-accent-foreground text-label uppercase tracking-brand">
              Explore occasions
            </p>
            <h2
              className="max-w-xl text-balance text-foreground text-heading-xl"
              id="occasions-heading"
            >
              A look for every invitation.
            </h2>
          </div>
          <p className="max-w-md text-body-md text-muted-foreground lg:col-span-4 lg:col-start-9">
            From the big day to the night that deserves one, find occasion wear
            that fits the moment — then give it back.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          {OCCASIONS.map((occasion, index) => (
            <Reveal
              className={cn("min-w-0", occasion.cardClass)}
              delay={(index % 3) * 0.06}
              key={occasion.title}
            >
              <figure className="group flex flex-col gap-4">
                <div
                  className={cn(
                    "overflow-hidden rounded-card bg-muted",
                    occasion.mediaClass
                  )}
                >
                  <Image
                    alt={occasion.alt}
                    className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                    height={occasion.height}
                    loading="lazy"
                    sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                    src={occasion.image}
                    width={occasion.width}
                  />
                </div>
                <figcaption className="flex flex-col gap-1.5">
                  <h3 className="text-foreground text-heading-sm">
                    {occasion.title}
                  </h3>
                  <p className="text-body-sm text-muted-foreground">
                    {occasion.line}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
