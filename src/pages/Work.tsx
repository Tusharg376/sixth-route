import { useEffect, useMemo, useState } from "react";
import { BrandPattern } from "../components/BrandPattern";
import { CaseDialog } from "../components/CaseDialog";
import { Companion } from "../components/Companion";
import { DeckCards } from "../components/DeckCards";
import { FinalCta } from "../components/FinalCta";
import { Footer } from "../components/Footer";
import { ArrowRight, ArrowUpRight, Icon } from "../components/Icon";
import { Nav } from "../components/Nav";
import { ProjectVisual } from "../components/ProjectVisual";
import { ThumbCta } from "../components/ThumbCta";
import { CAPABILITIES, CONTACT_HREF, PROJECTS, WORK_PAGE as W, type Project, type ServiceSlug } from "../content";
import { matches, PHONE, useMedia } from "../lib/media";
import { getLenis, glideTo, ScrollTrigger, useReveal, useSmoothScroll } from "../lib/motion";
import "@designcodeio/threeui/style.css";
import "./work.css";

type Filter = ServiceSlug | "all";

const num = (i: number) => String(i + 1).padStart(2, "0");
const plural = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;
const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` });

const madeWith = (slug: ServiceSlug) => PROJECTS.filter((p) => p.services.includes(slug));
/** A discipline joins the filters as soon as one project is tagged with it, so none is ever empty. */
const FILTERS = CAPABILITIES.filter((c) => madeWith(c.slug).length > 0);
/** While every project is from one discipline, "All work" would only repeat it: that discipline stands alone. */
const DEFAULT: Filter = FILTERS.length === 1 ? FILTERS[0].slug : "all";

/** Projects shown before "Show all". One or two over the limit are simply shown. */
const LIMIT = 6;

/** /work/?show=visualization opens on that discipline. */
function readFilter(): Filter {
  const asked = new URLSearchParams(window.location.search).get("show");
  return FILTERS.find((c) => c.slug === asked)?.slug ?? DEFAULT;
}

/** Lights a service's row for a moment, so arriving from a link shows which one it meant. */
function pointOut(row: HTMLElement | null) {
  if (!row?.matches(".serv__row")) return;
  row.classList.add("is-called");
  window.setTimeout(() => row.classList.remove("is-called"), 2600);
}

export default function Work() {
  useSmoothScroll();
  useReveal();
  const [filter, setFilter] = useState(readFilter);

  // A link straight to a section or a service (/work/#seo): the browser looked for it before the
  // page rendered, so land on it now.
  useEffect(() => {
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
      if (!target) return;
      pointOut(target);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { offset: target.matches("section") && !matches(PHONE) ? 0 : -96, immediate: true });
      else target.scrollIntoView();
    });
  }, []);

  /** From the services list: filter the gallery, then go up to it. */
  const show = (slug: ServiceSlug) => {
    pick(slug);
    // The gallery above changes height and the browser shifts the page to make up for it, which
    // would cancel a glide already under way. Set off once that has happened.
    requestAnimationFrame(() => requestAnimationFrame(() => glideTo(document.getElementById("work"))));
  };

  const pick = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === DEFAULT) url.searchParams.delete("show");
    else url.searchParams.set("show", next);
    url.hash = "work"; // so the address, if copied, opens on the gallery
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav ready />
      <main id="main">
        <WorkHero />
        <Gallery filter={filter} onFilter={pick} />
        <Services onShow={show} />
        <Hire />
        <FinalCta />
      </main>
      <Footer />
      <ThumbCta />
      <Companion place="home" />
    </>
  );
}

/* ---------- Hero: the eight disciplines as a wall of brand tiles ---------- */

type Tone = "orange" | "maroon" | "cream" | "night";
const O = "var(--sr-orange)";
const M = "var(--sr-maroon)";
const C = "var(--sr-cream)";

/** Each discipline keeps its colour from the hero wall to its tile further down (phones, tablets). */
const TONES: Tone[] = ["orange", "cream", "maroon", "night", "orange", "cream", "maroon", "orange"];

type Shape = NonNullable<Parameters<typeof BrandPattern>[0]["tiles"]>[number][number];
/** The wall, in reading order: a number is a discipline, the rest are plain pattern tiles. */
const WALL: (number | Shape)[] = [
  0,
  ["leaf", M, O, 0],
  1,
  2,
  3,
  4,
  ["quarter", O, M, 90],
  5,
  ["half", C, O, 0],
  6,
  7,
  ["quarter", M, C, 180],
];

function WorkHero() {
  return (
    <section id="top" className="wk-hero on-dark" data-nav="dark">
      <div className="wk-hero__ember" />
      <div className="wrap wk-hero__inner">
        <div className="wk-hero__copy">
          <p className="eyebrow wk-rise">{W.eyebrow}</p>
          <h1 className="wk-hero__title wk-rise" style={{ ["--d" as string]: 1 }}>
            {W.headline} <span className="accent">{W.accent}</span>
          </h1>
          <p className="wk-hero__body wk-rise" style={{ ["--d" as string]: 2 }}>
            {W.body}
          </p>
          <div className="wk-hero__actions wk-rise" style={{ ["--d" as string]: 3 }}>
            <a href="#work" className="btn btn--orange">
              <span className="btn__label">{W.primary}</span>
              <span className="btn__dot">
                <ArrowRight />
              </span>
            </a>
            <a href="#services" className="btn btn--ghost">
              {W.secondary}
            </a>
          </div>
        </div>

        <ul className="wall" aria-label="Our services" data-thumb-clear>
          {WALL.map((tile, i) =>
            typeof tile === "number" ? (
              <li key={i} className={`wall__tile tone--${TONES[tile]}`} style={{ ["--i" as string]: i }}>
                <a href={`#${CAPABILITIES[tile].slug}`} onClick={() => pointOut(document.getElementById(CAPABILITIES[tile].slug))}>
                  <Icon name={CAPABILITIES[tile].icon} size={40} />
                  <span>{CAPABILITIES[tile].title}</span>
                </a>
              </li>
            ) : (
              <li key={i} className="wall__tile wall__tile--shape" style={{ ["--i" as string]: i }} aria-hidden="true">
                <svg viewBox="0 0 100 100">
                  <BrandPattern tiles={[[tile]]} />
                </svg>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}

