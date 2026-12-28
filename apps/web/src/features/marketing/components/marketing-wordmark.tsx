import { cn } from "cn";
import { WearlyLogo } from "@/components/wearly-logo";

interface MarketingWordmarkProps {
  className?: string;
}

/**
 * The Wearly lockup: the flow mark is the W, so the visible text reads "early".
 * The mark already announces "Wearly" to assistive tech, so the text is hidden
 * from it to avoid "Wearly early".
 */
export function MarketingWordmark({ className }: MarketingWordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <WearlyLogo className="-ml-1 min-h-11 px-1" href="/" size="sm" />
      <span
        aria-hidden="true"
        className="text-foreground text-heading-sm leading-none"
      >
        early
      </span>
    </span>
  );
}
