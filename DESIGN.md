# Wearly landing page — design record

Design record for the public marketing page at `/` (`apps/web/src/features/marketing`).
It follows the existing Wearly design system; new semantic tokens are listed
below and live in `packages/design-tokens`.

## Concept card

**The Handover.** The page is the passing of one piece of clothing from one
person to the next: the hero shows two portraits joined by a travelling rose
bead, "How it works" sets the three real steps on one hairline like stops on a
handover route, and the same bead runs along the line between them.

| | |
| --- | --- |
| Anchor | Wearly's shipped flow is two days, booked in one tap, with handover and return face to face at a public meetup. Its mark is a flowing ribbon. |
| Rule system | One hairline carries the route through the page; headlines hang from the left column edge, body copy and metadata from a second line; stops are numbered in mono. |
| Motion verb | **Pass and settle.** Elements travel a short distance along the handover axis and settle on one ease-out curve. No bounce. |
| Type voice | Satoshi 500, tight and large for display; Satoshi 400 for reading; existing mono token for route stops, times and captions. |
| Palette | Warm paper `background`, soft `muted` and `secondary` sheets, `foreground` ink, and rose `primary` only for the passing bead, the Play CTA and the closing band. |
| Signature moment | The rose bead travelling the route line: a short line between the two hero portraits, and the full-width line above the three handover stops. |
| Screenshot | Oversized "Wear it out. / Hand it back." with the red-gown and peach-dress portraits on the right; the inverted three-stop route below. |
| 404 | "This page has already been handed back." |

**Swap test.** Replacing Wearly with another clothing rental or resale brand
would keep the route but lose the specific two-day window, public meetup and
two-person circulation. The concept depends on Wearly's shipped handover flow,
not on a visual style.

### Three concepts considered

| | A. The handover (picked) | B. The invitation suite | C. The 48-hour window |
| --- | --- | --- | --- |
| Territory | Process / how Wearly works | Occasion / print | Time / formal system |
| Idea | The page is a piece passing from one person to the next, stop by stop | The page is a set of engraved occasion cards | The page is split into day one and day two |
| Originality / fit / feasibility / portability | 4 / 5 / 5 / 2 | 3 / 4 / 4 / 3 | 3 / 4 / 4 / 3 |
| Result | Picked | Not used | Not used |

Steal from C only for a detail: mono labels state the two-day window in the
hero facts strip.

## Tokens and system

Colors, radii, shadows and spacing are the existing tokens. No new palette.

### Typography

| Token | Size | Weight | Tracking / leading | Use |
| --- | --- | --- | --- | --- |
| `text-editorial` (new) | 44px → 128px | 500 | -0.045em / 0.92 | Hero poster line, closing band |
| `text-editorial-md` (new) | 36px → 68px | 500 | -0.035em / 0.98 | Section statements |
| `text-heading-lg` | 24–30px | 500 | tight / 1.3 | Lookbook titles, app facts |
| `text-body-lg` | 17px | 400 | 1.65 | Lead paragraphs |
| `text-body-md` / `text-body-sm` | 15px / 14px | 400 | 1.5 | Body, captions |
| `text-label` / `text-caption` | 13px / 12px | 500 / 400 | 1.5 | Metadata |
| mono via `font-mono` | 12–13px | 400 | uppercase, tracked | Handover stop names, facts |

The two `text-editorial*` steps are fluid, web-only semantic steps added to
`packages/design-tokens/src/typography.css` and mapped in `theme.css`. Satoshi
is the only family loaded. No new weight is introduced.

### Grid and rhythm

- Inner container `max-w-7xl` with `px-page-inline`; 12-column grid on `lg`,
  single column on mobile.
- Typical columns: 1–7 text / 8–12 media, or 1–6 media / 8–12 text. Nothing
  centred.
- Vertical rhythm: hero tight at top (`pt-8` to `pt-14`), statement and
  occasions airy (`py-section` plus a step), the inverted handover band and
  closing band full-width with generous padding. Sections never use the same
  padding by accident.
- Section stops read `01 The idea`, `02 The handover`, `03 The invitations`,
  `04 The app`, `05 The studios` in mono, like stops on one route.

### Shape, surface, color roles

- Photography: `rounded-card` (24px); the onboarding artwork panel:
  `rounded-card` on `bg-accent`.
- Bands: hero/statement/occasions/footer on `bg-background` and `bg-muted`,
  handover on inverted `bg-foreground text-background`, app on `bg-secondary`,
  closing CTA on `bg-primary text-primary-foreground`. All flip with the dark
  theme through tokens; contrast is checked in both themes.
- No gradients, glass, floating cards or decorative shadows. Images sit flat
  in their frames.

### Motion

- One engine: `framer-motion` (already a dependency). No GSAP/Lenis added; the
  page has no smooth-scroll hijack, no loader. The single easing family is
  `--wearly-ease-out` = `cubic-bezier(0.16, 1, 0.3, 1)`.