/* ---------- The work ---------- */

type Size = "wide" | "half" | "more" | "less";

/**
 * Wide card, then pairs that lean left and right in turn, then wide again. A project left without
 * a partner takes the full width, so there is never a hole, whatever the filter.
 */
function sizes(n: number): Size[] {
  if (n === 2) return ["half", "half"];
  const out: Size[] = [];
  const rows: Size[][] = [["wide"], ["more", "less"], ["less", "more"]];
  for (let r = 0; out.length < n; r++) {
    const row = rows[r % rows.length];
    out.push(...(n - out.length < row.length ? (["wide"] as Size[]) : row));
  }
  return out;
}

function Gallery({ filter, onFilter }: { filter: Filter; onFilter: (f: Filter) => void }) {
  const phone = useMedia(PHONE);
  const [open, setOpen] = useState<Project | null>(null);
  const [everything, setEverything] = useState(false);
  const [swapped, setSwapped] = useState(false);

  const found = useMemo(() => (filter === "all" ? PROJECTS : madeWith(filter)), [filter]);
  const shown = useMemo(() => (everything || found.length <= LIMIT + 2 ? found : found.slice(0, LIMIT)), [found, everything]);
  const size = sizes(shown.length);

  // The page is a different height now: everything that follows the scroll has to measure again.
  useEffect(() => ScrollTrigger.refresh(), [shown]);

  // The filter can also change from the services list further down.
  const [last, setLast] = useState(filter);
  if (last !== filter) {
    setLast(filter);
    setSwapped(true);
    setEverything(false);
  }

  const options: { value: Filter; label: string; count: number }[] = [
    ...(DEFAULT === "all" ? [{ value: DEFAULT, label: "All work", count: PROJECTS.length }] : []),
    ...FILTERS.map((c) => ({ value: c.slug, label: c.title, count: madeWith(c.slug).length })),
  ];

  return (
    <section id="work" className="wk-work on-light" data-nav="light" aria-labelledby="work-title">
      <header className="wrap section-head wk-work__head">
        <div>
          <p className="eyebrow" data-reveal>
            {W.work.eyebrow}
          </p>
          <h2 id="work-title" data-reveal style={delay(80)}>
            {W.work.headline}
          </h2>
        </div>
        <p data-reveal style={delay(160)}>
          {W.work.body}
        </p>
      </header>

      <div className="wrap wk-bar" data-reveal>
        {options.length === 1 ? (
          <p className="wk-only">
            {options[0].label}
            <span>{options[0].count}</span>
          </p>
        ) : phone ? (
          <label className="wk-pick">
            <span>Show</span>
            <select value={filter} onChange={(e) => onFilter(e.target.value as Filter)}>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label} ({o.count})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="wk-filters" role="group" aria-label="Filter projects by service">
            {options.map((o) => (
              <button key={o.value} aria-pressed={o.value === filter} onClick={() => onFilter(o.value)}>
                {o.label}
                <span>{o.count}</span>
              </button>
            ))}
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {plural(found.length)}
        </p>
      </div>

      {phone ? (
        <DeckCards key={filter} items={shown} onOpen={setOpen} />
      ) : (
        <ul key={filter} className={`wrap wk-grid ${swapped ? "is-swapped" : ""}`}>
          {shown.map((p, i) => (
            <li key={p.title} className="wk-card" data-size={size[i]} data-reveal style={{ ["--i" as string]: i }}>
              <div className="wk-card__art">
                <ProjectVisual project={p} eager={i === 0} />
                <span className="card__label is-studio">{p.label}</span>
                <span className="card__plus" aria-hidden="true" />
              </div>
              <div className="wk-card__meta">
                <h3>{p.title}</h3>
                <p>{p.disciplines.join(" · ")}</p>
              </div>
              <button className="card__hit" onClick={() => setOpen(p)} aria-label={`Open ${p.title} details`} />
            </li>
          ))}
        </ul>
      )}

      {shown.length < found.length && (
        <div className="wrap wk-more">
          <button className="btn btn--ghost btn--on-light" onClick={() => setEverything(true)}>
            Show all {found.length} projects
          </button>
        </div>
      )}
      <CaseDialog project={open} sheet={phone} onClosed={() => setOpen(null)} />
    </section>
  );
}

/* ---------- The services, each with the work that shows it ---------- */

function Services({ onShow }: { onShow: (slug: ServiceSlug) => void }) {
  return (
    <section id="services" className="wk-serv on-dark" data-nav="dark" aria-labelledby="services-title">
      <header className="wrap section-head">
        <div>
          <p className="eyebrow" data-reveal>
            {W.services.eyebrow}
          </p>
          <h2 id="services-title" data-reveal style={delay(80)}>
            {W.services.headline[0]} <span className="accent">{W.services.headline[1]}</span>
          </h2>
        </div>
        <p data-reveal style={delay(160)}>
          {W.services.body}
        </p>
      </header>

      <ol className="wrap serv">
        {CAPABILITIES.map((c, i) => {
          const work = madeWith(c.slug);
          return (
            <li key={c.slug} id={c.slug} className={`serv__row tone--${TONES[i]}`} data-reveal>
              <span className="serv__num" aria-hidden="true">
                {num(i)}
              </span>
              <Icon name={c.icon} size={44} className="serv__icon" />
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              {work.length > 0 ? (
                <button className="serv__go" onClick={() => onShow(c.slug)} aria-label={`See ${plural(work.length)} in ${c.title}`}>
                  <span className="serv__thumbs" aria-hidden="true">
                    {work.slice(0, 3).map((p) => (
                      <img key={p.title} src={p.picture?.src ?? `/work/${p.shots?.slug}-desktop.webp`} alt="" width={64} height={44} loading="lazy" decoding="async" />
                    ))}
                  </span>
                  <span className="serv__label">{plural(work.length)}</span>
                  <ArrowRight />
                </button>
              ) : (
                <a className="serv__go" href={CONTACT_HREF} aria-label={`Ask us about ${c.title}`}>
                  <span className="serv__label">Ask us about it</span>
                  <ArrowUpRight />
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------- One discipline or several ---------- */

function Hire() {
  return (
    <section className="wk-hire on-light" data-nav="light" aria-labelledby="hire-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          {W.hire.eyebrow}
        </p>
        <h2 id="hire-title" data-reveal style={delay(80)}>
          {W.hire.headline}
        </h2>
        <div className="hire">
          {W.hire.ways.map((way, i) => (
            <div key={way.title} className="hire__way" data-reveal style={delay(i * 100)}>
              <div className="hire__tiles" aria-hidden="true">
                {CAPABILITIES.slice(0, i === 0 ? 1 : undefined).map((c, t) => (
                  <span key={c.slug} className={`tone--${TONES[t]}`}>
                    <Icon name={c.icon} size={28} />
                  </span>
                ))}
              </div>
              <h3>{way.title}</h3>
              <p>{way.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
