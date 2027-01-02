# Screens

Mobile app build tracker — `apps/mobile`. Screens are built in phases so design
feedback lands before everything exists. Tick the box when a screen is
implemented.

The product intent behind each screen lives in `docs/WEARLY_UI_UX_SPEC.md`.

## Phase 1 — Foundation + 5 signature screens

Proves the design language and the hero-expansion interaction end to end.

- [x] 01 Splash / onboarding — fabric-reveal brand moment (`features/splash`):
  the approved flow-mark SVG (`assets/brand/wearly-flow-mark.svg`, W + two
  leaves, geometry untouched) wipes in left→right under a background-toned
  veil, the vivid flourish settles last, then the `wearly` wordmark and the
  `WEAR / RENT / REPEAT` tagline (Satoshi — the SVG carries the mark only)
  fade/rise in. ~3s total, UI-thread only, reduced-motion collapses to a
  short fade, dark variant re-tones the gradients without touching geometry.
  Boot routing is authoritative: a live session or a device that finished
  Welcome lands on Home; only a first-run guest sees Welcome. The full
  ~3s performance plays on **every** launch — the brand moment is identical
  on the first and the hundredth open, and only the destination differs.
  The composed mark is held through the handover: the tab shell arrives with
  the native slide — Home in from the right as the splash moves out to the
  left — so the app never shows an empty background after the logo settles.
  Only a first-run guest waits for the session cookie, with a
  5s timeout that falls back to Home rather than stranding anyone.
- [x] 02 Home — magazine marketplace at `/(tabs)` (single Home; v1/v2 variants removed 2026-10-05). First paint shows a hero/rail/grid skeleton while the catalogue loads, so a cold API never reads as an empty marketplace.
- [x] 03 Search — in Discover
- [x] 04 Categories — in Discover (chip rail)
- [x] 05 Product grid — FlashList grid in Home and Discover
- [x] 06 Filters — bottom sheet
- [x] 07 Product details — hero expansion from the card
- [x] 08 Image gallery — full-bleed 3:4 hero image in product detail; header floats over it, content sheet overlaps its bottom edge with `rounded-t-5xl` (multi-frame strip removed 2026-10-06)
- [x] 11 Date selection — calendar, fixed two-day window selection; Stack header off (`headerShown: false`), in-screen row instead (outline back · centred `headingSm` "Choose dates" · mirror spacer), headline "When will you wear it?" Booked dates are grayed out (muted disc + strikethrough) and still tappable to raise the "This date is already booked" error toast without changing the range. One tap selects that day and the next (month ends roll forward); a blocked next day is refused with a toast, and selection animates with a pop.
- [x] 12 Price breakdown — in checkout
- [x] 13 Checkout — Stack header off (`headerShown: false`), in-screen row instead (outline back · centred `headingSm` "Checkout" · mirror spacer). **Superseded by the in-person review screen below**; the delivery/pickup prototype is removed with Phase 2a.
- [x] 15 Confirmation
- [x] 16 Orders / rentals — honest empty state
- [x] 18 Profile — Phase 1 complete: identity (photo + initials fallback, name,
  email), editable display name via Better Auth, profile photo add/change/remove
  via the signed-URL pipeline, full-screen photo preview over a photo-backed
  blur target (Android `BlurTargetView` + `BlurView`, tap outside or the close
  button to dismiss), saved-pieces grid,
  account and
  sign-out, account deletion, help/legal configuration hooks and app version. Progress reaches
  100% through achievable steps only. See `docs/PROFILE_PHASES.md` for Phase 2/3.

**Connective tissue, not signature screens:**

- [x] Splash → welcome personalisation (pre-auth, 3 steps: fashion moment, then 2 questions; the handover is a forward push — splash exits left, welcome slides in from the right, `slide_from_right` on the welcome route)
- [x] Bottom tab bar (Home · Discover · List · Profile)
- [x] Explain-first authentication gate (§6.1 "no forced login")
- [x] Sign in / create account — full-screen UI at `/sign-in` (Google +
  Facebook social buttons, "Create account" primary); pushed from Profile
  when browsing without an account, and from checkout when a guest tries to
  pay (replaces the AuthSheet modal)
