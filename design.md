# Sixth Route Design System

The single reference for the Sixth Route brand and website. Everything here comes from the Figma
file "Outstir-working" (only the frames chosen by the client) and the website brief PDF. Use this
document instead of reopening Figma. When something isn't covered here, extend this file first and
then build it.

> **Tagline:** Beyond the obvious.
> **Brand line:** Ideas. Design. Technology. On a bigger route.

---

## 1. Colour

Five colours. Nothing else is introduced. Tints are only these colours at reduced opacity.

| Token             | Hex       | Role                                                                  |
| ----------------- | --------- | --------------------------------------------------------------------- |
| `--sr-orange`     | `#FF8221` | Primary brand colour. The mark's circle, accents, CTAs, highlights.   |
| `--sr-maroon`     | `#420D0F` | The route stroke in the mark. Deep panels, text on light/orange.      |
| `--sr-cream`      | `#FFFCF4` | Light page background ("paper").                                      |
| `--sr-night`      | `#140101` | Dark page background, dark text.                                      |
| `--sr-white`      | `#FEFFFF` | Cards on cream, text on night.                                        |

> ⚠️ **Figma label mismatch.** In Figma the orange swatch is labelled `#403CD3` and the maroon
> swatch `#71FFE2`. Those are leftover placeholder labels (a blue and a mint). The real fill values,
> sampled from the swatches and the logo artwork, are **`#FF8221`** and **`#420D0F`**. Always use
> the sampled values.

### Approved tints (opacity only)

| Use                          | Value                         |
| ---------------------------- | ----------------------------- |
| Hairline on cream            | `rgba(66, 13, 15, 0.12)`      |
| Muted text on cream          | `rgba(20, 1, 1, 0.62)`        |
| Hairline on night            | `rgba(254, 255, 255, 0.10)`   |
| Muted text on night          | `rgba(254, 255, 255, 0.58)`   |
| Orange glow (halo, ambience) | `rgba(255, 130, 33, 0.35 → 0)` radial |
| Corner ember (dark poster)   | `rgba(255, 130, 33, 0.28 → 0)` radial in opposite corners |

### Pairings

- **Night + orange + white**: hero, process, CTA, footer (dark "poster" mood).
- **Cream + maroon + orange**: brand story, services, projects, FAQ (light editorial mood).
- **Orange + maroon**: process cards, the mark, orange highlight panels.
- Never put orange text on orange, or maroon text on night (contrast too low).

---

## 2. Typography

| Role         | Family          | Weight     | Notes                                                    |
| ------------ | --------------- | ---------- | -------------------------------------------------------- |
| Headings     | **Montserrat**  | 600–800    | Display sizes use letter-spacing `-0.04em`, line-height ~1.0 |
| Body         | **Urbanist**    | 400–600    | 16–20px, line-height 1.55                                |
| Eyebrow      | Montserrat      | 600        | Uppercase, 11–12px, letter-spacing `0.2em`, followed by a 24×2px orange dash |
| Tagline      | Montserrat      | 400        | Uppercase, letter-spacing `0.35em` ("BEYOND THE OBVIOUS.") |
| Wordmark     | Montserrat      | 800 + 300  | `SIXTH` heavy + `ROUTE` light, uppercase                  |

Google Fonts: `Montserrat:wght@300;400;500;600;700;800` and `Urbanist:wght@400;500;600;700`.

Type scale (fluid, clamp min → max): display `clamp(2.9rem, 7.2vw, 7.6rem)`, h2 `clamp(2.3rem, 4.8vw, 4.6rem)`,
h3 `clamp(1.25rem, 1.7vw, 1.6rem)`, lead `clamp(1.15rem, 1.5vw, 1.4rem)`, body `1.0625rem`, small `0.875rem`.
Phones use a smaller scale and a 12px floor (§10).

Highlight pattern from the board: the last line or phrase of a headline goes orange
("A full-stack creative agency **for what's next.**", "Ideas. Design. Technology. **On a bigger route.**").

---

## 3. Logo

### The mark

An orange circle (`#FF8221`) with a single maroon route stroke (`#420D0F`) that draws a "6". The
stroke is **clipped by the circle**: it runs off the top edge and leaves as a tail through the
lower-left edge. The stroke is calligraphic: thicker on the spine and the right of the bowl, thinner
across the bar.

