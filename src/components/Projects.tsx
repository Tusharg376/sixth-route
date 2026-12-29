import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CONTACT_HREF, PROJECTS, PROJECTS_HEAD } from "../content";
import { gsap, getLenis, prefersReducedMotion, ScrollTrigger } from "../lib/motion";
import { COMPACT, DESKTOP, PHONE, useMedia } from "../lib/media";
import { ProjectVisual } from "./ProjectVisual";
import { ArrowRight, ArrowUpRight } from "./Icon";
import "./projects.css";


export function Projects() {
  const [active, setActive] = useState<number | null>(null);
  const compact = useMedia(COMPACT);
  const phone = useMedia(PHONE);

  return (
    <section id="work" className={`work on-light ${compact ? "work--index" : ""}`} data-nav="light">
      {phone ? <ProjectDeck onOpen={setActive} /> : compact ? <ProjectIndex onOpen={setActive} /> : <ProjectRow onOpen={setActive} />}
      <CaseDialog active={active} sheet={phone} onClosed={() => setActive(null)} />
    </section>
  );
}

function ProjectsHead() {
  return (
    <header className="wrap section-head work__head">
      <div>
        <p className="eyebrow" data-reveal>
          {PROJECTS_HEAD.eyebrow}
        </p>
        <h2 data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
          {PROJECTS_HEAD.headline}
        </h2>
      </div>
      <div className="work__aside" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
        <p>{PROJECTS_HEAD.body}</p>
        <a className="text-link" href={CONTACT_HREF}>
          Start a project <ArrowUpRight />
        </a>
      </div>
    </header>
  );
}

