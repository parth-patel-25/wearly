import { PlayStoreButton } from "./play-store-button";
import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-8 px-page-inline py-section lg:py-28">
        <Reveal className="w-full">
          <h2 className="text-balance text-editorial" id="final-cta-heading">
            Wear. Rent. Repeat.
          </h2>
        </Reveal>
        <Reveal
          className="flex w-full flex-col gap-6 md:flex-row md:items-end md:justify-between"
          delay={0.08}
        >
          <p className="max-w-xl text-body-lg text-primary-foreground">
            Something to wear, without buying another wardrobe. Rent it for two
            days, meet in person, and hand it back.
          </p>
          <PlayStoreButton
            className="w-full sm:w-auto"
            label="Get Wearly on Google Play"
            size="lg"
            variant="secondary"
          />
        </Reveal>
      </div>
    </section>
  );
}
