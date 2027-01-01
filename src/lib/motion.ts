import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { matches, TOUCH } from "./media";

gsap.registerPlugin(ScrollTrigger);
// Phones show and hide the address bar while scrolling; don't re-measure every pin for that.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/**
 * Scroll animations are an extra, never a gate on content. Until someone actually scrolls, every
 * section is in its finished state: a crawler, a full-page screenshot, a reader that never
 * scrolls or a printout sees all of it. The first scroll "arms" the page: from then on content
 * below the fold waits to be scrolled into view, plays its animation once and stays. A link with
 * a #hash arms it from the start, so the jump lands on the final layout.
 */
let armed = typeof window !== "undefined" && window.location.hash.length > 1;
const armedListeners = new Set<() => void>();
export const isArmed = () => armed;
function arm() {
  if (armed) return;
  armed = true;
  window.removeEventListener("scroll", arm);
  document.documentElement.classList.add("is-armed");
  armedListeners.forEach((l) => l());
}
if (typeof window !== "undefined") {
  if (armed) document.documentElement.classList.add("is-armed");
  else window.addEventListener("scroll", arm, { passive: true });
}
/** Runs `fn` now if the page is armed, else on the first scroll. Returns a cleanup. */
export function whenArmed(fn: () => void) {
  if (armed) {
    fn();
    return () => {};
  }
  const once = () => {
    armedListeners.delete(once);
    fn();
  };
  armedListeners.add(once);
  return () => armedListeners.delete(once);
}
/** Re-renders when the page arms (see above). */
export function useArmed() {
  return useSyncExternalStore(
    (onChange) => {
      armedListeners.add(onChange);
      return () => armedListeners.delete(onChange);
    },
    isArmed,
    () => false,
  );
}

/**
 * A scroll-scrubbed animation that only ever plays forward. It follows the scroll like `scrub`
 * does, but scrolling back up leaves it where it got to, so content that has appeared never goes
 * away again. Landing past it (an anchor link, a restored scroll position) jumps straight to its
 * finished state.
 */
export function scrubOnce(animation: gsap.core.Animation, vars: ScrollTrigger.Vars, smooth = 0.6) {
  animation.pause();
  let reached = 0;
  const advance = (self: ScrollTrigger) => {
    if (self.progress <= reached) return;
    reached = self.progress;
    gsap.to(animation, { progress: reached, duration: smooth, ease: "power2.out", overwrite: true });
  };
  const st = ScrollTrigger.create({ ...vars, onUpdate: advance, onRefresh: advance });
  if (st.progress > 0) {
    reached = st.progress;
    animation.progress(reached);
  }
  return st;
}

/**
 * A pinned scene needs a long scroll runway only while it plays. Once it has played and the
 * reader is past its end, `fold` shrinks it (typically to one screen showing the final frame)
 * and the scroll position moves up by exactly what was removed, so nothing on screen shifts,
 * even mid-scroll. Scrolling back up then passes the finished scene once instead of a long
 * empty pin.
 *
 * It folds as soon as the reader heads back up or the scene is fully off screen; when the reader
 * comes to rest just past the end it waits for `finished()` (the scrub done easing) so the last
 * frame doesn't jump. Returns a cleanup.
 *
 * On touch screens it only ever folds at rest, with no finger down: moving the page during a
 * native fling would cut the fling short (iOS) or land a frame late.
 */
export function foldWhenPast(el: HTMLElement, { finished, fold }: { finished: () => boolean; fold: () => void }) {
  let lastY = window.scrollY;
  let idle = 0;
  let folded = false;
  const touch = matches(TOUCH);
  let held = false;
  const tryFold = (force = false) => {
    if (folded) return;
    const bottom = el.getBoundingClientRect().bottom;
    if (bottom > window.innerHeight + 1) return;
    if (!finished() && !force && bottom > 0) return;
    folded = true;
    stop();
    // Read the scroll position before folding. Browsers with scroll anchoring (Chrome, Firefox)
    // may move the page by the removed height themselves as soon as the new layout is measured;
    // working from a position read after that would take the height off twice and throw the
    // reader back up the page.
    const l = getLenis();
    const gliding = l && glide && l.userData === glide ? glide : null;
    const from = window.scrollY;
    // Only while Lenis itself is moving the page. During native (touch) scrolling its target is just
    // the last position it heard about, and resuming towards that would drag the page back later.
    const heading = l?.isScrolling === "smooth" ? l.targetScroll : from;
    const before = el.offsetHeight;
    fold();
    const cut = before - el.offsetHeight;
    if (cut > 0) {
      const to = Math.max(0, from - cut);
      if (l) {
        // Shift both where the smooth scroll is and where it is heading, so momentum carries on.
        // Only the page size is re-measured: l.resize() would also adopt the browser's position.
        l.dimensions.resize();
        l.scrollTo(to, { immediate: true, force: true });
        if (gliding) aim(l, gliding);
        else if (Math.abs(heading - from) > 1) l.scrollTo(heading - cut, { force: true });
      } else {
        window.scrollTo(0, to);
      }
    }
    ScrollTrigger.refresh();
  };
  const settle = () => {
    if (!held) tryFold();
    if (!folded && el.getBoundingClientRect().bottom <= window.innerHeight + 1) idle = window.setTimeout(settle, 120);
  };
  const onScroll = () => {
    const y = window.scrollY;
    const up = y < lastY - 0.5;
    lastY = y;
    if (!touch) tryFold(up);
    window.clearTimeout(idle);
    if (!folded) idle = window.setTimeout(settle, 120);
  };
  const onTouch = (e: TouchEvent) => {
    held = e.touches.length > 0;
  };
  const touches = ["touchstart", "touchend", "touchcancel"] as const;
  const stop = () => {
    window.clearTimeout(idle);
    window.removeEventListener("scroll", onScroll);
    touches.forEach((t) => window.removeEventListener(t, onTouch));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  if (touch) touches.forEach((t) => window.addEventListener(t, onTouch, { passive: true }));
  onScroll();
  return stop;
}

/*
 * Scrolling to a section. The page changes height on the way there: the first scroll arms it, so
 * the pinned scenes above the target grow by several screens, and each scene passed folds again.
 * A distance measured at the click would end up inside the manifesto, and a fold would cancel the
 * scroll. So a glide aims at the section itself and corrects its course whenever that moves.
 */
type Glide = {
  /** Null is the top of the page. */
  target: HTMLElement | null;
  offset: number;
  /** Where the target was on the page when last aimed at, px. */
  at: number;
  startedAt: number;
  onArrive?: () => void;
};
const GLIDE_SECONDS = 1.2;
const glideEase = (t: number) => Math.min(1, 1.001 - 2 ** (-10 * t));
let glide: Glide | null = null;

const pageTop = (el: HTMLElement | null) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);

