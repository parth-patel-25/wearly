import { cn } from "cn";
import Link from "next/link";
import { WearlyLogo } from "@/components/wearly-logo";

interface MarketingWordmarkProps {
  className?: string;
}

/**
 * The Wearly lockup: the flow mark is the W, so the visible text reads "early".
 * The mark already announces "Wearly" to assistive tech, so the text is hidden
 * from it to avoid "Wearly early". The whole lockup is one link with a small
 * hover lift, matching the page's motion system.
 */
export function MarketingWordmark({ className }: MarketingWordmarkProps) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-xs transition-transform duration-300 ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
        className
      )}
      href="/"
    >
      <WearlyLogo className="-ml-1 px-1" size="sm" />
      <span
        aria-hidden="true"
        className="text-foreground text-heading-sm leading-none"
      >
        early
      </span>
    </Link>
  );
}
