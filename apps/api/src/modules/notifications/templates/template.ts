import {
  DEEP_LINKS,
  deepLinkPath,
} from "@wearly/shared/notifications/deep-links";
import type { NotificationTemplateContext } from "@wearly/shared/notifications/types";
import { readText } from "./format.js";

export interface RenderedCopy {
  body: string;
  title: string;
  /** Stored on the delivery; a future A/B test keeps this stable. */
  variant: string;
}

export interface NotificationRenderTemplate {
  copy: (context: NotificationTemplateContext) => RenderedCopy;
  data: (context: NotificationTemplateContext) => Record<string, unknown>;
  deepLink: (context: NotificationTemplateContext) => string;
  id: string;
}

/**
 * Builds a rental template from a title and a body function.
 *
 * Every Phase 1 event points at the rental detail, so the link and the payload
 * are shared. A one-variant template still records a variant id, which keeps the
 * column meaningful when copy testing starts.
 */
export function rentalTemplate(
  id: string,
  title: string,
  body: (context: NotificationTemplateContext) => string
): NotificationRenderTemplate {
  return {
    copy: (context) => ({ body: body(context), title, variant: "default" }),
    data: (context) => {
      const link = DEEP_LINKS.rental(context.entityId);
      return {
        deep_link: link,
        listingId: readText(context.payload, "listingId") ?? undefined,
        path: deepLinkPath(link),
        rentalId: context.entityId,
      };
    },
    deepLink: (context) => DEEP_LINKS.rental(context.entityId),
    id,
  };
}

/** Seller-neutral name: never "null" and never an empty sentence. */
export function nameOf(context: NotificationTemplateContext): string {
  return readText(context.payload, "counterpartyName") ?? "The other person";
}

/** Item title: the listing snapshot, with a safe stand-in. */
export function itemOf(context: NotificationTemplateContext): string {
  return readText(context.payload, "listingTitle") ?? "the item";
}