- Master vector: `public/sixth-route-mark.svg` (viewBox `0 0 100 100`, r = 50).
- Geometry in code: `src/brand/logoData.ts`
  - `ROUTE_OUTLINE`: filled outline of the stroke.
  - `ROUTE_CENTERLINE`: centreline path (top end → tail), used for draw-on animation masks.
  - `ROUTE_POINTS` / `ROUTE_HALF_WIDTH`: sampled centreline + width, used for the 3D route.

**Construction (from the "Symmetry & Construction" frame):** base circle grid → route curve
construction → shape refinement → final mark. The guides are a circumscribed circle, 60° angle
references, and lockup proportions of mark height `1x`, wordmark width `3.6x`, clear space `0.5x`
on each side.

### Variants

| Variant         | Use                                                                            |
| --------------- | ------------------------------------------------------------------------------ |
| Flat            | Default everywhere.                                                            |
| Glow            | **Dark backgrounds only.** Soft orange halo `0 0 40px rgba(255,130,33,.55)`. Poster, hero, loader. |

### Lockups

| Lockup          | Background   | SIXTH          | ROUTE          |
| --------------- | ------------ | -------------- | -------------- |
| Horizontal dark | Night        | White, 800     | White, 300     |
| Horizontal light| Cream        | Maroon, 800    | Maroon, 300    |
| Poster / stacked| Night        | Orange, 700    | White, 300     |
| Board / light   | Cream        | Orange, 600    | Maroon, 400 (with space) |
| Co-brand        | Night        | Lockup `×` lockup, thin cross in muted white |

### Don'ts

Don't recolour the mark, outline it, rotate it, unclip the stroke, add effects other than the glow,
put the glow on light backgrounds, or set the wordmark in any other typeface.

---

## 4. Graphic language

- **The route line.** The brand's signature device: one continuous line that "takes a different
  route". Use it as an SVG path that draws on, connects things, or moves along a curve. Five
  ordinary routes in muted hairlines + one orange route = "the sixth route".
- **Orange glow / embers.** Dark compositions get a soft orange halo behind the hero object and
  ember glows in opposite corners (top-right + bottom-left), as on the poster.
- **Flowing surfaces.** Glossy orange, silk-like 3D folds lit from within on night (the
  "Ideas. Design. Technology." visual). Implemented as a shader in `SilkRibbon`.
- **Brand pattern.** A grid of square tiles, each holding a quarter circle, half circle or diagonal
  split in orange / maroon / night / cream. Implemented in `BrandPattern`.
- **Iconography.** Simple geometric icons in orange + white on night: dot grid, asterisk spark,
  arrow ↗, stacked diamonds (layers), overlapping circles, offset squares, plus, radial dashes.
  Strokes ~2px, round caps. Implemented in `Icon`.
- **Accent dash.** A 24×2px orange dash under eyebrows and after short statements.

## 5. UI components

