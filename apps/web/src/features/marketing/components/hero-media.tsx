"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

/**
 * The editorial hero collage. The leading image drifts a few pixels on scroll
 * (transform only) and rests completely still under reduced motion.
 */
export function HeroMedia() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    offset: ["start start", "end start"],
    target: containerRef,
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [0, -24]
  );

  return (
    <div
      className="grid grid-cols-5 items-start gap-4 sm:gap-5"
      ref={containerRef}
    >
      <motion.figure
        className="col-span-3 overflow-hidden rounded-card bg-muted shadow-soft"
        style={{ y }}
      >
        <Image
          alt="A model in a floor-length red gown against a warm studio backdrop"
          className="h-auto w-full object-cover"
          height={1441}
          preload
          sizes="(min-width: 1024px) 30vw, 55vw"
          src="/marketing/hero-gown.webp"
          width={1200}
        />
      </motion.figure>
      <figure className="col-span-2 mt-10 overflow-hidden rounded-card bg-secondary shadow-soft sm:mt-16">
        <Image
          alt="A model in a peach pleated maxi dress"
          className="h-auto w-full object-cover"
          height={1200}
          sizes="(min-width: 1024px) 20vw, 36vw"
          src="/marketing/hero-peach.webp"
          width={800}
        />
      </figure>
    </div>
  );
}
