# Sixth Route — landing page

Vite + React + TypeScript. WebGL ribbon hero, scroll motion with GSAP
ScrollTrigger + Lenis, and two [ThreeUI](https://threeui.com) effects recoloured to the brand.

```bash
npm install
npm run dev      # http://localhost:5173  (?nointro skips the opening, ?intro replays it)
npm run build    # production build in dist/
```

Pages: `/` (landing), `/contact/` (brief form), `/404.html` (mascot page; static hosts serve it
for unknown routes).

### Search indexing

Every build discovers the site's HTML pages and generates `dist/sitemap.xml` and `dist/robots.txt`.
Canonical URLs use `https://www.sixthroute.com`; the sitemap and page head tags agree on this host.
Home and Contact are currently the only indexable pages. Hash sections, query variations, the 404
page, meta redirects, `noindex` pages, and pages canonicalized elsewhere are excluded. Redirects
in `public/_redirects` and `X-Robots-Tag: noindex` rules in `public/_headers` are also respected.

To add a page, create its HTML entry (normally `page-name/index.html`) outside the source, public,
scripts, worker, dependency, and output folders. The next build includes it in the page bundle,
canonical tags, and sitemap automatically. Use a robots `noindex` meta tag to keep a page out.
The sitemap intentionally omits `lastmod` rather than publishing inaccurate modification dates.
Cloudflare may prepend its managed content signals to the generated robots.txt at the edge.

### Environment (optional)

| Variable | Effect |
| --- | --- |
| `VITE_AGENTATION_ENDPOINT` | Set to `http://localhost:4747` in `.env.development`; syncs Agentation notes to the `agentation-mcp` server. |

### Brief delivery

The contact form posts to the same-origin `/api/brief` Cloudflare Worker route. The Worker
validates the brief, limits requests to five per minute per visitor/location, and sends a plain-text
email through Resend. The recipient and sender come only from server settings; the visitor's
address is used as Reply-To. The site confirms submission only after Resend accepts the email.
Failed attempts preserve the form and reuse an idempotency key on retry to avoid duplicate emails.

Configure these server secrets in the target Cloudflare Worker environment (previews are isolated):

| Secret | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend sending key. Never use a `VITE_` variable or put it in source. |
| `RESEND_FROM_EMAIL` | Sender at a domain verified in Resend, such as `Sixth Route <briefs@sixthroute.com>`. |
| `BRIEF_TO_EMAIL` | Receiving inbox for project briefs. |

For Git-connected preview builds, add these three build settings on that preview, with
`RESEND_API_KEY` encrypted as a Secret, and use `npm run deploy:preview` as its preview command. The script passes a private
temporary secrets file to Wrangler and removes it afterward. It refuses to deploy if a value is
missing. For production, configure the same three build settings in the Production environment
and use `npm run deploy:production` as its deploy command. This uploads the server code and
secrets together, so the form never runs with missing delivery settings during promotion.

The sending domain must have Resend's verification records. This does not require changing the
domain's incoming mail routing. An accepted email is not proof of inbox delivery; check Resend's
delivery status and the receiving inbox when verifying a release.

For local development, copy `.dev.vars.example` to ignored `.dev.vars` and fill in the settings.
Run `npm run build`, then `npm run dev:worker` and `npm run dev` in separate terminals. Vite
forwards `/api` to the local Worker. `npm test` exercises validation, routing, quota protection,
provider acknowledgement, failure handling, and the server-controlled recipient without sending email.

### Agentation (dev only)

The [Agentation](https://agentation.com) toolbar appears bottom-right in `npm run dev`: click it,
click any element, write a note. It is excluded from production builds.

Notes sync to Claude Code through the `agentation` MCP server (registered for this project with
`claude mcp add agentation -- npx -y agentation-mcp server`). Claude Code starts it — and its HTTP
server on `localhost:4747` — whenever a session opens in this folder; `.env.development` points the
toolbar at it. Leave notes, then ask Claude to "check my Agentation notes"
(`agentation_get_all_pending`). Run `npx agentation-mcp doctor` if notes don't arrive. Without a
running server the toolbar still works locally — use its copy button.

**Brand rules live in [design.md](design.md)** — colours, type, logo, motion, voice, and the mobile
and touch rules (§10: tiers, phone versions of each module, performance budget, how to test on a
real phone). Read it before changing anything visual.

## Structure

| Path | What it is |
| --- | --- |
| `src/content.ts` | Every word on the page, from the client brief. Edit copy here. |
| `src/styles/tokens.css` | Design tokens (matches design.md). |
| `src/brand/` | Logo geometry traced from the Figma master, `Mark` / `Wordmark` / `Lockup`. |
| `src/ribbon/` | The hero's silk ribbon: traced outlines, sampled colours, WebGL2 renderer. |
| `src/three/` | Earlier hero scene (not currently used): the mark as a sphere with the route ribbon, plus silk ribbons (`SilkRibbon.tsx`). |
| `src/components/Loader.tsx` | Opening ribbon sequence (`src/brand/ribbons.ts`) → logo flies to the nav. |
| `src/components/*` | One component + stylesheet per section (phone/tablet variants live in the same file). |
| `src/lib/media.ts` | Layout tiers (`PHONE`, `COMPACT`, `DESKTOP`, `TOUCH`, `LANDSCAPE_PHONE`), `useMedia`, low-power check. |
| `src/pages/` + `src/entries/` | `Home`, `Contact`, `NotFound`; one entry per HTML page (`src/mount.tsx` bootstraps). |

Sections: Loader · Nav · Hero · Disciplines ticker · About + name story · Manifesto (reroutes) ·
What We Do (dial) · Featured Projects · The Sixthroute difference (ThreeUI Constellation Field) ·
Process (sticky staircase) · The Work Speaks for Itself · FAQ · Final CTA (ThreeUI Ribbon Field) · Footer.

## Before launch

- When Sangam moves to its own domain, add it as that project's `url` in content.ts (until then
  the case study has no link, on purpose).
- Confirm the "Why Sixth Route" name story copy with the client.
- Confirm the social profile URLs and Resend delivery settings. The public contact email is
  `EMAIL` in content.ts (`contact@sixthroute.com`).
- Build the Privacy Policy and Terms of Service pages (footer links point at `/privacy`, `/terms`).
- Fonts load from Google Fonts; self-host them if offline/privacy requirements apply.

## Adding a project

Add an entry to `PROJECTS` in `src/content.ts`. It appears on the home page and on `/work/`.

- `services` decides where it shows on the Work page: `creative`, `marketing`, `social`, `content`,
  `visualization`, `web`, `seo`, `strategy`. Use as many as the project really involved. The first
  project in a discipline adds its filter and its "1 project" link by itself.
- A website or app uses `shots` (two screenshots, see below). Anything else (a brand, a render, a
  campaign) uses `picture: { src: "/work/<name>.webp", alt: "…" }`: one image, 2000px wide or more, with
  the subject near the middle, because it is cropped to wide and tall frames.
- Order matters: the Work page shows the first six before "Show all", so mix the disciplines there.

## Project screenshots

The Work cards show real screenshots from `public/work/`: `<slug>-desktop.webp` (1440×900 at 1.5×,
resized to 1600 wide) and `<slug>-phone.webp` (390×844 at 2×, resized to 720 wide), taken from
each live site's home page with Playwright after a 6-second settle. Before each shot, text that
must not appear is hidden on the page: on Sangam, every line that names the city (hero line and
top bar) and the practitioner, workshop and retreat counts; on LogiqAI, the scanning description, the stats row and the feature chips.
The Sixth Route studio card is the exception: its desktop shot is the 404 page (with the mascot)
and its phone shot is the services wheel on the home page, both from www.sixthroute.com, taken
with software WebGL turned on (`--use-angle=swiftshader`).
Re-shoot them when a site changes, and keep the same file names.
