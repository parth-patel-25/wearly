"use client";

import { Button } from "@wearly/ui/components/ui/button";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { NAV_LINKS } from "../lib/content";
import { DURATION, EASE_OUT } from "../lib/motion";
import { MarketingWordmark } from "./marketing-wordmark";
import { PlayStoreButton } from "./play-store-button";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const toggleMenu = useCallback(() => setOpen((value) => !value), []);
  const closeMenu = useCallback(() => setOpen(false), []);

  return (
    <header className="sticky top-0 z-40 border-border border-b bg-background">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-page-inline py-3">
        <MarketingWordmark />

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              className="inline-flex min-h-11 items-center rounded-xs text-body-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:block">
          <PlayStoreButton />
        </div>

        <Button
          aria-controls="site-menu"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="lg:hidden"
          onClick={toggleMenu}
          size="icon"
          variant="ghost"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>

      {/* No exit animation: collapsing on link activation would shift the page
          while the browser scrolls to the anchor. */}
      {open ? (
        <motion.div
          animate={{ height: "auto", opacity: 1 }}
          className="overflow-hidden border-border border-t bg-background lg:hidden"
          id="site-menu"
          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
          transition={{ duration: DURATION, ease: EASE_OUT }}
        >
          <nav
            aria-label="Mobile"
            className="flex flex-col px-page-inline py-4"
          >
            {NAV_LINKS.map((link) => (
              <a
                className="flex min-h-11 items-center rounded-sm text-body-md text-foreground transition-colors duration-150 ease-out hover:text-primary"
                href={link.href}
                key={link.href}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3">
              <PlayStoreButton className="w-full" />
            </div>
          </nav>
        </motion.div>
      ) : null}
    </header>
  );
}
