import { STEPS } from "../lib/content";
import { Reveal } from "./reveal";

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 bg-muted"
      id="how-it-works"
    >
      <div className="mx-auto w-full max-w-6xl px-page-inline py-section">
        <Reveal className="flex max-w-2xl flex-col items-start gap-4">
          <p className="text-accent-foreground text-label uppercase tracking-brand">
            How it works
          </p>
          <h2
            className="text-balance text-foreground text-heading-xl"
            id="how-it-works-heading"
          >
            Three steps, one good night out.
          </h2>
          <p className="text-body-lg text-secondary-foreground">
            Renting keeps the getting-ready part simple: find the look, pick
            your days, and meet in person.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
          {STEPS.map((step, index) => (
            <li className="border-border border-t pt-6" key={step.number}>
              <Reveal
                className="flex flex-col items-start gap-3"
                delay={index * 0.08}
              >
                <span className="text-accent-foreground text-label tracking-brand">
                  {step.number}
                </span>
                <h3 className="text-foreground text-heading-md">
                  {step.title}
                </h3>
                <p className="text-body-md text-secondary-foreground">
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
