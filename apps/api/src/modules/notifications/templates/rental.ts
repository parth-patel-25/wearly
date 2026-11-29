import { formatDay, readText } from "./format.js";
import type { NotificationRenderTemplate } from "./template.js";
import { itemOf, nameOf, rentalTemplate } from "./template.js";

const RENTAL_COMPLETED = rentalTemplate(
  "rental_completed",
  "Rental complete",
  (context) =>
    `The rental of ${itemOf(context)} is complete. Thanks for keeping Wearly in the loop.`
);

const RENTAL_ENDING_TODAY = rentalTemplate(
  "rental_ending_today_renter",
  "Return due today",
  (context) =>
    `${itemOf(context)} is due back today. Arrange the handover with ${nameOf(context)}.`
);

const RENTAL_ENDING_TOMORROW = rentalTemplate(
  "rental_ending_tomorrow_renter",
  "Return due tomorrow",
  (context) =>
    `${itemOf(context)} is due back tomorrow. Arrange the handover with ${nameOf(context)}.`
);

const RENTAL_STARTED = rentalTemplate(
  "rental_started",
  "Rental started",
  (context) =>
    `The rental of ${itemOf(context)} has started. It's due back ${formatDay(readText(context.payload, "returnDueAt"))}.`
);

const RENTAL_STARTING = rentalTemplate(
  "rental_starting",
  "Rental starts tomorrow",
  (context) =>
    `${itemOf(context)} is booked from tomorrow. Agree on a meetup if you haven't already.`
);

const RETURN_PENDING = rentalTemplate(
  "return_pending_lender",
  "Return is due",
  (context) =>
    `${itemOf(context)} was due back today. Confirm once ${nameOf(context)} has returned it.`
);

const RETURN_REMINDER = rentalTemplate(
  "return_reminder_renter",
  "Return due",
  (context) =>
    `${itemOf(context)} was due back today. Confirm the return once it's handed over.`
);

export const RENTAL_TEMPLATES = {
  RENTAL_COMPLETED,
  RENTAL_ENDING_TODAY,
  RENTAL_ENDING_TOMORROW,
  RENTAL_STARTED,
  RENTAL_STARTING,
  RETURN_PENDING,
  RETURN_REMINDER,
} as const satisfies Record<string, NotificationRenderTemplate>;
