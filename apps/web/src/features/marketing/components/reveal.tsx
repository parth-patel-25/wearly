"use client";

import { cn } from "cn";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT } from "../lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds; keep small so sections do not feel delayed. */
  delay?: number;
}

/**
 * Small scroll settle for headings and media. `data-reveal` lets CSS keep
 * content visible when reduced motion is requested or scripts are unavailable,
 * so motion is never the only thing that makes content readable.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      data-reveal=""
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      transition={{
        delay: reduceMotion ? 0 : delay,
        duration: DURATION.base,
        ease: EASE_OUT,
      }}
      viewport={{ amount: 0.2, once: true }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  );
}