/** (Re)starts the glide from wherever the page is now, carrying on along the same easing curve. */
function aim(l: Lenis, g: Glide) {
  g.at = pageTop(g.target);
  const done = Math.min((gsap.ticker.time - g.startedAt) / GLIDE_SECONDS, 0.8);
  const from = glideEase(done);
  l.dimensions.resize(); // Lenis re-measures the page late, and would stop at the old end of it
  l.scrollTo(g.target ?? 0, {
    offset: g.offset,
    duration: GLIDE_SECONDS * (1 - done),
    easing: (t) => (glideEase(done + (1 - done) * t) - from) / (1 - from),
    userData: g,
    onComplete: () => {
      if (glide === g) glide = null;
      g.onArrive?.();
    },
  });
}

/** Runs every frame. Lets go as soon as something else (the wheel, a touch, the menu) takes over the scroll. */
function keepAim(l: Lenis) {
  if (!glide) return;
  if (l.userData !== glide || l.isScrolling !== "smooth") glide = null;
  else if (Math.abs(pageTop(glide.target) - glide.at) > 1) aim(l, glide);
}

/** Glides to an element (null: the top), landing below the fixed nav. In-page links do this by themselves. */
export function glideTo(target: HTMLElement | null, onArrive?: () => void) {
  if (!lenis) return target ? target.scrollIntoView() : window.scrollTo(0, 0);
  // The first scroll would grow the page a frame or more into the glide, and on a slow phone
  // that can be after it has already landed. Grow it now, before setting off.
  arm();
  glide = { target, offset: target ? -96 : 0, at: 0, startedAt: gsap.ticker.time, onArrive };
  aim(lenis, glide);
}

/** Smooth scrolling (Lenis) wired into GSAP's ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => {
      if (!lenis) return;
      lenis.raf(time * 1000);
      keepAim(lenis);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page anchors scroll through Lenis.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      const target = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      glideTo(target || null, () => {
        if (target instanceof HTMLFormElement) target.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
      });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
      glide = null;
    };
  }, []);
}

/**
 * Fades [data-reveal] elements in once, as they scroll into view; they never fade out again.
 * Elements on the first screen are hidden before the first paint so they fade in on load; the
 * rest stay visible until the page is armed (see above), then wait below the fold.
 */
export function useReveal() {
  useLayoutEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const show = (el: Element) => el.classList.add("is-in");
    if (prefersReducedMotion()) {
      els.forEach(show);
      return;
    }
    const waiting = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show(e.target);
          waiting.delete(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const watch = (el: HTMLElement) => {
      el.classList.add("is-armed");
      waiting.add(el);
      io.observe(el);
    };
    const below = els.filter((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) return true;
      watch(el);
      return false;
    });
    const stopWaiting = whenArmed(() => {
      // Only what is still off screen is hidden; whatever is already in view stays as it is.
      below.forEach((el) => el.getBoundingClientRect().top >= window.innerHeight && watch(el));
    });
    // A fast jump can carry an element past the screen without it ever intersecting.
    let frame = 0;
    const sweep = () => {
      frame = 0;
      for (const el of waiting) {
        if (el.getBoundingClientRect().bottom >= 0) continue;
        show(el);
        waiting.delete(el);
        io.unobserve(el);
      }
    };
    const onScroll = () => {
      if (!frame && waiting.size) frame = requestAnimationFrame(sweep);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stopWaiting();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      io.disconnect();
      els.forEach((el) => el.classList.remove("is-armed", "is-in"));
    };
  }, []);
}
