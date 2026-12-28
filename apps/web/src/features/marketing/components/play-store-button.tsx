import { Button } from "@wearly/ui/components/ui/button";
import { Play } from "lucide-react";
import { PLAY_STORE_URL } from "../lib/content";

interface PlayStoreButtonProps {
  className?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline";
}

/** The single outbound product link: the Google Play listing. */
export function PlayStoreButton({
  className,
  size = "default",
  variant = "default",
}: PlayStoreButtonProps) {
  return (
    <Button asChild className={className} size={size} variant={variant}>
      <a href={PLAY_STORE_URL} rel="noopener noreferrer" target="_blank">
        <Play aria-hidden="true" className="fill-current" />
        <span>Get it on Google Play</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </Button>
  );
}
