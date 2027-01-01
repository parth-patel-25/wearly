import { Button } from "@wearly/ui/components/ui/button";
import { cn } from "cn";
import { Play } from "lucide-react";
import { PLAY_STORE_URL } from "../lib/content";

interface PlayStoreButtonProps {
  className?: string;
  /** Visible action copy; keep the default for the primary calls. */
  label?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "secondary";
}

/** The single outbound product link: the Google Play listing. */
export function PlayStoreButton({
  className,
  label = "Get it on Google Play",
  size = "default",
  variant = "default",
}: PlayStoreButtonProps) {
  return (
    <Button
      asChild
      className={cn("group", className)}
      size={size}
      variant={variant}
    >
      <a href={PLAY_STORE_URL} rel="noopener noreferrer" target="_blank">
        <Play
          aria-hidden="true"
          className="fill-current transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
        />
        <span>{label}</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </Button>
  );
}