/** Desktop: the row of tall cards. */
function ProjectRow({ onOpen }: { onOpen: (i: number) => void }) {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  // Vertical scroll drives the row of cards sideways (desktop only). The row can also be moved
  // directly: a sideways swipe or a drag. Both move the page scroll, which the row follows 1:1
  // (each pixel of scroll inside the pin is a pixel of row), so the two never disagree.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add(DESKTOP, () => {
      const t = track.current!;
      const viewport = t.parentElement!;
      // The row starts after the viewport's left padding, so it has that much further to travel
      // for its last card to reach the right edge.
      const distance = () => t.scrollWidth - viewport.clientWidth + parseFloat(getComputedStyle(viewport).paddingLeft);
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current!,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
        },
      });
      const st = tween.scrollTrigger!;
      trigger.current = st;

      // Scroll the page to `y`, kept inside the pin so a gesture on the row only moves the row.
      // Immediate: the row's own scrub already eases it, and each event builds on the last.
      const scrollTo = (y: number) => {
        const to = gsap.utils.clamp(st.start, st.end, y);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(to, { immediate: true });
        else window.scrollTo(0, to);
      };
      const current = () => getLenis()?.targetScroll ?? window.scrollY;

      // Trackpad: a sideways swipe over the row moves it (and doesn't trigger browser back/forward).
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        scrollTo(current() + e.deltaX);
      };

      // Mouse: drag the row. A drag that moves more than a few pixels doesn't open the card.
      let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
      const onDown = (e: globalThis.PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: current(), moved: false };
      };
      const onMove = (e: globalThis.PointerEvent) => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 6) return;
        if (!drag.moved) {
          drag.moved = true;
          viewport.setPointerCapture(e.pointerId);
          viewport.classList.add("is-dragging");
        }
        scrollTo(drag.y - dx);
      };
      const onUp = (e: globalThis.PointerEvent) => {
        if (drag?.id !== e.pointerId) return;
        const moved = drag.moved;
        drag = null;
        viewport.classList.remove("is-dragging");
        if (!moved) return;
        // Swallow the click that ends the drag.
        const stop = (c: Event) => {
          c.stopPropagation();
          c.preventDefault();
        };
        window.addEventListener("click", stop, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
      };
      const noNativeDrag = (e: DragEvent) => e.preventDefault();

      viewport.addEventListener("wheel", onWheel, { passive: false });
      viewport.addEventListener("pointerdown", onDown);
      viewport.addEventListener("pointermove", onMove);
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);
      viewport.addEventListener("dragstart", noNativeDrag);
      return () => {
        trigger.current = null;
        viewport.removeEventListener("wheel", onWheel);
        viewport.removeEventListener("pointerdown", onDown);
        viewport.removeEventListener("pointermove", onMove);
        viewport.removeEventListener("pointerup", onUp);
        viewport.removeEventListener("pointercancel", onUp);
        viewport.removeEventListener("dragstart", noNativeDrag);
      };
    });
    return () => mm.revert();
  }, []);

  // The arrows: step to the previous or next card's left edge.
  const step = (dir: 1 | -1) => {
    const t = track.current!;
    const viewport = t.parentElement!;
    const cards = Array.from(t.children as HTMLCollectionOf<HTMLElement>);
    const st = trigger.current;
    if (!st) {
      // Not pinned (reduced motion): the row scrolls natively.
      viewport.scrollBy({ left: dir * (cards[0]?.offsetWidth ?? 300), behavior: "smooth" });
      return;
    }
    const lenis = getLenis();
    const at = (lenis?.targetScroll ?? window.scrollY) - st.start;
    const stops = cards.map((c) => Math.min(c.offsetLeft, st.end - st.start));
    const next = dir > 0 ? stops.find((x) => x > at + 8) : stops.findLast((x) => x < at - 8);
    const to = st.start + (next ?? (dir > 0 ? st.end - st.start : 0));
    if (lenis) lenis.scrollTo(to, { duration: 0.9 });
    else window.scrollTo({ top: to, behavior: "smooth" });
  };

  return (
    <div className="work__pin" ref={pin}>
      <ProjectsHead />

      <div className="work__viewport">
        <ul className="work__track" ref={track}>
          {PROJECTS.map((proj, i) => (
            <li key={proj.title} className="card">
              <button className="card__hit" onClick={() => onOpen(i)} aria-label={`Open ${proj.title} details`} />
              <div className="card__art">
                <ProjectVisual project={proj} />
              </div>
              <span className="card__label is-studio">{proj.label}</span>
              <span className="card__plus" aria-hidden="true" />
              <div className="card__meta">
                <h3>{proj.title}</h3>
                <p>{proj.disciplines.join(" · ")}</p>
              </div>
            </li>
          ))}
          <li className="card card--end">
            <a href={CONTACT_HREF} className="card__end">
              <span>Your project could be next.</span>
              <span className="btn btn--orange">
                <span className="btn__label">Start a Project</span>
                <span className="btn__dot">
                  <ArrowRight />
                </span>
              </span>
            </a>
          </li>
        </ul>
      </div>

      <div className="wrap work__progress">
        <span className="work__bar" aria-hidden="true">
          <span ref={bar} />
        </span>
        <div className="work__nav">
          <button type="button" className="work__arrow work__arrow--prev" onClick={() => step(-1)} aria-label="Previous project">
            <ArrowRight />
          </button>
          <button type="button" className="work__arrow" onClick={() => step(1)} aria-label="Next project">
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Phones and tablets: an index instead of a sideways row. A preview window sticks at the top while the
 * project titles scroll up beneath it; whichever title crosses the line just under the window
 * takes over the preview. Every project is visible as a title; tap one for its case study.
 */
function ProjectIndex({ onOpen }: { onOpen: (i: number) => void }) {
  const list = useRef<HTMLOListElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setShown(Number((e.target as HTMLElement).dataset.row))),
      { rootMargin: "-62% 0px -37% 0px" },
    );
    list.current!.querySelectorAll("[data-row]").forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const p = PROJECTS[shown];
  return (
    <div className="wx">
      <ProjectsHead />
      <div className="wx__stage wrap">
        <div className="wx__preview">
          <div className="wx__frame">
            {PROJECTS.map((proj, i) => (
              <div key={proj.title} className={`wx__slide ${i === shown ? "is-shown" : ""}`} aria-hidden="true">
                <ProjectVisual project={proj} />
              </div>
            ))}
            <span className="card__label is-studio">{p.label}</span>
            <span className="card__plus" aria-hidden="true" />
            <button className="card__hit" onClick={() => onOpen(shown)} aria-label={`Open ${p.title} details`} />
          </div>
        </div>

        <ol className="wx__list" ref={list}>
          {PROJECTS.map((proj, i) => (
            <li key={proj.title} data-row={i}>
              <button className={`wx__row ${i === shown ? "is-active" : ""}`} onClick={() => onOpen(i)}>
                <span className="wx__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="wx__text">
                  <span className="wx__title">{proj.title}</span>
                  <span className="wx__tags">{proj.disciplines.join(" · ")}</span>
                </span>
                <span className="wx__go" aria-hidden="true" />
              </button>
            </li>
          ))}
          <li>
            <a href={CONTACT_HREF} className="wx__end">
              <span>Your project could be next.</span>
              <span className="wx__end-dot" aria-hidden="true">
                <ArrowRight />
              </span>
            </a>
          </li>
        </ol>
      </div>
    </div>
  );
}

/**
 * Phones: a deck of tall picture cards. Each one holds under the nav while the next slides up over
 * it, so there is always one big picture on screen and never a list to read.
 */
