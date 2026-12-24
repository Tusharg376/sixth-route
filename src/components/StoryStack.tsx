import { useEffect, useLayoutEffect, useRef } from "react";
import { NAME_STORY } from "../content";
import { foldWhenPast, gsap, prefersReducedMotion, scrubOnce, ScrollTrigger, useArmed } from "../lib/motion";
import "./storystack.css";

/** How far each card lands off straight, in degrees: a pile, not a list. */
const TILT = [-2, 1.6, -1.2, 1.8, -1];
/** The sixth route: in from the left, one loop, and off the edge of the screen. */
const ROUTE = "M-190 350 C 90 345, 330 278, 300 138 C 270 28, 90 58, 120 168 C 150 278, 330 198, 450 -90 l 100 -240";

const word = (label: string) => {
  const w = label.replace(/^The\s+/i, "").replace(/\s+route$/i, "");
  return w.charAt(0).toUpperCase() + w.slice(1);
};

/**
 * Phones: the name story as a pile of cards. Five obvious routes drop onto each other, all alike,
 * then the sixth comes up over the lot and fills the screen in orange. It plays once, pinned, and
 * then folds to one screen holding the orange card.
 *
 * Until the page is scrolled (and for reduced motion) everything is simply laid out in a column.
 */
export function StoryStack() {
  const root = useRef<HTMLDivElement>(null);
  const armed = useArmed();
  const live = armed && !prefersReducedMotion();
  const done = useRef(false);

  // The pinned scene is taller than the column: re-measure every scroll trigger below it.
  useLayoutEffect(() => {
    if (live) ScrollTrigger.refresh();
  }, [live]);

  useEffect(() => {
    if (!live) return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const line = el.querySelector<SVGPathElement>(".st-route")!;
      const len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: `${len} ${len + 60}`, strokeDashoffset: len + 30 });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" }, paused: true });
      const cards = q(".st-card") as HTMLElement[];
      // The first card follows the heading in and lands as the scene pins; the rest fall at an
      // even beat.
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          { y: () => window.innerHeight, rotation: TILT[i] * -4 },
          { y: 0, rotation: TILT[i], duration: i ? 0.8 : 1.6 },
          i ? 1.3 + i * 0.85 : 0.4,
        );
      });
      const six = 6;
      tl.to(q(".st__pile"), { scale: 0.92, yPercent: -7, duration: 1.2, ease: "none" }, six)
        .fromTo(q(".st-six"), { yPercent: 101 }, { yPercent: 0, duration: 1.2, ease: "power1.inOut" }, six)
        .fromTo(q(".st-six"), { borderRadius: "32px 32px 0 0" }, { borderRadius: "0px 0px 0 0", duration: 0.3, ease: "none" }, six + 0.9)
        .from(q(".st-six__copy > *"), { y: 46, opacity: 0, stagger: 0.12, duration: 0.5 }, six + 0.7)
        .to(line, { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut" }, six + 0.8)
        .to({}, { duration: 0.4 });

      if (done.current) {
        tl.progress(1);
        return;
      }
      const main = scrubOnce(tl, { trigger: el, start: "top 60%", end: "bottom bottom" }, 0.5);
      return foldWhenPast(el, {
        finished: () => tl.progress() >= 1,
        fold: () => {
          done.current = true;
          main.kill();
          gsap.killTweensOf(tl);
          tl.progress(1);
          el.classList.add("st--done");
        },
      });
    }, el);
    return () => ctx.revert();
  }, [live]);

  return (
    <div className={`st ${live ? "st--live" : ""}`} ref={root}>
      <div className="st__stage">
        <div className="st__pile">
          <div className="st__head">
            <p className="eyebrow">{NAME_STORY.eyebrow}</p>
            <h3 className="st__title">{NAME_STORY.headline.join(" ")}</h3>
          </div>
          <ol className="st__cards">
            {NAME_STORY.routes.map((r, i) => (
              <li className="st-card" key={r} style={{ ["--i" as string]: i, rotate: live ? undefined : `${TILT[i]}deg` }}>
                <span className="st-card__no">Route 0{i + 1}</span>
                <span className="st-card__word">{word(r)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="st-six">
          <div className="st-six__copy">
            <p className="st-card__no">Route 06</p>
            <p className="st-six__title">{NAME_STORY.accent}</p>
            <p className="st-six__body">{NAME_STORY.close}</p>
          </div>
          <svg className="st-six__art" viewBox="0 0 370 380" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <path className="st-route" d={ROUTE} />
          </svg>
        </div>
      </div>
    </div>
  );
}
