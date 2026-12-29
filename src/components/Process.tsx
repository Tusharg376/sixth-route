import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PROCESS, PROCESS_HEAD } from "../content";
import { COMPACT, PHONE, useMedia } from "../lib/media";
import { foldWhenPast, gsap, prefersReducedMotion, scrubOnce, ScrollTrigger, useArmed } from "../lib/motion";
import "./process.css";

// The same six points appear on every card; each step does more with them, so the four cards
// read as one route being found, planned, drawn and launched.
const DOTS: [number, number][] = [
  [34, 168],
  [86, 70],
  [132, 146],
  [182, 92],
  [226, 172],
  [266, 58],
];
const ROUTE = "M34 168 C 50 110, 70 70, 86 70 S 118 150, 132 146 S 166 90, 182 92 S 214 176, 226 172 S 252 70, 266 58";

function StepArt({ step }: { step: number }) {
  return (
    <svg className="step-art" viewBox="0 0 300 220" aria-hidden="true">
      {step === 0 && <circle className="sa-draw" cx="132" cy="146" r="34" pathLength={1} strokeDasharray="0.04 0.03" />}
      {step === 1 && (
        <polyline className="sa-draw sa-dash" points={DOTS.map((d) => d.join(",")).join(" ")} pathLength={1} />
      )}
      {step >= 2 && <path className="sa-draw sa-route" d={ROUTE} pathLength={1} />}
      {step === 3 && (
        <>
          <path className="sa-draw sa-route" d="M266 58 L 296 22" pathLength={1} />
          <path className="sa-draw sa-route" d="M276 20 H 297 V 41" pathLength={1} />
        </>
      )}
      {DOTS.map(([x, y], i) => (
        <circle key={i} className={`sa-dot ${step >= 2 ? "is-on" : ""}`} cx={x} cy={y} r={step === 0 && i === 2 ? 7 : 5.5} style={{ ["--d" as string]: `${i * 70}ms` }} />
      ))}
    </svg>
  );
}

export function Process() {
  const compact = useMedia(COMPACT);
  const phone = useMedia(PHONE);
  return phone ? <ProcessDrawing /> : compact ? <ProcessTimeline /> : <ProcessStaircase />;
}

/**
 * Phones: one big drawing that all four steps work on. Points are found, a plan joins them, the
 * route is drawn over it and then launches off the page, while the step doing it opens below. The
 * scroll moves it on, pinned; once played it folds to one screen, and tapping a step goes back to it.
 */
