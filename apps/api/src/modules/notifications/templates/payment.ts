import type { NotificationRenderTemplate } from "./template.js";
import { itemOf, rentalTemplate } from "./template.js";

/**
 * Payment copy exists so a real provider needs no template work.
 *
 * Nothing in Phase 1 emits these: the placeholder provider has no transitions,
 * and revalidation cancels any payment event whose rental has no real provider
 * reference. Defining them is cheaper than a migration-shaped refactor later;
 * emitting them would be a lie, so the pipeline cannot.
 */
const PAYMENT_FAILED = rentalTemplate(
  "payment_failed",
  "Payment failed",
  (context) =>
    `We couldn't take the payment for ${itemOf(context)}. Try again from the booking.`
);

const PAYMENT_REQUIRED = rentalTemplate(
  "payment_required",
  "Payment needed",
  (context) => `Complete the payment for ${itemOf(context)} to keep the rental.`
);

const PAYMENT_SUCCESS = rentalTemplate(
  "payment_success",
  "Payment received",
  (context) => `The payment for ${itemOf(context)} went through.`
);

const REFUND_ISSUED = rentalTemplate(
  "refund_issued",
  "Refund issued",
  (context) => `The refund for ${itemOf(context)} is on its way.`
);

export const PAYMENT_TEMPLATES = {
  PAYMENT_FAILED,
  PAYMENT_REQUIRED,
  PAYMENT_SUCCESS,
  REFUND_ISSUED,
} as const satisfies Record<string, NotificationRenderTemplate>;