- Durations: hover/focus 0.3s; entrance 0.6s; media 0.8s; loop 6–7s linear.
- One orchestrated intro in the hero: headline lines and media pass in, settle
  once. Scroll reveals are small vertical settles on headings and media only.
- Idle state: the rose bead travelling the hero line and the handover route.
  Under reduced motion the bead is not rendered, the line and static stop dots
  remain, and every reveal renders at rest.
- Hover: primary Play buttons nudge the Play glyph; nav links draw a hairline
  underline with transform; the wordmark and outline CTA lift a hairpin; the
  hero "See how it works" arrow travels. No hover is colour-only on a primary
  target. Utility footer links may change colour.
- Active states step back to rest; focus-visible uses the Wearly ring.

### Section wireframes (desktop)

```
┌──────────────────────────────────────────────────────────────┐
│ Wearly          How it works  Occasions  The app  [Play]     │  sticky hairline
├──────────────────────────────────────────────────────────────┤
│ OCCASION WEAR RENTAL                        TWO DAYS, IN PERSON│
│                                                              │
│ Wear it out.                                                 │
│        Hand it back.                                         │
│                                                              │
│ Copy + [Get it on Google Play]      ┌──────┐ ┌────┐          │
│ See how it works ↓                  │ gown │ │peach│         │
│ ─────────────────────────────       └──────┘ └────┘          │
│ Two-day window · Public meetup        ● ~~~~~~~~             │
├──────────────────────────────────────────────────────────────┤
│ bg-muted                                                     │
│ ┌──────────────┐   01 / THE IDEA                              │
│ │statement gown│   One night deserves one dress.              │
│ │              │   Not one more.                              │
│ └──────────────┘   copy + two definition rows                │
├──────────────────────────────────────────────────────────────┤
│ inverted ink band                                            │
│ 02 / THE HANDOVER                                            │
│ Three steps, one handover.                                   │
│ ●────────────●────────────●  (bead travels the hairline)     │
│ 01 Find      02 Book       03 Wear                           │
├──────────────────────────────────────────────────────────────┤
│ 03 / THE INVITATIONS                                         │
│ A look for every invitation.           copy                  │
│ ┌────────────┐                                               │
│ │ Weddings   │        ┌──────────────┐                       │
│ └────────────┘        │ Engagements  │                       │
│        ┌────────────┐ └──────────────┘                       │
│        │ Parties    │         ┌──────────────┐               │
│        └────────────┘         │ Celebrations │               │
│             ┌────────────┐    └──────────────┘               │
│             │  Special   │                                   │
├──────────────────────────────────────────────────────────────┤
│ bg-secondary                                                 │
│ ┌─────────────┐   04 / THE APP                               │
│ │ onboarding  │   The whole rental, in your pocket.          │
│ │ artwork     │   01 Find it your way                        │
│ │ + real copy │   02 Two days, one tap                       │
│ └─────────────┘   03 Meet in person  [Get it on Google Play] │
├──────────────────────────────────────────────────────────────┤
│ bg-primary                                                   │
│ Wear. Rent. Repeat.                                          │
│ Something to wear, without buying another wardrobe. [Play]   │
├──────────────────────────────────────────────────────────────┤
│ Wearly  copy   Explore / The app   © 2026 · A product by ... │
└──────────────────────────────────────────────────────────────┘
```

Mobile reflows every section to one column in reading order; the lookbook
becomes a stack of large images with titles; the route shows per-step top
rules with static stop dots, and the travelling bead stays on the desktop route
line (md and up); all tap targets stay at least 44px.

## Content rules

- Only shipped behaviour: browse by occasion, search/filter/favourites, a
  two-day window picked in one tap, in-person handover/return at a public
  meetup. No delivery, payment, ratings, counts or reviews.
- Real onboarding artwork and copy, captioned "From the Wearly app". No fake
  device frames or listings.
- One outbound product link: the Google Play listing. The studio showcase and
  footer studio row also link Timetrix (maker) and CiertoLab (partner studio)
  without turning the page into an ad. No Privacy, Terms or contact links.
- No em or en dashes in visible text; no filler verbs; no repeated sentences.

## Access and performance

- Skip link first in tab order to `#main-content`; one `h1`; ordered headings;
  header/nav/main/footer landmarks; real links and buttons.
- All imagery has descriptive alt text; decorative lines and beads are
  `aria-hidden`.
- Hero image preloaded with `fetchpriority` via `next/image` `preload`;
  below-fold images lazy with explicit dimensions and `sizes`.
- Metadata: title, description, canonical, Open Graph, Twitter card, 1200×630
  image, `MobileApplication` JSON-LD; `robots.txt` and `sitemap.xml` routes;
  SVG favicon; designed 404 with its own `h1`.
