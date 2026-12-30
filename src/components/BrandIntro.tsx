import { useEffect, useLayoutEffect, useRef } from "react";
import { HERO, INTRO, NAME_STORY } from "../content";
import { Mark } from "../brand/Logo";
import { LANDSCAPE_PHONE, PHONE, useMedia } from "../lib/media";
import { foldWhenPast, gsap, ScrollTrigger, prefersReducedMotion, scrubOnce, useArmed } from "../lib/motion";
import { ArrowRight } from "./Icon";
import { StoryStack } from "./StoryStack";
import "./intro.css";

// Five obvious routes all bunch up at the same crowded point; the sixth loops away on its own.
const ORIGIN = { x: 70, y: 330 };
const CROWD = { x: 760, y: 358 };
const ROUTES = [
  { d: "M70 330 C 300 330, 520 360, 760 356", label: { x: 412, y: 334 } },
  { d: "M70 330 C 260 250, 520 300, 760 352", label: { x: 396, y: 280 } },
  { d: "M70 330 C 300 420, 520 400, 760 362", label: { x: 410, y: 384 } },
  { d: "M70 330 C 250 180, 560 250, 760 348", label: { x: 404, y: 234 } },
  { d: "M70 330 C 280 500, 560 430, 760 368", label: { x: 418, y: 426 } },
];
const SIXTH =
  "M70 330 C 150 330, 170 175, 300 140 C 410 110, 520 40, 600 92 C 660 132, 618 214, 552 196 C 482 178, 516 74, 640 64 C 740 56, 820 84, 892 104";
const DEST = { x: 900, y: 106 };

/** Space left above the name story's content as it scrolls in, below the About section. */
const NS_GAP = 40;

