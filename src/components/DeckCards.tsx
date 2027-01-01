import { useEffect, useRef } from "react";
import type { Project } from "../content";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { ProjectVisual } from "./ProjectVisual";
import "./projects.css";

/**
 * Phones: a deck of tall picture cards. Each one holds under the nav while the next slides up over
 * it, so there is always one big picture on screen and never a list to read. Used by the home
 * page's Work section and the Work page.
 */
export function DeckCards({ items, onOpen }: { items: Project[]; onOpen: (p: Project) => void }) {
  const list = useRef<HTMLOListElement>(null);

  // The card being covered eases back a little, which gives the deck its depth.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cards = Array.from(list.current!.children) as HTMLElement[];
    const ctx = gsap.context(() => {
      cards.slice(0, -1).forEach((item, i) => {
        gsap.to(item.firstElementChild, {
          scale: 0.93,
          y: -10,
          ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 92px", scrub: true },
        });
      });
    }, list);
    return () => ctx.revert();
  }, [items]);

  return (
    <ol className="deck__list wrap" ref={list}>
      {items.map((p, i) => (
        <li key={p.title} className="deck__item">
          <article className="card deck__card">
            <div className="card__art">
              <ProjectVisual project={p} />
            </div>
            <span className="card__label is-studio">{p.label}</span>
            <button className="card__hit" onClick={() => onOpen(p)} aria-label={`Open ${p.title} details`} />
            <span className="card__plus" aria-hidden="true" />
            <div className="card__meta">
              <span className="deck__count">
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <h3>{p.title}</h3>
              <p>{p.disciplines.join(" · ")}</p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