function ProcessDrawing() {
  const run = useRef<HTMLDivElement>(null);
  const armed = useArmed();
  const last = PROCESS.length - 1;
  const [step, setStep] = useState(last);
  const [folded, setFolded] = useState(false);
  const still = prefersReducedMotion() || !armed;
  const driven = !still && !folded;

  useLayoutEffect(() => {
    if (!driven) return;
    ScrollTrigger.refresh();
  }, [driven]);

  useEffect(() => {
    if (!driven) return;
    const el = run.current!;
    const at = (progress: number) => setStep(Math.min(last, Math.floor(progress * (last + 1))));
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: ({ progress }) => at(progress),
      onRefresh: ({ progress }) => at(progress),
    });
    const stopFold = foldWhenPast(el, {
      finished: () => true,
      fold: () => {
        st.kill();
        el.classList.remove("is-driven");
        setFolded(true);
      },
    });
    return () => {
      stopFold();
      st.kill();
    };
  }, [driven, last]);

  return (
    <section className="process process--drawing on-dark" data-nav="dark" aria-labelledby="process-title">
      <div className="wrap">
        <header className="section-head process__head">
          <div>
            <p className="eyebrow">{PROCESS_HEAD.eyebrow}</p>
            <h2 id="process-title">{PROCESS_HEAD.headline}</h2>
          </div>
          <p>{PROCESS_HEAD.body}</p>
        </header>
      </div>
      {/* Until the page is scrolled (and for reduced motion) every step is open. */}
      <div className={`pd ${driven ? "is-driven" : ""} ${still ? "is-still" : ""}`} ref={run}>
        <div className="pd__stage wrap" data-thumb-clear>
          <svg className="pd__art" data-step={step} viewBox="0 0 300 220" aria-hidden="true">
            <circle className="pd-ring" cx="132" cy="146" r="34" />
            <polyline className="pd-plan" points={DOTS.map((d) => d.join(",")).join(" ")} pathLength={1} />
            <path className="pd-route" d={ROUTE} pathLength={1} />
            <path className="pd-route pd-launch" d="M266 58 C 276 34, 296 14, 340 -20" pathLength={1} />
            {DOTS.map(([x, y], i) => (
              <circle key={i} className="pd-dot" cx={x} cy={y} r={6.5} style={{ ["--d" as string]: `${i * 60}ms` }} />
            ))}
          </svg>
          <ol className="pd__steps">
            {PROCESS.map((p, i) => (
              <li key={p.title} className={`pd__step ${i === step ? "is-on" : ""} ${i < step ? "is-past" : ""}`}>
                <button onClick={() => setStep(i)} aria-expanded={still || i === step}>
                  <span className="pd__num">{String(i + 1).padStart(2, "0")}</span>
                  {p.title}
                </button>
                <div className="pd__body">
                  <p>{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/**
 * Tablets: the staircase becomes one route running down the page. The orange line draws with the
 * scroll and each step's node lights as the line reaches it; the step art draws in with it.
 */
function ProcessTimeline() {
  const list = useRef<HTMLOListElement>(null);
  const armed = useArmed();

  useEffect(() => {
    const el = list.current!;
    const steps = Array.from(el.querySelectorAll<HTMLElement>(".ptl__step"));
    // The line runs node to node: it stops at the last node, not at the end of the list.
    const tail = () => steps[steps.length - 1].offsetHeight - 12;
    const setTail = () => el.style.setProperty("--tail", `${tail()}px`);
    setTail();
    const ro = new ResizeObserver(setTail);
    ro.observe(el);
    // Until the page is scrolled (and for reduced motion) the route is shown fully drawn and lit.
    if (prefersReducedMotion() || !armed) {
      el.style.setProperty("--p", "1");
      steps.forEach((s) => s.classList.add("is-on"));
      return () => {
        ro.disconnect();
        el.style.removeProperty("--p");
        steps.forEach((s) => s.classList.remove("is-on"));
      };
    }
    const ctx = gsap.context(() => {
      // The line's head rides the 62% line of the screen; a node lights the moment it arrives.
      // Both only ever go forward: scrolling back up leaves the route as drawn.
      const line = gsap.fromTo(el, { "--p": 0 }, { "--p": 1, ease: "none", paused: true });
      scrubOnce(line, { trigger: el, start: "top+=12 62%", end: () => `bottom-=${tail()} 62%`, invalidateOnRefresh: true }, 0.3);
      steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: "top+=12 62%", onEnter: () => s.classList.add("is-on") }));
    }, el);
    return () => {
      ctx.revert();
      ro.disconnect();
    };
  }, [armed]);

  return (
    <section className="process process--timeline on-dark" data-nav="dark" aria-labelledby="process-title">
      <div className="wrap">
        <header className="section-head process__head">
          <div>
            <p className="eyebrow">{PROCESS_HEAD.eyebrow}</p>
            <h2 id="process-title">{PROCESS_HEAD.headline}</h2>
          </div>
          <p>{PROCESS_HEAD.body}</p>
        </header>
        <ol className="ptl" ref={list}>
          {PROCESS.map((p, i) => (
            <li key={p.title} className="ptl__step">
              <span className="ptl__node" aria-hidden="true" />
              <div className="ptl__head">
                <span className="ptl__num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
              </div>
              <StepArt step={i} />
              <p>{p.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The shortest a card can be before its text is clipped (the card's own padding included). */
const CARD_FIT = 430;
/** Air kept under the locked cards, and where they lock when the header lets go (under the nav). */
const CARD_BOTTOM_GAP = 28;
const STICK_SHORT = 104;

/** Desktop: the sticky staircase of cards. */
function ProcessStaircase() {
  const stage = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLElement>(null);

  // Cards lock just below the sticky header, whatever height the header wraps to. On a screen too
  // short to hold the header and a whole card (a Windows laptop's window, say) the header lets go
  // instead and the cards lock near the top, so they are never cut off at the bottom.
  useEffect(() => {
    const s = stage.current!;
    const h = head.current!;
    const set = () => {
      const pinned = h.offsetHeight + 116;
      const short = window.innerHeight - pinned - CARD_BOTTOM_GAP < CARD_FIT;
      s.classList.toggle("is-short", short);
      s.style.setProperty("--lead", `${h.offsetHeight + 20}px`);
      s.style.setProperty("--stick", `${short ? STICK_SHORT : pinned}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(h);
    window.addEventListener("resize", set);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")),
      { threshold: 0.75 },
    );
    s.querySelectorAll(".pcard").forEach((c) => io.observe(c));
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

  return (
    <section className="process on-dark" data-nav="dark" aria-labelledby="process-title">
      <div className="process__stage wrap" ref={stage}>
        {/* The rail ends one card-height early, so the header lets go together with the cards. */}
        <div className="process__rail">
          <header className="section-head process__head" ref={head}>
            <div>
              <p className="eyebrow">{PROCESS_HEAD.eyebrow}</p>
              <h2 id="process-title">{PROCESS_HEAD.headline}</h2>
            </div>
            <p>{PROCESS_HEAD.body}</p>
          </header>
        </div>
        <ol className="process__track">
          {PROCESS.map((p, i) => (
            <li key={p.title} className="process__col" style={{ ["--i" as string]: i }}>
              <article className="pcard">
                <span className="pcard__num">{String(i + 1).padStart(2, "0")}</span>
                <StepArt step={i} />
                <div className="pcard__text">
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
