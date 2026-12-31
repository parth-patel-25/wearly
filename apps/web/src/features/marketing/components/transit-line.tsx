"use client";

import { cn } from "cn";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

interface TransitLineProps {
  className?: string;
  /** Draw the hairline itself; the handover route draws one line under its three stops. */
  showLine?: boolean;
}

/**
 * The handover thread: a hairline with a rose bead that passes along it.
 * Decorative only. Under reduced motion the bead is not rendered and the line
 * rests still.
 */
export function TransitLine({ className, showLine = true }: TransitLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const running = Boolean(inView) && !reduceMotion;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative flex h-6 items-center overflow-hidden",
        className
      )}
      ref={ref}
    >
      {showLine ? (
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-current opacity-20" />
      ) : null}
      {running ? (
        <motion.span
          animate={{ opacity: [0, 1, 1, 0], x: ["0%", "100%"] }}
          className="flex w-full items-center"
          initial={{ opacity: 0, x: "0%" }}
          transition={{
            duration: 6,
            ease: "linear",
            opacity: { duration: 6, ease: "linear", times: [0, 0.1, 0.9, 1] },
            repeat: Number.POSITIVE_INFINITY,
          }}
        >
          <span className="size-4 shrink-0 rounded-pill bg-primary ring-4 ring-primary/20" />
        </motion.span>
      ) : null}
    </div>
  );
}
