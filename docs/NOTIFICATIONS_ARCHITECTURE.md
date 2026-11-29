# Notifications — architecture

How Wearly decides, renders, delivers and measures notifications. The build
order and live status live in `docs/NOTIFICATIONS_PLAN.md`; this file is the
decision record and the contract every layer follows.

## Principles

1. **A notification is a product event, not a `fetch` call.** Business code
   emits a typed event; it never builds copy, links, or push payloads.
2. **Transactional beats retention.** A user with an active booking gets the
   booking update, not a comeback message.
3. **Silence is a valid outcome.** The decision engine may record an event and
   send nothing (disabled category, no device, frequency cap, quiet hours, stale
   context).
4. **No sensitive text in a payload.** No addresses, payment details, or message
   content. A push says *what changed*; the secure screen says *where and how*.
5. **Everything is idempotent.** Every event carries a dedupe key; every send is
   guarded by a unique row; the scheduler can run twice without a second push.
6. **The provider is replaceable.** Expo Push Service today; the
   `PushProvider` boundary keeps FCM/APNs direct delivery a swap, not a rewrite.

## Pipeline

```
business transition (rentals, meetups, handover, returns)
        │
        ▼
NotificationService.emit(event)        apps/api/src/modules/notifications
        │   writes notification_events (inside the business transaction)
        ▼
decision engine                          eligibility · priority · caps · quiet hours
        │   channels: push | inbox
        ▼
template registry                        variant → title, body, deep link, data
        │
        ▼
notification_deliveries                  the actual message row
        │
        ├── inbox: visible immediately at /notifications
        └── push: ExpoPushProvider (or NoopPushProvider without credentials)
        │
        ▼
receipts + interaction reports            delivered_at · opened_at · action
```

Immediate events are dispatched **after** the business transaction commits. If
the request dies between commit and send, the row stays `pending` and the next
tick sends it. Push is never called inside a transaction.

## Two layers

**Layer A — product / transactional.** Caused by a real state change: request,
accept, decline, meetup, handover, return, completion. Priority HIGH or MEDIUM.

**Layer B — retention.** A reason to return, not a transaction: abandoned
booking, wishlist change, availability, comeback. LOW. Phase 2; the schema and
the engine are shaped for it now, but no retention event is emitted in Phase 1.

## Priority

| Priority | Meaning | Examples | Quiet hours |
| --- | --- | --- | --- |
| `high` | The user needs to know | request received, accepted, declined, payment failure | bypass |
| `medium` | Useful reminder | request sent, meetup reminder, rental ending, return due | defer when configured |
| `low` | Engagement / recommendation | wishlist, new item, comeback | defer |

Retention is suppressed while a HIGH/MEDIUM transactional event is pending or
was sent within the configured window.

## Data model

Four tables in `packages/db/src/schema/notification-*.ts`.

### `notification_devices`

One row per install. A user can have several.

| Column | Notes |
| --- | --- |
| `id` | uuid |
| `user_id` | FK `user`, cascade |
| `token` | Expo push token, unique |
| `platform` | `ios` \| `android` |
| `app_version` | reported by the client |
| `timezone` | IANA name, used for quiet hours |
| `last_seen_at` | refreshed on every app start |
| `invalidated_at` | set on `DeviceNotRegistered` or sign-out revoke |
| `created_at`, `updated_at` | |

A token is never deleted on a failed send; it is invalidated so the history of
what was attempted survives.

### `notification_events`

The intent. Written by business code.

| Column | Notes |
| --- | --- |
| `id` | uuid |
| `type` | `NOTIFICATION_TYPES` member |
| `user_id` | recipient |
| `actor_id` | who caused it, when there is one |
| `category` | `transactional` \| `retention` |
| `priority` | `high` \| `medium` \| `low` |
| `entity_type`, `entity_id` | e.g. `rental`, rental uuid |
| `payload` | jsonb, template inputs only — no free-form PII |
| `channels` | `text[]`: `push`, `inbox` |
| `due_at` | when it becomes eligible |
| `status` | `pending` → `sent` \| `skipped` \| `cancelled` \| `failed` |
| `dedupe_key` | unique, e.g. `rental:{id}:accepted:renter` |
| `attempts` | scheduler retry counter |
| `last_error` | short provider/code message |
| `created_at`, `sent_at` | |

### `notification_deliveries`

The message. One row per event that actually rendered.

| Column | Notes |
| --- | --- |
| `id` | uuid, the `notification_id` in analytics |
| `event_id` | FK, unique |
| `user_id` | denormalised for inbox queries |
| `type`, `priority`, `category` | copied for querying without a join |
| `template_id`, `variant` | which copy was used |
| `title`, `body` | rendered, free of sensitive data |
| `deep_link` | `wearly:///…` |
| `data` | jsonb delivered to the app (`path`, ids) |
| `channel` | `push` \| `inbox` |
| `provider_tickets` | jsonb `{ ticket, token }[]`, one entry per device ticket; empty for inbox-only |
| `status` | `queued` \| `sent` \| `delivered` \| `failed` |
| `sent_at`, `delivered_at`, `opened_at`, `action_taken`, `action_taken_at` | |
| `read_at` | inbox read state |
| `failure_reason` | |
| `created_at`, `updated_at` | |

