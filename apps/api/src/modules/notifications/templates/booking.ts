import { formatDateTime, formatDay, readText } from "./format.js";
import type { NotificationRenderTemplate } from "./template.js";
import { itemOf, nameOf, rentalTemplate } from "./template.js";

const BOOKING_ACCEPTED = rentalTemplate(
  "booking_accepted_renter",
  "Request accepted",
  (context) =>
    `${nameOf(context)} accepted your request for ${itemOf(context)}. Agree on a meetup to collect it.`
);

const BOOKING_CONFIRMED = rentalTemplate(
  "booking_confirmed_lender",
  "You accepted the request",
  (context) =>
    `You'll hand over ${itemOf(context)} to ${nameOf(context)}. The rental starts ${formatDay(readText(context.payload, "startDate"))}.`
);

const BOOKING_CANCELLED = rentalTemplate(
  "booking_cancelled_counterparty",
  "Rental cancelled",
  (context) =>
    `${nameOf(context)} cancelled the rental for ${itemOf(context)}. Open the booking for the details.`
);

const BOOKING_REJECTED = rentalTemplate(
  "booking_rejected_renter",
  "Request declined",
  (context) =>
    `${nameOf(context)} couldn't accept this rental. Nothing has been charged.`
);

const BOOKING_REQUEST_RECEIVED = rentalTemplate(
  "booking_request_received_lender",
  "New rental request",
  (context) =>
    `${nameOf(context)} wants to rent ${itemOf(context)} from ${formatDay(readText(context.payload, "startDate"))} to ${formatDay(readText(context.payload, "endDate"))}.`
);

/** Inbox-only by product decision: the renter just saw the confirmation. */
const BOOKING_REQUEST_SENT = rentalTemplate(
  "booking_request_sent_renter",
  "Request sent",
  (context) =>
    `Your request for ${itemOf(context)} is with ${nameOf(context)}. We'll tell you when they reply.`
);

const REQUEST_AWAITING_RESPONSE = rentalTemplate(
  "request_awaiting_response_lender",
  "A request is waiting",
  (context) =>
    `${nameOf(context)} is waiting to hear about ${itemOf(context)}. Reply by ${formatDateTime(readText(context.payload, "respondByAt"), context.timeZone)}.`
);

const REQUEST_EXPIRED = rentalTemplate(
  "request_expired_renter",
  "Request expired",
  (context) =>
    `${nameOf(context)} didn't reply in time, so the request for ${itemOf(context)} expired. Nothing has been charged.`
);

export const BOOKING_TEMPLATES = {
  BOOKING_ACCEPTED,
  BOOKING_CANCELLED,
  BOOKING_CONFIRMED,
  BOOKING_REJECTED,
  BOOKING_REQUEST_RECEIVED,
  BOOKING_REQUEST_SENT,
  REQUEST_AWAITING_RESPONSE,
  REQUEST_EXPIRED,
} as const satisfies Record<string, NotificationRenderTemplate>;