/** Desktop and tablet: the pinned map that draws as you scroll. Phones get StoryStack. */
function NameStory() {
  const root = useRef<HTMLDivElement>(null);
  // A phone on its side is too short to pin: the map is simply shown, fully drawn.
  const flat = useMedia(LANDSCAPE_PHONE);
  // Until the page is scrolled the map is shown fully drawn, like on a phone on its side.
  const armed = useArmed();

  // The pinned map is centred in a full screen, which leaves a screen-tall band of empty cream
  // above it as it scrolls in. Pull the section up over that band so only a short gap remains
  // below the About copy; the pinned layout itself is unchanged. A phone on its side doesn't pin, so
  // there is no band there, and pulling up would drag the story over the About copy.
  useLayoutEffect(() => {
    if (flat) return;
    const el = root.current!;
    const sticky = el.firstElementChild as HTMLElement;
    const section = el.parentElement!;
    let lead = -1;
    const fit = () => {
      // Layout offsets where there are any (the copy may be mid-reveal); the map is an <svg>.
      const base = sticky.getBoundingClientRect().top;
      const top = Math.min(
        ...Array.from(sticky.children, (c) => (c instanceof HTMLElement ? c.offsetTop : c.getBoundingClientRect().top - base)),
      );
      const next = Math.max(0, Math.round(top - NS_GAP));
      if (next === lead) return;
      const first = lead < 0;
      lead = next;
      section.style.marginTop = next ? `${-next}px` : "";
      if (!first) ScrollTrigger.refresh();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(sticky);
    return () => {
      ro.disconnect();
      section.style.marginTop = "";
    };
  }, [flat]);

  // Once the map has drawn and been scrolled past, its pin runway folds to one screen.
  const done = useRef(false);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    // A phone on its side doesn't pin, so there is nothing to fold there.
    el.classList.toggle("ns--done", done.current && !flat);
    if (prefersReducedMotion() || flat || !armed || done.current) return;
    const ctx = gsap.context(() => {
      // Grey routes draw by real length (no zero-length caps left behind at their ends).
      const greys = Array.from(el.querySelectorAll<SVGPathElement>(".ns-grey"));
      greys.forEach((g) => {
        const l = g.getTotalLength();
        gsap.set(g, { strokeDasharray: `${l} ${l + 2}`, strokeDashoffset: l + 1 });
      });
      gsap.set(q(".ns-label, .ns-crowd, .ns-dest"), { opacity: 0 });
      gsap.set(q(".ns-dest"), { scale: 0.4, transformOrigin: `${DEST.x}px ${DEST.y}px` });
      // The copy is already there as the section arrives; the map starts drawing while the
      // section is still scrolling in, then keeps going once it pins.
      const tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });
      tl.to(greys, { strokeDashoffset: 0, stagger: 0.04, duration: 0.2 }, 0)
        .to(q(".ns-label"), { opacity: 1, stagger: 0.04, duration: 0.06 }, 0.08)
        .to(q(".ns-crowd"), { opacity: 1, duration: 0.08 }, 0.3)
        .to(q(".ns-greyset"), { opacity: 0.45, duration: 0.1 }, 0.44)
        .to({}, { duration: 0.4 }, 0.44) // the sixth route itself is drawn in follow()
        .to(q(".ns-dest"), { opacity: 1, scale: 1, duration: 0.1, ease: "back.out(2)" }, 0.84)
        .to({}, { duration: 0.06 }, 0.94);
      const path = el.querySelector<SVGPathElement>(".ns-sixth")!;
      const head = el.querySelector<SVGCircleElement>(".ns-head")!;
      // One progress value drives both the line and its travelling dot, in real path length,
      // so the line always ends exactly under the dot.
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len} ${len + 2}`;
      const follow = () => {
        const p = gsap.utils.clamp(0, 1, (tl.time() - 0.44) / 0.4);
        path.style.strokeDashoffset = String(len * (1 - p) + (p === 0 ? 1 : 0));
        path.style.opacity = p > 0 ? "1" : "0";
        const pt = path.getPointAtLength(len * p);
        head.setAttribute("cx", String(pt.x));
        head.setAttribute("cy", String(pt.y));
        head.style.opacity = p > 0 && p < 1 ? "1" : "0";
      };
      follow();
      tl.eventCallback("onUpdate", follow);
      const st = scrubOnce(tl, { trigger: el, start: "top 55%", end: "bottom bottom" });
      ScrollTrigger.addEventListener("refresh", follow);
      const stopFold = foldWhenPast(el, {
        finished: () => tl.progress() >= 1,
        fold: () => {
          done.current = true;
          st.kill();
          gsap.killTweensOf(tl);
          tl.progress(1);
          follow();
          el.classList.add("ns--done");
        },
      });
      return () => {
        stopFold();
        st.kill();
        ScrollTrigger.removeEventListener("refresh", follow);
      };
    }, el);
    return () => ctx.revert();
  }, [flat, armed]);

  return (
    <div className="ns" ref={root}>
      <div className="ns__sticky wrap">
        <div className="ns-copy" data-reveal>
          <p className="eyebrow">{NAME_STORY.eyebrow}</p>
          <h3 className="ns__title">
            {NAME_STORY.headline[0]} {NAME_STORY.headline[1]} <span className="accent">{NAME_STORY.accent}</span>
          </h3>
          <p className="ns__body">{NAME_STORY.body}</p>
        </div>
        <svg
          className="ns__map"
          viewBox="0 0 1000 620"
          role="img"
          aria-label="Five obvious routes end at the same crowded point; the sixth route loops away to somewhere new."
        >
          <g className="ns-greyset">
            {ROUTES.map((r, i) => (
              <path key={i} className="ns-grey" d={r.d} />
            ))}
            {ROUTES.map((r, i) => (
              <text key={i} className="ns-label" x={r.label.x} y={r.label.y - 8}>
                {NAME_STORY.routes[i]}
              </text>
            ))}
            <g className="ns-crowd">
              {[-6, -2, 2, 6, 10].map((o, i) => (
                <circle key={i} cx={CROWD.x + (i % 2 ? 4 : -2)} cy={CROWD.y + o - 2} r={4} />
              ))}
              <text x={CROWD.x + 20} y={CROWD.y + 6}>
                Somewhere crowded
              </text>
            </g>
          </g>
          <circle className="ns-origin" cx={ORIGIN.x} cy={ORIGIN.y} r={7} />
          <text className="ns-origin-label" x={ORIGIN.x - 6} y={ORIGIN.y + 34}>
            Your brief
          </text>
          <path className="ns-sixth" d={SIXTH} />
          <circle className="ns-head" r={7} cx={ORIGIN.x} cy={ORIGIN.y} />
          <g className="ns-dest">
            <circle cx={DEST.x} cy={DEST.y} r={58} className="ns-dest-halo" />
            <svg x={DEST.x - 34} y={DEST.y - 34} width={68} height={68} viewBox="0 0 100 100" overflow="visible">
              <Mark size={100} />
            </svg>
            <text x={DEST.x} y={DEST.y + 70} textAnchor="middle">
              {NAME_STORY.sixth}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function BrandIntro() {
  const phone = useMedia(PHONE);
  return (
    <>
      <section id="about" className="intro on-light" data-nav="light">
        <div className="wrap intro__grid">
          <div>
            <p className="eyebrow" data-reveal>
              {INTRO.eyebrow}
            </p>
            <h2 className="intro__title" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
              {INTRO.headline}
            </h2>
          </div>
          <div className="intro__copy">
            <p className="intro__lead" data-reveal>
              {INTRO.lead}
            </p>
            {phone ? (
              // Phones keep the opener short: the rest of the story (and the hero's line, which
              // the phone hero leaves out) is one tap away.
              <details className="intro__more" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
                <summary>More about how we work</summary>
                <p className="intro__body">{HERO.body}</p>
                <p className="intro__body">{INTRO.body}</p>
              </details>
            ) : (
              <p className="intro__body" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
                {INTRO.body}
              </p>
            )}
            <div className="intro__sign" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
              <p className="intro__statement">{INTRO.statement}</p>
              <a href="#story" className="text-link">
                {INTRO.link} <ArrowRight />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section id="story" className="story on-light" data-nav="light" data-thumb-clear={phone || undefined} aria-label="Where our name comes from">
        {phone ? <StoryStack /> : <NameStory />}
      </section>
    </>
  );
}
