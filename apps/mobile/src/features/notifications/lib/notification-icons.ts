import type { NotificationType } from "@wearly/shared/enums";
import type { IconName } from "@wearly/ui-native/icon";

/**
 * The glyph on a row's disc.
 *
 * Grouped by what the notification is about, not by its exact type: a person
 * recognises "booking", "meetup", "rental" at a glance, and a unique icon per
 * type would be a legend nobody learns.
 */
export function iconForNotification(type: NotificationType): IconName {
  if (type.startsWith("meetup_")) {
    return "calendar";
  }
  if (type.startsWith("payment_") || type === "refund_issued") {
    return "shield";
  }
  if (type.startsWith("booking_") || type.startsWith("request_")) {
    return "bag";
  }
  if (type.startsWith("rental_") || type.startsWith("return_")) {
    return "hanger";
  }
  return "bell";
}