function ProjectDeck({ onOpen }: { onOpen: (i: number) => void }) {
  const list = useRef<HTMLOListElement>(null);

  // The card being covered eases back a little, which gives the deck its depth.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const items = Array.from(list.current!.children) as HTMLElement[];
    const ctx = gsap.context(() => {
      items.slice(0, -1).forEach((item, i) => {
        gsap.to(item.firstElementChild, {
          scale: 0.93,
          y: -10,
          ease: "none",
          scrollTrigger: { trigger: items[i + 1], start: "top bottom", end: "top 92px", scrub: true },
        });
      });
    }, list);
    return () => ctx.revert();
  }, []);

  return (
    <div className="deck">
      <ProjectsHead />
      <ol className="deck__list wrap" ref={list}>
        {PROJECTS.map((p, i) => (
          <li key={p.title} className="deck__item">
            <article className="card deck__card">
              <div className="card__art">
                <ProjectVisual project={p} />
              </div>
              <span className="card__label is-studio">{p.label}</span>
              <button className="card__hit" onClick={() => onOpen(i)} aria-label={`Open ${p.title} details`} />
              <span className="card__plus" aria-hidden="true" />
              <div className="card__meta">
                <span className="deck__count">
                  {String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <h3>{p.title}</h3>
                <p>{p.disciplines.join(" · ")}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
      <div className="wrap">
        <a href={CONTACT_HREF} className="wx__end">
          <span>Your project could be next.</span>
          <span className="wx__end-dot" aria-hidden="true">
            <ArrowRight />
          </span>
        </a>
      </div>
    </div>
  );
}

/**
 * The case study. Desktop: a centred dialog. Phones: a bottom sheet that slides up and can be
 * dragged down by its top (handle and artwork) to close.
 */
function CaseDialog({ active, sheet, onClosed }: { active: number | null; sheet: boolean; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; y: number; dy: number; t: number } | null>(null);
  const close = () => dialog.current?.close();
  const p = active !== null ? PROJECTS[active] : null;

  // Choosing a project opens the dialog (and holds the page still behind it).
  useEffect(() => {
    const d = dialog.current;
    if (active === null || !d || d.open) return;
    d.showModal();
    getLenis()?.stop();
  }, [active]);

  const onDown = (e: PointerEvent<HTMLElement>) => {
    drag.current = { id: e.pointerId, y: e.clientY, dy: 0, t: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    dialog.current!.style.transition = "none";
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    d.dy = Math.max(0, e.clientY - d.y);
    dialog.current!.style.transform = `translateY(${d.dy}px)`;
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const el = dialog.current!;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    // Far enough, or a quick downward flick: let it go; otherwise spring back.
    const fling = d.dy / Math.max(e.timeStamp - d.t, 1) > 0.6;
    el.style.transition = "transform 0.35s var(--ease-out)";
    if (d.dy > 120 || (fling && d.dy > 30)) {
      el.style.transform = "translateY(100%)";
      window.setTimeout(close, 300);
    } else {
      el.style.transform = "";
    }
  };
  const grab = sheet ? { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } : {};

  return (
    <dialog
      ref={dialog}
      className={`case ${sheet ? "case--sheet" : ""}`}
      onClose={() => {
        getLenis()?.start();
        dialog.current?.style.removeProperty("transform");
        dialog.current?.style.removeProperty("transition");
        onClosed();
      }}
      onClick={(e) => e.target === dialog.current && close()}
      aria-labelledby="case-title"
      // Smooth scrolling is stopped while the dialog is open; this lets the dialog itself scroll.
      data-lenis-prevent
    >
      {p && (
        <div className="case__inner">
          <div className="case__art" {...grab}>
            {sheet && <span className="case__grab" aria-hidden="true" />}
            <ProjectVisual project={p} eager />
          </div>
          <div className="case__body">
            <button className="case__close" onClick={close} aria-label="Close">
              <span aria-hidden="true">×</span>
            </button>
            <span className="card__label is-studio">{p.label}</span>
            <h3 id="case-title">{p.title}</h3>
            <ul className="case__tags">
              {p.disciplines.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <dl>
              <dt>The brief</dt>
              <dd>{p.challenge}</dd>
              <dt>What we built</dt>
              <dd>{p.approach}</dd>
              <dt>What we delivered</dt>
              <dd>
                <ul className="case__delivered">
                  {p.delivered.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </dd>
            </dl>
            <div className="case__actions">
              <a href={CONTACT_HREF} className="btn btn--orange" onClick={close}>
                <span className="btn__label">Start a similar project</span>
                <span className="btn__dot">
                  <ArrowRight />
                </span>
              </a>
              {p.url && (
                <a className="text-link" href={p.url} target="_blank" rel="noopener">
                  Visit the live site <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
