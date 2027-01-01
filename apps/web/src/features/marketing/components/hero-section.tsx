"use client";

import { Button } from "@wearly/ui/components/ui/button";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { HERO_FACTS } from "../lib/content";
import { heroContainer, heroRise } from "../lib/motion";
import { HeroMedia } from "./hero-media";
import { PlayStoreButton } from "./play-store-button";

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-heading"
      className="scroll-mt-24 bg-background"
      id="top"
    >
      <motion.div
        animate="show"
        className="mx-auto w-full max-w-7xl px-page-inline pt-8 pb-section lg:pt-12"
        initial={reduceMotion ? false : "hidden"}
        variants={heroContainer}
      >
        <motion.div
          className="flex items-baseline justify-between gap-4 border-border border-b pb-4 font-mono text-caption text-muted-foreground uppercase tracking-wide"
          data-reveal=""
          variants={heroRise}
        >
          <span>Occasion wear rental</span>
          <span className="text-right">Two days, in person</span>
        </motion.div>

        <h1
          className="mt-7 text-editorial text-foreground lg:mt-9"
          id="hero-heading"
        >
          <motion.span className="block" data-reveal="" variants={heroRise}>
            Wear it out.
          </motion.span>
          <motion.span
            className="block pl-8 sm:pl-16 lg:pl-24"
            data-reveal=""
            variants={heroRise}
          >
            Hand it back.
          </motion.span>
        </h1>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:pt-2">
            <motion.p
              className="max-w-md text-body-lg text-muted-foreground"
              data-reveal=""
              variants={heroRise}
            >
              Rent occasion wear from people near you. Choose a two-day window,
              arrange a public meetup, and hand it back when the night is over.
            </motion.p>

            <motion.div
              className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
              data-reveal=""
              variants={heroRise}
            >
              <PlayStoreButton className="w-full sm:w-auto" size="lg" />
              <Button
                asChild
                className="group w-full sm:w-auto"
                size="lg"
                variant="outline"
              >
                <a href="#how-it-works">
                  See how it works
                  <ArrowDown
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-out group-hover:translate-y-0.5 motion-reduce:group-hover:translate-y-0"
                  />
                </a>
              </Button>
            </motion.div>

            <motion.ul
              className="flex w-full flex-wrap gap-x-6 gap-y-2 border-border border-t pt-5 font-mono text-caption text-muted-foreground uppercase tracking-wide"
              data-reveal=""
              variants={heroRise}
            >
              {HERO_FACTS.map((fact) => (
                <li className="flex items-center gap-2" key={fact}>
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-pill bg-primary"
                  />
                  {fact}
                </li>
              ))}
            </motion.ul>
          </div>

          <HeroMedia className="lg:col-span-8" />
        </div>
      </motion.div>
    </section>
  );
}