- [x] Log In / Sign Up tabs — `/auth` with a segmented tab switch (pulled from
  the sign-in screen's "Log In" → login tab, "Create account" → signup tab);
  validated email/password fields and a swipe-to-confirm action: white
  `rounded-button` track, primary ball, the track fills `bg-primary` behind
  the ball as it travels. Switching tabs is a slide, not a swap: the active
  pill travels between the segments' measured slots and the heading + form
  enter in the direction of travel (`useSlideIn`, instant under reduced
  motion); banner row carries the Wearly lockup beside the back button, with
  the reworded semi-title headings (`features/auth`). The social pair under
  the form is Google + Facebook (Apple removed 2026-10-15 — the API
  configures only `google` and `facebook` providers; shared `FacebookGlyph`
  in `social-button.tsx`). Google uses the native Google Sign-In SDK
  (`use-google-sign-in.ts` + `@react-native-google-signin/google-signin`,
  idToken flow — no browser/redirect); Facebook still opens the system
  browser
- [x] Native component foundation in `packages/ui-native`

**Step 1 is a swipe, steps 2 and 3 are buttons.** Welcome opens on the fashion
moment — hero photograph, headline with a rotated accent pill, and a
swipe-to-continue track where the Next button used to be. The two question steps
are unchanged and stay tap-driven, because a drag gate on a screen offering four
answers is hostile. The three-dot pager marks the position; the hero photography
is a remote placeholder pending final assets. The swipe is a custom `PanResponder`
control with explicit geometry (no runtime measurement — see `DESIGN_SYSTEM.md`
§10 for why) and swipe-only costs a screen-reader user a tap path, which is
accepted on this step alone. The honest footer caption sits **below** Skip and
Next in a reserved two-line slot: choosing Women / Men / Kids can lengthen the
sentence without moving either button, and the slot stays occupied so the
footer never reads as a large empty gap. Tapping an option only highlights it;
pressing Next / Start browsing commits the displayed answer, and only going
through both primary buttons marks onboarding complete. Skip saves nothing and
leaves onboarding incomplete, so Profile shows the style steps as pending.
Welcome also re-checks the session and the completed flag on mount, so an
account holder or a finished device can never replay onboarding through a deep
link or a stale navigation stack.

**One Home.** The v1 (product-first) and v2 (story-first) variants were removed
once v3 won: v3 is the magazine marketplace at the tab root `/(tabs)` —
personalised header, search handoff to Discover, occasion-led editorial hero,
category + occasion rails, Trending / New / Looks rails, then a recommended
grid. `ROUTES.home` is `/(tabs)`; the old `homeLegacy`/`homeV2`/`homeV3` keys
and their screens are gone (git history preserves them).

**Two-card Home (2026-10-05).** Two full-bleed white cards with a `bg-muted`
gap between: header (provider photo avatar with monogram fallback, greeting,
search) rounded bottom-only, content sheet
rounded top-only. Greeting scrolls away, search stays pinned — same order,
same content, tab bar unchanged. Sheet bottom is flush: scroll container
carries no extra padding (`pb-0`), inner sheet keeps `px-5 pt-5 pb-4` so the
disclaimer ends 16px above the tab bar (2026-10-06). The pinned search is a
real field (2026-12-01): tapping opens the keyboard on Home, submitting hands
the query to Discover. The filter action opens Discover's own `FilterSheet`
on Home; its result button hands the chosen filters to Discover instead of
navigating on the icon tap. Discover itself ends on its grid: the saved-count
footer is gone, and the last row carries a 16px closing gap (`pb-4`) — the
same distance Home's sheet keeps above the tab bar.

**The `List` tab replaced the centre `+`.** Listing used to be a fixed 48px filled
circle wedged between Discover and Rentals — a button, not a destination, and the
reason the bar's tabs were not all the same width. It is now the third tab, a
hanger glyph, and `/(tabs)/list` is reached the same way as every other screen.
The bar keeps one sliding pill across all four; see `DESIGN_SYSTEM.md` §10.

## Phase 2 — The rest of the rental journey

- [ ] 09 Size selection
- [ ] 10 Availability — calendar ships in 11; this is the owner's view
- [ ] 14 Payment — **scaffolded only**: provider interface, payment state and
  honest placeholder copy exist; no money moves and the screen must say so
- [ ] 17 Tracking — out of scope while rentals are in person
- [ ] 19 Reviews — must ship as an honest empty state, never fabricated
- [ ] 20 Seller profile
- [ ] Profile completion (progressive, §6.2) — progress logic fixed in Phase 1
  (`docs/PROFILE_PHASES.md`); style answers persist on the device for guests and
  on the account (`user_preferences`) across devices, and a signed-in user who
  skipped onboarding can answer both questions from the progress panel so 100%
  is reachable. Remaining Phase 2 profile destinations are still pending.

## Phase 2a — In-person rentals

Peer-to-peer handover, no delivery. Architecture, state machine and data model
are in `docs/RENTALS_ARCHITECTURE.md`. **Infrastructure landed first** (shared
enums/contracts/pure logic, DB tables, migration); the boxes below track the
screens and endpoints, so they stay unticked until the UI ships.

**Backend (not a screen):**

- [x] Shared rental enums, contracts and pure logic in `@wearly/shared`
- [x] `rentals`, `rental_events`, `meetup_proposals`, `disputes` tables plus
  private listing coordinates and public `areaLabel`
- [x] Rental endpoints — create/list/detail, accept, decline, cancel, expiry
- [x] Meetup proposal/accept and check-in
- [x] Handover confirm (renter) / acknowledge (lender) / issues
- [x] Return, return confirmation, no-show, dispute entry
- [x] `POST /api/listings/discover` nearby ranking
- [x] Payment provider interface + placeholder implementation

**Screens:**

- [x] 13a Review request — replaces 13 Checkout; item, duration, rental cost,
  cleaning fee, total, in-person handover explanation, honest payment block
- [x] 13b Request sent / confirmation — states the lender has 48 hours and that
  nothing is charged on acceptance
- [x] 26 Discover location — opt-in explainer, one-shot foreground location,
  "Not now" fallback to all listings and area/text search; area + rounded
  distance on cards, never a pin
- [x] 27 Rental detail — status hero, counterparty, timeline, server-computed
  primary action, payment summary
- [x] 28 Meetup proposal — public place (café/mall/station/other), area, time,
  note; "never share your home address"; accept or counter-propose
- [x] 29 Handover confirmation — renter inspects, ticks item received and
  condition accepted, confirms receipt → rental active
- [x] 30 Return and completion — return due date, renter marks returned, lender
  confirms
- [x] 31 Cancel / no-show / dispute sheets — reason required, honest copy, no
  fake refund promise
- [x] 32 Rentals list — Renting/Lending switch, upcoming/active/past groups,
  capability-driven actions (replaces the current empty-state placeholder).
  Lives at the root-stack route `/rentals` (moved out of the `(tabs)` group):
  in-screen back row, no tab-bar highlight, reached from Profile → Your
  rentals, the Home rental card, Activity and the post-request confirmation.
  Session loading is a third state, so a signed-in cold start no longer flashes
  the guest view. Each role is its own query, so switching Renting → Lending
  shows card skeletons instead of a misleading empty list.
- [x] 33 Activity — attention inbox at `/activity`, reached from Profile → Your
  rentals. Derived from `GET /rentals?role=all`; every row maps to a real status
  and deep-links to `/rental/[id]`. No unread state, no new backend.
- [x] 34 Home rental card — compact contextual card shown only when a rental
  needs attention; links straight to `/rental/[id]`.

## Phase 2b — Notifications

Architecture and events: `docs/NOTIFICATIONS_ARCHITECTURE.md`. Status:
`docs/NOTIFICATIONS_PLAN.md`. These screens are real, account-backed surfaces —
never a local mock of a notification the API did not send.

- [ ] 35 Notifications inbox — `/notifications`, opened by the Home bell.
  Reverse-chronological delivered notifications, unread dot + count badge,
  relative time, empty state ("Nothing yet — rental updates will land here."),
  tap deep-links to the referenced booking/product, mark read on open,
  "Mark all read". Rows never show an event the API did not record. The inbox
  is a FlashList: rows are `px-2` cards, and a footer spacer of
  `inset.bottom + 16` guarantees the last card can scroll clear of the home
  indicator/gesture bar instead of ending underneath it.
- [ ] 36 Notification settings — `/settings/notifications`, from Profile.
  Switches use the design system's animated `Switch` (fill + thumb on the UI
  thread), not the platform control.
  Booking updates and "Ideas & reminders" switches, quiet hours, and the OS
  permission state. Explanatory copy, no dark patterns; denied permission leaves
  the rest of the app untouched.
