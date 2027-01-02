import { openExternal } from "@features/profile/lib/open-external";
import { SUPPORT_EMAIL } from "@shared/constants/links";
import { Button } from "@wearly/ui-native/button";
import { useToast } from "@wearly/ui-native/toast";
import { posthog } from "@/lib/posthog";

interface ReportListingProps {
  listingId: string;
  title: string;
}

/**
 * Report a listing to the Wearly team by email.
 *
 * Hidden until a support address is configured, like every other support
 * destination: a report button that reaches nobody is worse than none.
 */
export function ReportListing({ listingId, title }: ReportListingProps) {
  const toast = useToast();

  if (SUPPORT_EMAIL === null) {
    return null;
  }

  const report = async () => {
    posthog?.capture("listing_reported", { listing_id: listingId });
    const subject = encodeURIComponent(`Report listing: ${title}`);
    const body = encodeURIComponent(
      `Listing ID: ${listingId}\n\nWhat is wrong with this listing or lender?\n`
    );
    const opened = await openExternal(
      `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`
    );
    if (!opened) {
      toast.show("Could not open your email app", "error");
    }
  };

  return (
    <Button onPress={report} size="sm" variant="ghost">
      Report this listing
    </Button>
  );
}
