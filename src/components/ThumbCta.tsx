import { useEffect, useState } from "react";
import { START_PROJECT } from "../content";
import { PHONE, useMedia } from "../lib/media";
import { ArrowRight } from "./Icon";
import "./thumbcta.css";

/** How long the page has to be still before the button comes back, ms. */
const REST_MS = 1300;

/**
 * Phones hide the nav's "Start a Project" button, so this one sits within thumb reach instead.
 * One such button on screen at a time: it steps aside whenever another contact CTA is visible
 * (the hero's, the FAQ's, the last project card, the closing section), over the footer, and for
 * any control that lives at the bottom edge itself (marked data-thumb-clear, e.g. the dial wheel).
 *
 * It also gets out of the way of reading: scrolling down tucks it (and the mascot) under the edge;
 * scrolling up, or stopping for a moment, brings it back.
 */
export function ThumbCta() {
  const phone = useMedia(PHONE);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!phone) return;
    const others = document.querySelectorAll(`a.btn[href="${START_PROJECT.href}"]:not(.thumb__btn), a.card__end, a.wx__end, [data-thumb-clear], #contact, footer`);
    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      setShown(inView.size === 0);
    });
    others.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [phone]);

  const [reading, setReading] = useState(false);
  useEffect(() => {
    if (!phone) return;
    let lastY = window.scrollY;
    let rest = 0;
    const set = (on: boolean) => {
      setReading(on);
      document.documentElement.classList.toggle("is-reading", on);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      set(y > lastY);
      lastY = y;
      window.clearTimeout(rest);
      rest = window.setTimeout(() => set(false), REST_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(rest);
      set(false);
    };
  }, [phone]);

  if (!phone) return null;
  const up = shown && !reading;
  return (
    <div className={`thumb ${up ? "is-shown" : ""}`} inert={!up}>
      <a href={START_PROJECT.href} className="btn btn--orange thumb__btn">
        <span className="btn__label">{START_PROJECT.label}</span>
        <span className="btn__dot">
          <ArrowRight />
        </span>
      </a>
    </div>
  );
}