- [ ] 37 Permission primer — a sheet shown after the first successful rental
  request, explaining booking updates, reminders and messages, with "Not now"
  and a settings route. Requesting the OS dialog never happens on cold start.

## Phase 3 — The listing flow

Two-sided marketplace. Friendly and guided, never a seller dashboard.

- [ ] 21 Add/list clothing
- [ ] 22 Upload photos — `/list/photos`: camera-only capture, one "Take photo"
  action (no gallery), up to eight shots. Each tile carries a round,
  theme-aware close chip to remove it and a "Set cover" pill on the shot that
  is not the cover
- [ ] 23 Set price
- [ ] 24 Set availability
- [ ] 25 Listing published

## Mobile — real auth (`apps/mobile`)

Phase 4 of `docs/auth-and-admin-plan.md` — replacing the prototype's fake
sign-in with Better Auth (`expoClient` + SecureStore, scheme `wearly`).

- [x] Deps: `better-auth`, `@better-auth/expo`, `expo-secure-store`,
  `expo-network` (`expo-web-browser` / `expo-linking` / `expo-constants` present)
- [x] `src/lib/auth-client.ts` — `createAuthClient` + `expoClient({ scheme: "wearly", storage: SecureStore })`
- [x] Real session — `authClient.useSession` behind the existing
  `SessionProvider` (favourites, rentals, personalise stay local state)
