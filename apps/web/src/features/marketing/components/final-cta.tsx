import { PlayStoreButton } from "./play-store-button";
import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-background">
      <div className="mx-auto w-full max-w-6xl px-page-inline pb-section">
        <Reveal>
          <div className="flex flex-col items-center gap-6 rounded-5xl bg-primary px-6 py-14 text-center sm:px-10 lg:py-20">
            <p className="text-label text-primary-foreground uppercase tracking-brand">
              WEAR / RENT / REPEAT
            </p>
            <h2
              className="max-w-2xl text-balance text-display text-primary-foreground"
              id="final-cta-heading"
            >
              Something to wear, without buying another wardrobe.
            </h2>
            <p className="max-w-xl text-body-lg text-primary-foreground">
              Rent a two-day look, meet in person, and hand it back when the
              night is done.
            </p>
            <PlayStoreButton
              className="mt-2 w-full sm:w-auto"
              size="lg"
              variant="outline"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