### `notification_preferences`

One row per user, created on first read.

| Column | Default |
| --- | --- |
| `transactional_enabled` | `true` |
| `retention_enabled` | `true` |
| `category_toggles` | jsonb, per notification type; unknown = enabled |
| `quiet_hours_start` / `quiet_hours_end` | `22:00` / `08:00` local |
| `quiet_hours_enabled` | `true` |
| `timezone` | from the device; fallback UTC |

Absence of a preference row means every default; the API never requires the
mobile app to seed a row.

## API surface

All paths live in `API_ROUTES.NOTIFICATIONS`; every body is a zod schema in
`packages/shared/src/api/notification-schemas.ts`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/notifications/devices` | register or refresh a token, timezone, version |
| `POST` | `/api/notifications/devices/revoke` | sign-out / permission revoked |
| `GET` | `/api/notifications/preferences` | defaults merged with the stored row |
| `PATCH` | `/api/notifications/preferences` | category toggles, quiet hours |
| `GET` | `/api/notifications` | inbox page + unread count |
| `POST` | `/api/notifications/read-all` | clear the badge |
| `POST` | `/api/notifications/:id/read` | mark one read |
| `POST` | `/api/notifications/:id/opened` | tap / open report |
| `POST` | `/api/internal/notifications/tick` | scheduler tick, `x-wearly-cron` secret |
| `POST` | `/api/internal/notifications/test` | dev-only template send, same secret |

The inbox and interaction endpoints are session-scoped (`@Session()`); the two
internal endpoints require `NOTIFICATION_CRON_SECRET` and are not routed through
the Better Auth session.

## Phase 1 events

`request sent` is inbox-only by product decision: the renter has just seen the
confirmation screen, so a tray notification would repeat it.

| Event | Recipient | Priority | Channel | Trigger |
| --- | --- | --- | --- | --- |
| `BOOKING_REQUEST_RECEIVED` | lender | high | push + inbox | rental created |
| `BOOKING_REQUEST_SENT` | renter | medium | inbox | rental created |
| `BOOKING_ACCEPTED` | renter | high | push + inbox | accept |
| `BOOKING_CONFIRMED` | lender | medium | push + inbox | accept |
| `BOOKING_REJECTED` | renter | medium | push + inbox | decline |
| `BOOKING_CANCELLED` | counterparty | medium | push + inbox | cancel |
| `REQUEST_EXPIRED` | renter | medium | push + inbox | lazy expiry / tick |
| `REQUEST_AWAITING_RESPONSE` | lender | medium | push + inbox | tick, `respond_by_at − 12h`, once |
| `MEETUP_PROPOSED` | counterparty | medium | push + inbox | proposal created |
| `MEETUP_CONFIRMED` | proposer | medium | push + inbox | proposal accepted |
| `MEETUP_REMINDER_TOMORROW` | both | medium | push + inbox | tick, `scheduled_at − 24h` |
| `MEETUP_REMINDER_SOON` | both | medium | push + inbox | tick, `scheduled_at − 3h` |
| `RENTAL_STARTING` | both | medium | push + inbox | tick, `start_date − 24h`, only when no confirmed meetup |
| `RENTAL_STARTED` | both | medium | push + inbox | handover confirmed |
| `RENTAL_ENDING_TOMORROW` | renter | medium | push + inbox | tick, `return_due_at − 24h` |
| `RENTAL_ENDING_TODAY` | renter | medium | push + inbox | tick, `return_due_at − 3h` |
| `RETURN_REMINDER` | renter | medium | push + inbox | tick, at `return_due_at` |
| `RETURN_PENDING` | lender | medium | push + inbox | return flagged |
| `RENTAL_COMPLETED` | both | medium | inbox | return confirmed |

No `NEW_CHAT_MESSAGE` code exists: Wearly has no chat feature yet. Adding it
later means one type, one template family, one call site — nothing in this
architecture changes.

Payment events (`PAYMENT_REQUIRED`, `PAYMENT_SUCCESS`, `PAYMENT_FAILED`,
`REFUND_ISSUED`) are defined and documented but only emitted by a real
`PaymentProvider` transition. The placeholder provider emits nothing.

## Scheduling and revalidation

There is no long-running worker. One secret-guarded tick does all time-based
work:

1. claim due `notification_events` (`pending`, `due_at <= now`) with
   `FOR UPDATE SKIP LOCKED`, batch-limited for the 10s serverless cap;
2. **revalidate**: the rental is still in the expected state, the meetup is
   still the confirmed one, the return is still due. Stale events are
   `cancelled`, not sent;
3. apply preferences, caps, quiet hours (may reschedule `due_at`);
4. render the template and insert `notification_deliveries`;
5. send push (batch, best effort) and store tickets;
6. poll Expo receipts for tickets older than ~15 minutes, set `delivered_at`,
   invalidate `DeviceNotRegistered`;
7. retry `failed` with backoff, max 3 attempts.

Deterministic jobs are scheduled as event rows, not as `setTimeout` calls:

| Job | `due_at` |
| --- | --- |
| lender no-response reminder | `respond_by_at − 12h` |
| meetup reminders | `scheduled_at − 24h`, `− 3h` |
| rental starting | `start_date 09:00` local, only without a confirmed meetup |
| rental ending | `return_due_at − 24h`, `− 3h` |
| return reminder | `return_due_at` |
| post-rental review | not scheduled — ratings do not exist |

Events that stop making sense are cancelled by the transition that makes them
stale: accept/decline cancels the no-response reminder and the other party's
meetup reminders; returning cancels the return sequence; completion cancels the
ending reminders.

The tick is triggered by `.github/workflows/notifications-tick.yml` every 10
minutes (plus `workflow_dispatch`). Vercel Hobby cron cannot run more than once
a day, so it is not used. The endpoint is the stable boundary: a Vercel Pro cron
or QStash can replace GitHub Actions without touching API code.

## Templates and variants

Templates are typed constants in `apps/api/src/modules/notifications/templates/`
— never inline strings in a service. A template owns:

```ts
{
  id: "booking_accepted_renter",
  variants: [{ id: "a", title, body }, …],
  deepLink: (ctx) => DEEP_LINKS.rental(ctx.rentalId),
  data: (ctx) => ({ path: …, rentalId: ctx.rentalId }),
}
```

Variant selection is a stable hash of `user_id + template_id`, so a user sees a
consistent message and a future A/B assignment replaces one function. Phase 1
ships one variant per template; the column and the selector exist so adding a
second variant is data, not a refactor.

## Deep links

One shared module builds them, one mobile module parses them:

| Destination | Link |
| --- | --- |
| Rental detail | `wearly:///rental/{id}` |
| Product | `wearly:///product/{id}` |
| Discovery / similar | `wearly:///discover` |
| Activity (rental attention) | `wearly:///activity` |
| Rentals list | `wearly:///rentals` |
| Notification settings | `wearly:///settings/notifications` |

