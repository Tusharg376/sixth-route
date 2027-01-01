import { useEffect, useRef } from "react";
import { PROJECTS, PROOF } from "../content";
import { PHONE, useMedia } from "../lib/media";
import { gsap, prefersReducedMotion, scrubOnce, useArmed } from "../lib/motion";
import { Icon, ArrowUpRight } from "./Icon";
import "./proof.css";

/** Client sites in the phone's fan, left to right: [project slug, turn in degrees, sideways shift in %]. */
const FAN: [string, number, number][] = [
  ["nextproblems", -11, -62],
  ["westcoast", 11, 62],
  ["scorefast", 0, 0],
];

/** Phones: the work itself instead of a list about it. Three real sites fan out as they arrive. */
function ProofFan() {
  const root = useRef<HTMLDivElement>(null);
  const armed = useArmed();
  useEffect(() => {
    if (!armed || prefersReducedMotion()) return;
    const el = root.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out", duration: 1 } });
      Array.from(el.children).forEach((c) => tl.from(c, { xPercent: 0, rotation: 0, y: 120 }, 0));
      scrubOnce(tl, { trigger: el, start: "top 95%", end: "top 45%" }, 0.5);
    }, el);
    return () => ctx.revert();
  }, [armed]);
  return (
    <div className="proof__fan" ref={root}>
      {FAN.map(([slug, turn, shift]) => (
        <img
          key={slug}
          src={`/work/${slug}-phone.webp`}
          alt={`${PROJECTS.find((p) => p.shots?.slug === slug)?.title}, phone view`}
          width={720}
          height={1558}
          loading="lazy"
          decoding="async"
          style={{ transform: `translateX(${shift}%) rotate(${turn}deg)` }}
        />
      ))}
    </div>
  );
}

// Proof-based block in place of testimonials until real client feedback exists (per the brief).
export function Proof() {
  const phone = useMedia(PHONE);
  return (
    <section className="proof on-light" data-nav="light" aria-labelledby="proof-title">
      <div className="wrap proof__grid">
        <div>
          <p className="eyebrow" data-reveal>
            {PROOF.eyebrow}
          </p>
          <h2 id="proof-title" className="proof__title" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
            {PROOF.headline}
          </h2>
          <p className="proof__body" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
            {PROOF.body}
          </p>
        </div>
        {phone && <ProofFan />}
        <ul className="proof__list">
          {PROOF.items.map((it, i) => (
            <li key={it.title} data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <a href={it.href}>
                <Icon name={it.icon} size={40} />
                <span className="proof__text">
                  <strong>{it.title}</strong>
                  <span>{it.body}</span>
                </span>
                <span className="proof__go">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