- [x] Login wired — `signIn.email`; sign-up wired — `signUp.email` with a
  `name` field added to `SignUpSchema` (Better Auth requires it)
- [x] Social buttons wired — Google via native Google Sign-In SDK
  (`signIn.social({ idToken })`,
  `@react-native-google-signin/google-signin`); Facebook via the
  system-browser `signIn.social` (Apple removed; no server provider)
- [x] Email verification — 6-digit code emailed by Better Auth's email-OTP
  plugin; `/verify-email?email=` shows the code form. The OTP input autofocuses
  on arrival (keyboard opens, first slot active), verifies automatically when
  the sixth digit lands, and auto-signs-in on success. Navigation to Home is
  gated on the shared session store actually reporting authenticated (with a
  "Signing you in…" state and polling), so the guest Profile UI never flashes;
  if the session still cannot be hydrated the screen keeps the user in place
  with an inline error, "Try signing in again" and "Go to Log In". Legacy
  `wearly://verify-email` links still land on the success + `?error=` states.
- [x] Post-auth navigation — after any successful sign-in (email, Google,
  Facebook) the session store is hydrated (`refetch()` awaited via
  `SessionProvider`) *before* navigating, so the destination never
  flashes the guest state while Better Auth's async `/get-session` is still
  in flight. Navigation uses `router.dismissAll()` to pop the entire
  auth stack (sign-in + auth) back to the tabs, rather than `router.back()`
  which only pops one screen and stranded the user on `/sign-in` when they
  had gone Profile → Sign-in → Auth.
