import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS, PLAY_STORE_URL, STUDIOS } from "../lib/content";
import { MarketingWordmark } from "./marketing-wordmark";

const FOOTER_LINK_CLASS =
  "inline-flex min-h-11 w-fit items-center rounded-xs text-body-sm text-foreground transition-colors duration-300 ease-out hover:text-primary";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border border-t bg-background">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-page-inline py-12 md:grid-cols-12">
        <div className="flex flex-col items-start gap-4 md:col-span-6">
          <MarketingWordmark />
          <p className="max-w-sm text-body-sm text-muted-foreground">
            Occasion wear, rented for two days and handed back when the night is
            over.
          </p>
          <p className="text-accent-foreground text-label uppercase tracking-brand">
            Wear / Rent / Repeat
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col md:col-span-3">
          <p className="mb-2 font-mono text-caption text-muted-foreground uppercase tracking-wide">
            Explore
          </p>
          {NAV_LINKS.map((link) => (
            <a className={FOOTER_LINK_CLASS} href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-start md:col-span-3">
          <p className="mb-2 font-mono text-caption text-muted-foreground uppercase tracking-wide">
            The app
          </p>
          <a
            className={FOOTER_LINK_CLASS}
            href={PLAY_STORE_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Get it on Google Play
            <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="border-border border-t">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-page-inline py-10 md:grid-cols-12 md:items-end">
          <div className="flex max-w-xl flex-col gap-2 md:col-span-7">
            <p className="font-mono text-caption text-muted-foreground uppercase tracking-wide">
              Studios
            </p>
            <p className="text-body-sm text-muted-foreground">
              Wearly is made by Timetrix. Have a product in mind? Our partner
              studio CiertoLab designs, builds and runs web, mobile, SaaS and AI
              software.
            </p>
          </div>
          <ul className="flex flex-col gap-1 sm:flex-row sm:gap-6 md:col-span-5 md:justify-end">
            {STUDIOS.map((studio) => (
              <li key={studio.href}>
                <a
                  className={FOOTER_LINK_CLASS}
                  href={studio.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {studio.label}
                  <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-border border-t">
        <div className="mx-auto w-full max-w-7xl px-page-inline py-6 text-caption text-muted-foreground">
          <p>© {year} Wearly</p>
        </div>
      </div>
    </footer>
  );
}