- **Primary button:** pill, cream/white fill, night text, ends in a 44px orange circle holding a
  `→` arrow ("Let's Talk" on the phone mockup; 36px in the nav). On hover the circle expands to
  fill the pill **behind** the label and arrow (the circle is the button's `::before`), so text never
  disappears. Orange variant: night circle, label turns cream on hover.
- **Secondary button:** pill, 1px hairline border, text + `↗`.
- **Cursor (route trail):** on a mouse that can hover, the system cursor is replaced by a 12px
  orange head that draws a short orange route line behind it. The tail is deliberately short (about
  180ms, tapering from 4.5px to a hairline; `TRAIL_MS` in `src/lib/routeCursor.ts`): a comet, not a
  ribbon, and capped at about 90px so a fast flick never draws a long streak. Over anything clickable (links, buttons, tabs, the dial, the opening) the head swells into
  a 28px ring with a faint orange fill; on press it tightens. A hairline night outline keeps it
  readable on orange surfaces. Over text entry (inputs, textareas, selects) the head and trail step
  aside and the system cursor returns, so the caret is never hidden. Not mounted on touch screens
  (`hover: none`) or with `prefers-reduced-motion`. Colour comes from `--sr-orange-rgb`; no new
  colours. Styles in `src/styles/cursor.css`.
- **Radius:** swatches and cards 14px. Large media cards 22px. Pills fully rounded.
- **Cards on cream:** white fill, hairline border, no heavy shadows.
- **Section header:** eyebrow + dash, then heading (left) and an intro paragraph aligned to the
  right column on desktop.

## 6. Layout

- Max content width 1320px, gutters `clamp(20px, 4vw, 56px)`.
- Three tiers: phone ≤ 600px, tablet 601–1024px, desktop ≥ 1025px (§10). Sections stack to one
  column on compact screens; About and Proof stay two columns on tablets.
- Section padding `clamp(96px, 12vw, 180px)` vertical (`72px` on phones).
- Dark and light sections alternate for rhythm (night hero → cream story → cream services →
  cream projects → night process → cream FAQ → night CTA + footer).

## 7. Motion

| Token          | Value                              | Use                              |
| -------------- | ---------------------------------- | -------------------------------- |
| `--ease-out`   | `cubic-bezier(0.16, 1, 0.3, 1)`    | Reveals, entrances               |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)`   | Transforms, morphs, FLIP moves   |
| Fast / base / slow | 240ms / 600ms / 1200ms         |                                  |

Signature animations (desktop; on phones and tablets several take a different form, see §10):

1. **Opening (loader) — ribbons, no construction lines.** Each ribbon is anchored to a screen edge
   and unrolls from it. An orange ribbon unrolls from the **left edge** and threads the 6 tail-first
   (tail → bar → loop → spine → off the top); once the 6 is drawn its tail lets go of the edge and
   slides in. A wider ribbon unrolls from the **bottom edge**, runs one full lap exactly on the rim
   (so its outline is the logo's own circle, r = 50) and then coils inward to fill the disc, while
   the 6 darkens to maroon. A circular trim tucks the ribbon ends into the circle (as the logo
   clips its stroke), the exact mark crossfades in and glows, the wordmark rises, and the lockup
   FLIPs to the top-left nav slot as the night curtain dissolves. Edges are computed from the
   viewport, so this works on any screen. Geometry: `src/brand/ribbons.ts`.
2. **Hero silk ribbon.** Two halves of one ribbon frame the headline: a maroon wave from the left edge
   that thins into a glowing edge, and a loop on the right that turns from maroon to lit orange, pinches
   and trails off behind the copy. It unrolls once when the opening hands over (2.8s), then drifts in
   one slow swell (cycles of about 15–22s) while a soft sheen travels along it. It is drawn as folded surfaces
   traced from the approved artwork: outlines in `src/ribbon/shape.ts`, colours sampled from the same
   artwork in `src/ribbon/shades.ts`, a small WebGL2 renderer in `src/ribbon/renderer.ts`, and its
   placement on the page in `src/components/HeroRibbon.tsx`. It stops while off screen; with reduced
   motion it is a still. Below 1280px, where the copy reaches
   over the orange tail, the tail is dimmed so the words stay clear.
3. **Manifesto as linked pairs.** A pinned scene: the premise "What if we took a different route?"
   comes up as the section slides in (once about a quarter of it is on screen), the first pair is
   already drawing by the time it pins, so it never opens on a blank screen, and the premise stays
   up while six "Let's make X → Y" pairs take the stage. For each, one orange route
   underlines the first word, U-turns round its end and underlines the second right-to-left as it
   rises in orange — joining the two. Both words matter: nothing is crossed out or dimmed. Finale: "something we create." is underlined out to the glowing mark, then
   the closers and "Welcome to Sixthroute."
4. **What We Do as a dial.** The brand circle cut into eight segments around the mark. The dial
   turns so the active discipline meets an orange pointer (and pops out, orange); the panel shows
   number, title, description and service chips; a legend lists all eight as tabs. It comes alive
   as soon as the dial is on screen — one full greeting spin, then it auto-advances every ~3.6s
   (a thin timer ring shows it). Pauses only while the pointer is over the dial or its legend;
   arrow keys work.
5. **Process:** four orange cards in a staircase. Each is `position: sticky` and locks into a row as
   you scroll (the marketinglab.framer.ai pattern). The header stays pinned above them while the
   window is tall enough for it and a whole card; on a shorter one (below about 800px, such as a
   Windows laptop with browser bars and 125% scaling) it scrolls away and the cards lock just
   under the nav at full height, so they are never cut off at the bottom (`ProcessStaircase`).
6. **Footer:** columns fade up in a left-to-right stagger, and the giant `SIXTHROUTE` wordmark
   rises from behind the bottom edge with an orange-to-night gradient.
7. **Page changes:** every page paints night first (inline style in each HTML file) and
   cross-document view transitions fade between pages — never a white flash.

Always honour `prefers-reduced-motion`: skip the loader, show final states, and disable
scroll-scrubbing.

**Content first, animation second.** Scroll animations never gate content, and they play once.

- Until someone scrolls, every section is in its finished state: all text visible, the name-story
  map drawn, the process route lit, the footer wordmark risen, and the manifesto shown as plain
  lines (the pinned scene is tall and empty until it plays). A crawler, a full-page screenshot, a
  printout or a reader that never scrolls sees everything.
- The first scroll "arms" the page (`html.is-armed`, `src/lib/motion.ts`). From then on content
  below the fold waits to be scrolled into view, animates in once and stays. A link with a `#hash`
  arms it from the start, so the jump lands on the final layout.
