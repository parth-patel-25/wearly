import type { NotificationTemplateContext } from "@wearly/shared/notifications/types";
import { formatDateTime, formatTime, placeOf, readText } from "./format.js";
import type { NotificationRenderTemplate } from "./template.js";
import { itemOf, nameOf, rentalTemplate } from "./template.js";

const place = (context: NotificationTemplateContext) =>
  placeOf(context.payload) ?? "the agreed place";

const MEETUP_CONFIRMED = rentalTemplate(
  "meetup_confirmed_proposer",
  "Meetup confirmed",
  (context) =>
    `See you at ${place(context)} on ${formatDateTime(readText(context.payload, "scheduledAt"), context.timeZone)} for ${itemOf(context)}.`
);

const MEETUP_PROPOSED = rentalTemplate(
  "meetup_proposed_counterparty",
  "Meetup proposed",
  (context) =>
    `${nameOf(context)} proposed ${place(context)} on ${formatDateTime(readText(context.payload, "scheduledAt"), context.timeZone)}. Confirm it or suggest another time.`
);

const MEETUP_REMINDER_SOON = rentalTemplate(
  "meetup_reminder_soon",
  "Meetup in a few hours",
  (context) =>
    `${itemOf(context)} handover is at ${formatTime(readText(context.payload, "scheduledAt"), context.timeZone)} at ${place(context)}.`
);

const MEETUP_REMINDER_TOMORROW = rentalTemplate(
  "meetup_reminder_tomorrow",
  "Meetup tomorrow",
  (context) =>
    `${itemOf(context)} handover is tomorrow at ${formatTime(readText(context.payload, "scheduledAt"), context.timeZone)} at ${place(context)}.`
);

export const MEETUP_TEMPLATES = {
  MEETUP_CONFIRMED,
  MEETUP_PROPOSED,
  MEETUP_REMINDER_SOON,
  MEETUP_REMINDER_TOMORROW,
} as const satisfies Record<string, NotificationRenderTemplate>;