- [x] Google account picker — `GoogleSignin.signOut()` is called before
  `signIn()` so the device always shows the account chooser instead of
  silently reusing the last-selected account.
- [x] Favourites — device-local JSON while a guest; merged into the account on
  sign-in (`POST /api/favourites/merge`); account screens use `GET
  /api/favourites`; sign-out empties the device copy.

## Web — auth + admin panel (`apps/web`)

Auth wiring and the admin surface live in the web app (see
`docs/auth-and-admin-plan.md` for the build checklist).

**Entry + showcase:**

- [x] Root `/` — public marketing landing page
  (`apps/web/src/features/marketing`, `WEARLY_UI_UX_SPEC.md` §7.13, `DESIGN.md`):
  "the handover" concept. Skip link, sticky hairline navigation with mobile
  menu, poster hero ("Wear it out. / Hand it back.") with two portraits, a
  rose bead on a hairline and the two-day/in-person facts strip; "One night
  deserves one dress. Not one more."; inverted ink band with "Three steps, one
  handover." on a route line with the idle bead; editorial lookbook for
  Weddings, Engagements, Parties, Celebrations and Special occasions; app panel
  using the real onboarding artwork/copy and shipped capabilities; a studio
  showcase for Timetrix (maker) and CiertoLab (partner studio) with real
  landing-page hero previews; rose closing band "Wear. Rent. Repeat." with
  Google Play CTA; footer with minimal nav, a studio credits row (Timetrix as
  maker, CiertoLab as partner studio, with outbound links) and the Google Play
  link. No Privacy/Terms/contact links until real destinations exist. Metadata,
  Open Graph/Twitter card, 1200×630 OG
  image, `MobileApplication` JSON-LD, `robots.txt`, `sitemap.xml` and SVG
  favicon.
- [x] 404 — designed `not-found` page in the landing voice ("This page has
  already been handed back.") with a way back to `/`.
- [x] Auth gate — no longer on `/`: `/sign-in` sends a signed-in visitor to
  `/admin` and `hasSessionCookie()`/`RequireSignedOut` still guard the auth
  screens
- [x] `/design-system` — showcase page (hero, featured pieces, how-it-works);
  theme toggle in the header
- [x] `/design-system/tokens` — token reference (colours, foundations,
  controls, surfaces, overlays (dialogs, tabs, toasts), states); anchor links
  from the showcase footer

**Auth (real backend, Supabase + Better Auth):**

- [x] Sign in — `/sign-in` (email + password only — OAuth buttons removed;
  `?next=` redirect; "Create one" sign-up link hidden when `next` points at
  `/admin` — admin is invite-only)
- [x] Sign up — `/sign-up` (validated email/password, first-error toast +
  inline errors); still reachable for invitees whose email has no account yet
  (invite landing links here)
- [x] Verify email — `/verify-email?email=` OTP screen: six token-styled code
  slots, outline back control, 40s resend countdown, primary verify button,
  bottom numeric keypad; success/error states preserved for legacy links
- [x] Session wiring — `authClient.useSession` on web (admin shell, invite landing);
  mobile parity still pending (Phase 4)

**Admin (`/admin`, gated by session + role):**

- [x] Admin layout — soft sidebar with rose accent (`DESIGN_SYSTEM.md` §11);
  Wearly flow-mark logo + `ADMIN PANEL` caption up top; tabs: Users, Invites,
  Design system — each with an icon. Design system opens `/design-system` in a
  new tab (`target="_blank"`, trailing external-link glyph)
- [x] Users list — `/admin/users`: search (debounced, header stays mounted and
  only the table shows a loader via `keepPreviousData`), pagination,
  include-deleted toggle, role/status badges, confirmation dialogs for soft
  delete / hard delete / restore
- [x] Admin invites — `/admin/invites`: invite-by-email form, pending list,
  revoke (super-admin only)
- [x] Invite landing — `/admin/invite/:token`: validate token; signed out →
  "Sign in to accept" plus "Create an account" (`/sign-up?next=…`) so
  new-email invitees can register; accept → role becomes `admin`