- Because the page grows when it arms and shrinks as pinned scenes fold, an in-page link never scrolls
  a distance measured at the click. It glides towards the section itself and corrects its course on the
  way (`aim` / `keepAim` in `src/lib/motion.ts`). The tap also arms the page before the glide sets off. Use a plain `href="#section"` link and it is handled.
- Nothing is undone on the way back up. `[data-reveal]` elements never fade out again, and every
  scrubbed scene uses `scrubOnce`, which follows the scroll forward only (scrolling up leaves it
  where it got to; landing past it jumps to its finished state). That includes the pinned manifesto
  and the process route.
- Not covered, because they are controls rather than entrances: the projects row and its preview, the dial, and the nav and thumb-CTA states.

**Pinned scroll budget.** A pinned scene costs scroll the visitor has to cover, so each is kept
short. The Manifesto is 44svh per beat plus one screen (40svh on tablets), the name story is
200svh (170svh on tablets), and the Process staircase starts each card 0.6 of a card below the last
(`--step`) with a 24svh hold at the end. That brings the home page from about 23 screens to about
19 on desktop. The scrub maps the same animation onto less scroll, so when a scene's length
changes, check that its beats still read at the new pace.

## 8. Voice & copy

Confident, curious, short sentences. Contrast pairs ("The ordinary innovative. The static dynamic.").

**Manifesto (Figma "Writing" frame):**
What if we took a different route? / Let's make ideas meaningful. / Experiences accessible. /
Possibilities limitless. / Let's make the unexpected official. / The ordinary innovative. /
The static dynamic. / And the future… something we create. / Different thinking. /
A better direction. / This is just the beginning. / Welcome to Sixthroute.

**Name story (site copy, written from the brand line; confirm with the client):** most problems
have five obvious routes: the safe one, the familiar one, the expected one, the copied one, the
trending one. Sixth Route exists for the one nobody has taken yet.

Testimonials: none are published until real ones exist (the brief rules out fabricated quotes).
Use the proof-based "The Work Speaks for Itself" block instead.

## 9. Pages

Multi-page site (Vite): `index.html` (landing), `work/index.html` (`/work/`), `contact/index.html` (`/contact/`), `404.html`
(served by static hosts for unknown routes). All pages share the nav, footer and these tokens.
In-page anchors from other pages go to `/#section`; arriving with a hash skips the opening animation.

### Contact Us (`/contact/`)

- Night hero band ("Have a vision? **Let's give it direction.**") with an orange route line that
  draws across it and drops into the form card, which overlaps the band's bottom edge.
- Left column: "What happens next" (3 steps), email, social pills. Right column: the brief form.
  On phones the steps become a strip above the form and a "Send brief" bar stays within reach (§10).
- **The form is a route:** three numbered nodes (01 About you · 02 Your project · 03 Send). A
  section's node fills orange and its stretch of line draws down once that section is valid.
- Fields: cream input fill, 12px radius, orange focus ring `0 0 0 4px rgba(255,130,33,.18)`.
  Choices are pill chips (night fill + orange dot when selected). Errors are maroon, specific and
  calm ("Enter an email address like name@company.com.").
- **Four boxes in a 2×2 grid:** name and work email, then business or website and phone number
  (stacked on phones). The phone number is optional and carries one short line under it ("Helps us
  reach you faster. We'll never spam you, we promise."). It is checked only when filled in (7–15
  digits, optional leading "+") and reaches the team in the brief email as `Phone:`.
- Submit: posts JSON to `VITE_FORM_ENDPOINT` when set; otherwise opens the visitor's email app
  with the brief pre-filled, and says so honestly in the success state.

### Work & Services (`/work/`)

One page for what we do and the work that shows it. `src/pages/Work.tsx`, copy in `WORK_PAGE`.

- **Hero: the wall.** The eight disciplines as brand-pattern tiles (icon and name) between four plain
  pattern tiles, which take a slow quarter turn now and then. A tile goes to its service further down,
  and that row lights up for a moment. Each discipline keeps its tile colour down the page (`TONES`).
