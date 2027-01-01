import { cn } from "cn";
import { motion } from "framer-motion";
import Image from "next/image";
import { heroPass, heroRise } from "../lib/motion";
import { TransitLine } from "./transit-line";

interface HeroMediaProps {
  className?: string;
}

/**
 * Two portraits above the handover line. The figures pass in with the hero
 * intro; the bead on the line is the page's idle state.
 */
export function HeroMedia({ className }: HeroMediaProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <motion.div
        className="flex items-baseline justify-between gap-4 font-mono text-caption text-muted-foreground uppercase tracking-wide"
        data-reveal=""
        variants={heroRise}
      >
        <span>Two days with you</span>
        <span className="text-right">Then back to its owner</span>
      </motion.div>
      <TransitLine className="mt-2 text-foreground" />
      <div className="mt-4 grid grid-cols-5 items-start gap-3 sm:gap-5 lg:grid-cols-12">
        <motion.figure
          className="col-span-3 overflow-hidden rounded-card bg-muted lg:col-span-7"
          data-reveal=""
          variants={heroPass}
        >
          <Image
            alt="A woman in a sweeping red gown standing on stone steps beside a garden"
            className="h-auto w-full object-cover"
            height={1441}
            preload
            sizes="(min-width: 1024px) 38vw, 58vw"
            src="/marketing/hero-gown.webp"
            width={1200}
          />
        </motion.figure>
        <motion.figure
          className="col-span-2 mt-8 overflow-hidden rounded-card bg-muted lg:col-span-4 lg:col-start-9 lg:mt-20"
          data-reveal=""
          variants={heroPass}
        >
          <Image
            alt="A woman in a peach maxi dress and straw hat standing beside a potted plant"
            className="h-auto w-full object-cover"
            height={1200}
            sizes="(min-width: 1024px) 22vw, 36vw"
            src="/marketing/hero-peach.webp"
            width={800}
          />
        </motion.figure>
      </div>
    </div>
  );
}