The app receives `data.path` (`/rental/{id}`) as the primary route and the full
`deep_link` for logging. Only allowlisted paths become router targets; an
unknown path opens the inbox, never an arbitrary route. Cold start uses
`Notifications.getLastNotificationResponseAsync()`, warm taps use the response
listener, foreground display is configured at module scope.

## Frequency, quiet hours, fatigue

All limits live in `notification-config.ts`, overridable by env, never scattered
in feature code.

| Rule | Default |
| --- | --- |
| max delivered per user per day | 6 |
| minimum gap between retention sends | 6h |
| quiet hours | 22:00–08:00 local |
| quiet-hours behaviour | `high` sends; `medium`/`low` defer to the window end |
| retention suppression window after transactional | 3h |
| abandoned-booking reminders | max 2, 24h apart (Phase 2) |
| comeback frequency | max 1 per 7 days (Phase 2) |
| ignored-notification throttle | after 3 unopened LOW sends in a row, halve frequency (Phase 2) |

## Analytics

Every delivery row already carries the funnel: `sent_at`, `delivered_at`,
`opened_at`, `action_taken`. The mobile app reports opens and actions; the
scheduler fills delivery receipts. Phase 1 stores the data; Phase 3 adds the
dashboard. The metrics that matter are not open rate alone:

```
delivered → opened → app session → item viewed → booking started → booking completed
```

A notification that is opened but leads nowhere is a copy problem, not a
success.

## Privacy

- Payloads contain ids, never addresses, prices in full, or message bodies.
- Meetup copy uses a public place name/area and a time, never coordinates.
- Behavioural signals in Phase 2 are product interactions, not personal data:
  item viewed, saved, booking started. No location history, no contacts.
- Sign-out revokes the device token; denied OS permission simply means no token
  and the inbox still works.

## Manual setup (not in the repo)

1. **Android** — create a Firebase project, enable FCM V1, upload the service
   account JSON with `eas credentials` (`Android → Push Notifications`). A
   development build is required; Expo Go cannot receive Android push since
   SDK 53.
2. **iOS** — EAS generates/uses an APNs key (`eas credentials`). A paid Apple
   Developer account and a registered device are required.
3. **EAS project** — `extra.eas.projectId` already exists in `app.json`;
   `getExpoPushTokenAsync({ projectId })` reads it.
4. **API** — set `EXPO_ACCESS_TOKEN` (optional but recommended), and
   `NOTIFICATION_CRON_SECRET`. Add the GitHub secrets
   `NOTIFICATION_TICK_URL` and `NOTIFICATION_CRON_SECRET`.
5. **Database** — generate the migration with
   `bun run --cwd packages/db db:generate`, then apply it once with
   `bun run --cwd packages/db db:migrate`.

Until steps 1–2 are done the app registers no token; every notification is
still recorded and readable in the inbox through `NoopPushProvider`.
