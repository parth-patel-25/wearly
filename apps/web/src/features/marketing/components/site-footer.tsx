import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS, PLAY_STORE_URL } from "../lib/content";
import { MarketingWordmark } from "./marketing-wordmark";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border border-t bg-background">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-page-inline py-12 md:grid-cols-12">
        <div className="flex flex-col items-start gap-4 md:col-span-6">
          <MarketingWordmark />
          <p className="max-w-sm text-body-sm text-muted-foreground">
            Occasion wear, rented for the day and handed back when the night is
            over.
          </p>
          <p className="text-accent-foreground text-label uppercase tracking-brand">
            Wear / Rent / Repeat
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col md:col-span-3">
          <p className="mb-2 text-label text-muted-foreground uppercase tracking-brand">
            Explore
          </p>
          {NAV_LINKS.map((link) => (
            <a
              className="inline-flex min-h-11 w-fit items-center rounded-xs text-body-sm text-foreground transition-colors duration-150 ease-out hover:text-primary"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-start md:col-span-3">
          <p className="mb-2 text-label text-muted-foreground uppercase tracking-brand">
            The app
          </p>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-xs text-body-sm text-foreground transition-colors duration-150 ease-out hover:text-primary"
            href={PLAY_STORE_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Get it on Google Play
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="border-border border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-page-inline py-6 text-caption text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Wearly</p>
          <p>A product by Timetrix</p>
        </div>
      </div>
    </footer>
  );
}