- **Work: the gallery.** Filters, then a wide card, pairs that lean left and right in turn (7/5, 5/7), and
  wide again. A project left without a partner takes the full width, so no filter leaves a hole. The name
  and tags sit under the picture, never on it. Six show first, then "Show all N projects". Cards open the
  same case study as on the home page. `/work/?show=<service>#work` opens on a filter.
- **Never an empty shelf.** A discipline joins the filters when one project is tagged with it
  (`services` in `PROJECTS`). While all the work is from one discipline, its name stands alone as a
  label, with no "All work" and nothing to press. Until a discipline has work, its row in the services
  list says "Ask us about it"; after that it shows small pictures and "N projects", which filters the
  gallery. Never publish sample projects.
- **Services: the ledger.** Eight full-width rows on night; orange fills a row from the left on hover.
- **Ways to work with us:** one tile beside all eight joined up.
- **Phones:** the filters become one dark "Show" picker (the phone's own list), the gallery is the home
  page's deck (`DeckCards`), and each service is a poster-size tile in its wall colour. Tablets: two
  tiles across.

### 404 + mascot "Route"

- Giant `4 [Route] 4` in cream Montserrat 800 on night, embers in opposite corners.
- **Route the mascot is the mark itself**: the loop of the 6 is its face (cream eyes with night
  pupils at `(51,63)` and `(69,63)`, small maroon "o" mouth), maroon feet, a soft shine. A dashed
  orange route curls into a question mark above its head.
- Behaviour: idle bob, blink every ~4.6s, pupils follow the cursor (on touch screens: the last tap,
  plus an idle glance). Hovering or focusing a way out
  (Back to Home, Start a Project, popular routes) makes it smile, blush and hop, and the question
  mark disappears.
- Copy: "This route doesn't go anywhere." + what happened and what to do, never an apology.
- The companion (below) stands at the bottom right as a second character. This artwork stays as it is.

### Companion: the robot mascot

The white robot with the orange scarf, headphones and backpack. It keeps visitors company; it is never
placed as a picture in a layout. It uses the original artwork (front, right, back and left views) cut
into parts and moved like a puppet, with the expressions drawn on the visor. The artwork's own oranges
are kept; its bubble uses the site's colours and fonts.

| Place | Where it is | What it does |
| ----- | ----------- | ------------ |
| Home | Peeks up at the bottom right. In the FAQ (desktop) it stands in the empty left column | Says hello, then one line per section the first time the visitor comes to rest there (name story, services, process, FAQ, final CTA). Also reacts to what the visitor does (below) |
| Work | As on the home page | The same greetings and reactions: services, projects, the end of the page |
| 404 | Stands at the bottom right | "Got misplaced?", the seventh-route joke, then offers the way back. Cheers when a way out is hovered or focused |
| Contact | Stands on the form card's top edge (phones: peeks over it) | Looks at the field in use, greets by first name, points out errors, celebrates a sent brief |

- **Reacting (home):** 25 s in Services, or four disciplines tried on the dial, and it offers to help choose
  (one of the two per visit). 14 s in Work with nothing opened, and it says the projects open. After closing
  the first, third and last project it says something different each time. At the bottom of the page it
  invites them to start, or points back to Work if they got there within 40 s without opening a project. Time
  only counts while they are looking, and it waits 8 s after any line before remarking on time spent.
- **Tapping:** one tap answers according to the part touched (head, headphones, scarf, backpack, feet,
  belly). Quick repeated taps wind it up step by step, ending in lying down and hiding. Each place has
  its own sequence. Dragging sideways turns it round.
- **Turning:** there are only four drawings, so it steps round one view at a time: a short hop, eyes
  leading, a quick sideways blur. Never squash it flat or fade between views.
- **Nothing is cropped.** Only peeking and hiding take it below an edge. Leave room for the raised arm.
- **Manners:** each line is said once per visit, and × keeps it quiet for the rest of the visit (it
  still answers taps). It moves out of the way of the phone's dial wheel, waits while the phone CTA is
  showing (except after a case study closes, when it stands beside it), never covers a form field, and
  stands to the left of the project arrows and last card in Work. Not on the legal pages.
- **Phones:** smaller, and its bubble has no buttons (one CTA at a time).
- **Reduced motion:** it stands still and only its face and words change.
- **Cost:** loads after the page has finished (about 11 KB of code, 360 KB of artwork), not at all with
  data saver on. If any artwork fails to load it doesn't appear.
- **Voice:** cheeky, helpful, one or two short sentences. All lines are in `src/companion/lines.ts`.

## 10. Mobile and touch

A phone is narrow, held in one hand and driven by a thumb, so the site doesn't squeeze the desktop
layouts onto it. Several modules have their own phone version: same idea, same brand parts, a
different form. (The working plan and its history: `docs/mobile-plan.md`.)

**Rules for anything new:**

- One idea per screen, and make it fill the screen: the phone should land as hard as the desktop. A
  section that is only a heading and a list is not finished.
- No two neighbouring sections share a form (list, deck, pinned drawing, fan…).
- Vertical scroll drives the story. A sideways swipe may turn a control (the wheel); it never
  hides content off to the side.
- Pin only where the scroll animation is the content, and fold the pin away once it has played
  (`foldWhenPast`). On touch screens the fold waits until the page is at rest with no finger down.
  A finished animation never leaves its scroll distance, or a trail of its steps, behind.
  Nothing pins on a phone on its side.
- Every hover effect has a touch equivalent. No effect may depend on a cursor.
- A "Start a Project" button is always within reach, but only one is on screen at a time.
- Only the brand parts in this document. Phones get no new colours, type or shapes.

### Tiers

| Tier | Query | What it gets |
| --- | --- | --- |
| Phone | `(max-width: 600px)` | The phone version of every module (table below). |
| Tablet | 601–1024px | The touch modules: project index (preview and list side by side), route timeline, wheel. About and Proof keep two columns, the Sixthroute difference three. |
| Desktop | `(min-width: 1025px)` | The layouts described in §7. |
| Touch | `(hover: none)` | Press states and 44px tap areas, at any width. |
| Phone on its side | `(orientation: landscape) and (max-height: 500px) and (hover: none)` | No pins: the name-story map is shown fully drawn, the manifesto is the list. |

CSS can't read custom properties inside `@media`, so stylesheets repeat these exact values. In
code, use `src/lib/media.ts`: `PHONE`, `COMPACT` (≤ 1024px), `DESKTOP`, `TOUCH`, `LANDSCAPE_PHONE`
and the `useMedia()` hook. A module that changes *structure* renders a separate variant chosen with
`useMedia` (for example `Manifesto` → `ManifestoScene`, or `ManifestoList` on a phone on its side). A module that only
changes *layout* stays in CSS.

### Sizing

- **Viewport units.** Pinned and sticky heights use `svh`, the menu and sheets use `dvh`. Never use
  `vh`: it changes as the iOS address bar shows and hides, and pinned sections jump.
  `ScrollTrigger.config({ ignoreMobileResize: true })` is set in `src/lib/motion.ts`.
- **Type on phones** (overridden in `tokens.css`): display `clamp(2.4rem, 11.5vw, 3.2rem)`, h2
  `clamp(2rem, 9vw, 2.6rem)`, lead `1.05rem`, body `1rem`, eyebrow `0.75rem` with `0.16em`
  tracking. Nothing is smaller than 12px: tiny labels use `max(<size>, var(--fs-floor))`, and
  `--fs-floor` is `0.75rem` on phones and `0` elsewhere.
- **Tap targets.** At least 44px tall. Small inline links get an invisible hit area (`.tap`, or
  `.text-link`'s `::after`) so their visible size doesn't change. Footer links are full 44px rows.
- **Spacing.** Section padding is `72px` on phones.
- **Safe areas.** Anything fixed to the bottom edge adds `env(safe-area-inset-bottom)`.

### Touch behaviour

- Hover effects live inside `@media (hover: hover)`. Touch gets the same effect on `:active` while
  the finger is down: the button fill, the card "+", proof rows. iOS only applies `:active` once a
  touch listener exists, so `src/mount.tsx` registers an empty one.
- Effects that follow the cursor ignore touch pointers. For example, a pointer tilt would otherwise
  freeze wherever the last tap landed.
- **Thumb CTA** (`ThumbCta`, phones, home page): a floating orange "Start a Project" pill at the
  bottom centre. It steps aside whenever another contact CTA is visible
  (`a.btn[href="/contact/"]`, the last project card or row), the closing CTA section or the footer
  is on screen, or anything marked `data-thumb-clear` is. That attribute is for controls that live
  at the bottom edge themselves, like the wheel. The menu sheet and dialogs sit above it. It also
  tucks away while the page is scrolled down, and comes back on scrolling up or after 1.3 s of rest;
  the mascot ducks with it (`html.is-reading`) unless it is speaking.
- **Contact "Send brief" bar** (phones): the same pill, shown while the form is on screen and its own
  send button isn't. It hides while a text field is focused, so it never sits over the keyboard.

### Menu (compact screens)

Full-screen night sheet: numbered links `01`–`06` (Montserrat 700, line-height 1.15), the orange
CTA, then the email and social pills.

- On phones the social links are round 44px icon buttons (Instagram, LinkedIn, Behance, X, WhatsApp) here, in
  the footer and on the contact page. The name stays as the accessible name and tooltip; tablets and
  desktop keep the names, and a network with no glyph keeps its text (`SocialLink`, `lib/social.ts`).
- The links start right under the bar. The contact row (email, socials) drops to the bottom of the
  screen when there's room (`margin-top: auto` on that row), and the sheet scrolls when there isn't.
- Never bottom-align the whole sheet with `justify-content: flex-end`. On real phones the browser's
  own bars take height that DevTools doesn't show, so the menu overflowed, and flex-end pushed the
  overflow up under the logo, out of reach. When it did fit, bottom-aligning left an empty band
  under the logo.
- While the menu is open the bar gets a solid night backing, so a scrolled menu passes cleanly
  under it.
- It locks the page (Lenis too), closes on Escape, and is hidden once the window is wider than
  1024px.
- Links restart Lenis *before* their anchor scroll starts. A restart from the effect cleanup would
  cancel that scroll.

### The modules on phones

| Module | On a phone | Tablet / on its side |
| --- | --- | --- |
| Opening | Same ribbon sequence. The mark draws at 40% of the screen width (30% of the shorter side on desktop), "Tap to skip", runs 12% faster. Plays once per tab on every device (`?intro` replays it, `?nointro` skips it). | Same as desktop. |
| Hero | One centred stack: eyebrow, headline, intro line, one CTA, "Explore our work" as a quiet text cue. The ribbon's loop hangs above the copy, between the nav and the eyebrow, and the wave runs along the bottom edge; both shrink on short screens. | Same as desktop, with the ribbon's tail dimmed. |
| About | Headline and lead. The rest ("More about how we work") opens in a fold that also holds the hero's intro line. | Two columns on tablets. |
| Name story | **The stack** (`StoryStack`). Pinned, about 1.9 screens: the five obvious routes drop onto each other as cards (Safe, Familiar, Expected, Copied, Trending), each a deeper maroon tint over cream and a degree or two off straight. The sixth comes up over them and fills the screen in orange: "We take the sixth.", the last lines of the story, and one thick maroon route looping off the edge. Once played it folds to the orange screen. The thumb CTA steps aside. Under 700px tall the number and word share a line. | Tablet: copy above the wide map, pinned as on desktop. On its side: the map fully drawn beside the copy. |
| Manifesto | **The same pinned scene as desktop**, one pair at a time, with bigger words, a deeper drop between them for the route's U-turn, and shorter beats (32svh each). Once played it folds to one screen showing the finale. The thumb CTA steps aside while it is on screen; the mascot only peeks. | Tablet: the pinned scene. On its side: the reroute list, nothing sticky. |
| What We Do | **The wheel's own screen.** After the heading, a pinned screen: the discipline on top (title and chips; the sentence that repeats the chips is left out), a row of 8 dots, and the wheel (width `min(150vw, 118svh)`) filling the rest down to the bottom edge, pointer at 12 o'clock. The scroll turns it, one discipline a beat (230svh in all), then it folds to one screen and goes back to turning by itself. A sideways swipe or a tap on a segment still turns it at any time. The dots are the tab list for keyboard and screen readers. | Tablets: the wheel without the pin, half off the bottom edge, turned by swipe and auto-advance. |
| Featured projects | **The deck** (`ProjectDeck`). One tall picture card per project (almost the full screen), the real screenshots on the project's own colour with the title over the foot. Each holds under the nav while the next slides over it and it eases back. Tap a card for its case study, which opens as a **bottom sheet** (92dvh, handle on top). Drag it down past 120px, or flick it, to close. | Tablets: the index, preview and list side by side; the case study is the centred dialog. |
| Sixthroute difference | **The tangle** (`OneLine`). Large left-aligned headline, then three orange threads knotted together that leave as one line down the left edge, joining the three points. It draws with the scroll. No WebGL constellation. | Three columns on tablets, with the constellation. |
| Process | **One drawing** (`ProcessDrawing`). Pinned, 260svh: the same six points are found, planned, routed and launched off the page while the step doing it opens in the list below. Folds to one screen after it has played; tapping a step then goes back to it. | Tablets get the route timeline: one orange line down the page, a node lighting per step. |
| Proof | **The fan.** Large headline, three real client sites fanned out as phones (they spread as they arrive), and the three links as pills over their feet, titles only. | Two columns on tablets. |
| FAQ | A two-line heading (the accent sentence becomes a smaller line under it). The first four questions show, then "Show all 8 questions"; the rest stay in the page. "Ask us directly" comes after the list. One answer is open at a time, and all start closed (desktop and tablets open the first). | Single column. |
| Final CTA | Unchanged. The ribbon field ignores the pointer on touch screens. | Same. |
| Footer | Link groups as closed accordions (52px headers, orange "+"), Social as a row of round icon buttons. The rising wordmark stays. | Three columns on tablets. |
| Contact | "What happens next" becomes a three-step strip in the hero, just above the form; the full list is dropped. The "Send brief" bar is described above. Fields carry `autocomplete`, `inputmode` and "next" keyboard hints. | Same as desktop. |
| 404 | The mascot's eyes follow the last tap and glance somewhere new after a few quiet seconds. | Same. |

Reduced motion: every phone variant shows its finished state. The stack is laid out with the orange card below it, every pair is
shown, every timeline node is lit.

### Performance budget (phones)

- **Hero ribbon:** one static mesh moved in the vertex shader, two draw calls a frame, no Three.js. Pixel
  ratio ≤ 1.75 (2 on desktop).
- **ThreeUI effects** mount only while near the viewport (`BrandTint`). The constellation isn't
  loaded on phones.
- **No WebGL2:** the hero shows its copy on plain night; the ribbon is decoration only.

### Testing on phones

- DevTools device mode doesn't include the browser's own bars, so real phones have less height
  (about 412×780 visible on a typical Android phone). Check anything full-screen (menu, sheets,
  one-screen sections) at 412×780, 412×720, 390×664, 360×620 and on its side at 844×360.
- Anything sticky under the see-through nav bar needs a strip of section colour above it (as in the
  project index and the manifesto), or content scrolled past it shows behind the bar.
- Every pushed branch builds a Cloudflare preview at
  `https://<branch>-sixth-route.sixthroute1.workers.dev` (slashes become dashes, e.g.
  `mobile-redesign`). Open it on a real iPhone and Android phone before merging.
- Measured length of the phone home page at 390×844: 22.4 screens before the mobile work,
  13.3 after. The staged versions (stack, manifesto, wheel, deck, drawing) trade some of that back: about
  25 on the first way down, shorter once the played scenes have folded.

---

## 11. Landing page map

1. Loader → 2. Nav (logo, Home, Services, Work, About, FAQ, Contact, "Start a Project") →
3. Hero ("The future doesn't follow a route. It creates one.") → 4. Brand intro + name story +
manifesto → 5. Capabilities (eight disciplines) → 6. Featured projects ("Ideas in action.") →
7. The Sixthroute difference ("Less juggling. More connected thinking.") → 8. Process (4 sticky cards) →
9. The Work Speaks for Itself → 10. FAQ (8 questions) → 11. Final CTA
("Have a Vision? Let's Give It Direction.") → 12. Footer.

## 12. Where it lives in code

- Tokens: `src/styles/tokens.css` (CSS custom properties matching this document, phone overrides
  at the end).
- Layout tiers and device checks: `src/lib/media.ts` (`useMedia`, `prefersLowPower`).
- Logo geometry: `src/brand/logoData.ts`. React mark and lockup: `src/brand/Logo.tsx`.
- Content: `src/content.ts` (all copy from the brief in one place).
- Pages: `src/pages/` (`Home`, `Work`, `Contact`, `NotFound`); form `src/components/BriefForm.tsx`;
  404 mascot `src/components/Mascot.tsx`.
- Companion: `src/components/Companion.tsx` loads `src/companion/`: `companion.ts` (behaviour),
  `lines.ts` (everything it says), `moves.ts` (movements), `puppet.ts` and `face.ts` (drawing).
  Artwork in `public/mascot/`.
- Cursor: `src/lib/routeCursor.ts` (mounted from `src/mount.tsx`) and `src/styles/cursor.css`.
- Phone-only pieces: `ThumbCta.tsx` (thumb button).
  Phone and tablet module variants live beside their
  desktop versions in the same file (`ManifestoList`, `ProjectIndex`, `ProcessTimeline`, the wheel in
  `Capabilities`), or in their own (`StoryStack.tsx`, the phone name story).
