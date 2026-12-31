import { SECTION_STOPS, STEPS } from "../lib/content";
import { Reveal } from "./reveal";
import { TransitLine } from "./transit-line";

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 bg-foreground text-background"
      id="how-it-works"
    >
      <div className="mx-auto w-full max-w-7xl px-page-inline py-section lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col items-start gap-4 lg:col-span-8">
            <p className="font-mono text-background/70 text-caption uppercase tracking-wide">
              {SECTION_STOPS.handover}
            </p>
            <h2
              className="text-balance text-editorial-md"
              id="how-it-works-heading"
            >
              Three steps, one handover.
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:self-end" delay={0.08}>
            <p className="text-background/80 text-body-lg">
              Renting keeps the getting-ready part simple: find the look, pick
              two days, and meet in person to pass it on.
            </p>
          </Reveal>
        </div>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-20">
          <TransitLine
            className="absolute inset-x-0 top-0 z-0 hidden -translate-y-1/2 text-background md:flex"
            showLine
          />
          {STEPS.map((step, index) => (
            <li
              className="relative z-10 border-background/20 border-t md:border-t-0"
              key={step.number}
            >
              <div className="flex h-0 items-center">
                <span className="size-3 rounded-pill bg-primary" />
              </div>
              <Reveal
                className="mt-6 flex flex-col items-start gap-3"
                delay={index * 0.08}
              >
                <span className="font-mono text-background/70 text-caption tracking-wide">
                  {step.number}
                </span>
                <h3 className="text-heading-lg">{step.title}</h3>
                <p className="text-background/80 text-body-md">
                  {step.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
