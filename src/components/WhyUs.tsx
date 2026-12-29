import { lazy, useEffect, useRef } from "react";
import { WHY } from "../content";
import { PHONE, useMedia } from "../lib/media";
import { gsap, prefersReducedMotion, scrubOnce, useArmed } from "../lib/motion";
import { BrandTint } from "./BrandTint";
import { Icon } from "./Icon";
import "./why.css";

// ThreeUI effect, loaded only when the section approaches the viewport.
const ConstellationField = lazy(() =>
  import("@designcodeio/threeui/components/ConstellationField").then((m) => ({ default: m.ConstellationField })),
);

// Three loose ends tangle round each other and leave as one line, down the left edge.
const TANGLE = [
  "M400 22 C 300 -8, 210 40, 236 104 S 368 170, 352 92 S 196 14, 128 78 S 96 214, 190 196 S 262 84, 160 92 S 27 150, 27 262",
  "M400 78 C 330 120, 250 6, 178 34 S 88 166, 176 168 S 330 128, 300 184 S 110 226, 84 150 S 27 178, 27 262",
  "M400 168 C 352 214, 268 206, 250 142 S 292 26, 206 62 S 180 224, 108 192 S 27 196, 27 262",
];

/** Phones: "less juggling" drawn. The tangle straightens into one line that joins the points. */
function OneLine() {
  const root = useRef<HTMLDivElement>(null);
  const armed = useArmed();
  useEffect(() => {
    if (!armed || prefersReducedMotion()) return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const threads = q(".one__thread");
      gsap.set(threads, { strokeDasharray: "1 2", strokeDashoffset: 1 });
      const points = q(".one__point");
      const tl = gsap
        .timeline({ defaults: { ease: "none" }, paused: true })
        .to(threads, { strokeDashoffset: 0, duration: 1, stagger: 0.1 }, 0)
        .fromTo(q(".one__line"), { scaleY: 0 }, { scaleY: 1, duration: 1.1 }, 1.15);
      points.forEach((p, i) => {
        tl.from(p, { opacity: 0.18, duration: 0.2 }, 1.2 + i * 0.4).from(p.querySelector("i"), { scale: 0, duration: 0.2 }, 1.2 + i * 0.4);
      });
      scrubOnce(tl, { trigger: el, start: "top 80%", end: "bottom 78%" }, 0.4);
    }, el);
    return () => ctx.revert();
  }, [armed]);

  return (
    <div className="one" ref={root}>
      <svg className="one__tangle" viewBox="0 0 390 262" aria-hidden="true">
        {TANGLE.map((d) => (
          <path key={d} className="one__thread" d={d} pathLength={1} />
        ))}
      </svg>
      <span className="one__line" aria-hidden="true" />
      <ul className="one__points">
        {WHY.points.map((pt) => (
          <li key={pt.title} className="one__point">
            <i aria-hidden="true" />
            <h3>{pt.title}</h3>
            <p>{pt.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WhyUs() {
  const phone = useMedia(PHONE);
  if (phone)
    return (
      <section className="why why--line on-dark" data-nav="dark" aria-labelledby="why-title">
        <div className="wrap">
          <p className="eyebrow" data-reveal>
            {WHY.eyebrow}
          </p>
          <h2 id="why-title" className="why__title" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
            {WHY.headline[0]} <span className="accent">{WHY.headline[1]}</span>
          </h2>
        </div>
        <OneLine />
        <p className="why__body wrap" data-reveal>
          {WHY.body}
        </p>
      </section>
    );
  return (
    <section className="why on-dark" data-nav="dark" aria-labelledby="why-title">
      <BrandTint strength={0.9}>
        <ConstellationField mode="dark" speed={0.6} />
      </BrandTint>
      <div className="why__veil" />
      <div className="wrap why__inner">
        <p className="eyebrow" data-reveal>
          {WHY.eyebrow}
        </p>
        <h2 id="why-title" className="why__title" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
          {WHY.headline[0]}
          <br />
          <span className="accent">{WHY.headline[1]}</span>
        </h2>
        <p className="why__body" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
          {WHY.body}
        </p>
        <ul className="why__points">
          {WHY.points.map((pt, i) => (
            <li key={pt.title} data-reveal style={{ ["--reveal-delay" as string]: `${200 + i * 90}ms` }}>
              <Icon name={(["arrow", "circles", "plus"] as const)[i]} size={36} />
              <h3>{pt.title}</h3>
              <p>{pt.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
