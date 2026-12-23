import { useEffect, useRef } from "react";
import { matches, PHONE } from "../lib/media";
import { prefersReducedMotion } from "../lib/motion";
import { createRibbon, type Placement } from "../ribbon/renderer";
import { BOARD } from "../ribbon/shape";

const REVEAL_MS = 2800;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** What the ribbon is levelled with, in CSS px from the top of the hero. */
type Copy = { top: number; titleY: number; bottom: number };

/**
 * Hangs the ribbon on the page: the left half from the left edge, the loop from the right edge,
 * both levelled with the headline (its centre sits at y = 365 on the artwork).
 */
function layout(width: number, height: number, copy: Copy, phone: boolean): { left: Placement; right: Placement } {
  if (phone) {
    // The copy fills a phone's width, so the loop hangs between the nav and the copy (its bright
    // pinch, y = 457, stays above the first line) and the wave runs along the bottom.
    const pinch = copy.top - 26;
    const scale = Math.min(width / 700, Math.max(0.34, (pinch - 62) / 331));
    // The wave's crest (242 above its foot on the artwork) stays clear of the last link.
    const wave = Math.min(width / 740, Math.max(0.24, (height - 34 - copy.bottom) / 242));
    return {
      right: { at: [BOARD.width, 457], to: [width + 30, pinch], scale, tail: 0.3 },
      left: { at: [0, 640], to: [-20, height - 26], scale: wave },
    };
  }
  const scale = Math.min(1.35, Math.max(0.62, width / BOARD.width));
  // Below about 1280px the headline reaches over the orange tail; dim it so the words stay clear.
  const tail = Math.min(1, Math.max(0.3, 0.3 + ((width - 900) / 380) * 0.7));
  return {
    left: { at: [0, 365], to: [0, copy.titleY], scale },
    right: { at: [BOARD.width, 365], to: [width, copy.titleY], scale, tail },
  };
}

/** The hero's slow-moving silk ribbon. Decorative; the hero reads the same without it. */
export function HeroRibbon({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const started = useRef(ready);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    started.current = ready;
    wake.current();
  }, [ready]);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.parentElement!;
    const title = hero.querySelector<HTMLElement>("h1")!;
    const eyebrow = hero.querySelector<HTMLElement>(".hero__eyebrow")!;
    const ctas = hero.querySelector<HTMLElement>(".hero__ctas")!;
    const still = prefersReducedMotion();
    const night = getComputedStyle(hero).backgroundColor.match(/[\d.]+/g)!.map((v) => Number(v) / 255);
    let ribbon = createRibbon(canvas, [night[0], night[1], night[2]]);
    if (!ribbon) return;

    let frame = 0;
    let visible = true;
    let last = 0;
    let time = 0;
    let shown = still ? REVEAL_MS : 0;
    let place = layout(1, 1, { top: 0, titleY: 0, bottom: 0 }, false);

    const draw = () => ribbon?.draw({ ...place, time, reveal: easeOut(Math.min(1, shown / REVEAL_MS)) });
    const tick = (now: number) => {
      // Time only counts while it is on screen, so it carries on from where it stopped.
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      time += dt / 1000;
      shown += dt;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && started.current && !still) frame = requestAnimationFrame(tick);
    };
    const fit = () => {
      const width = hero.offsetWidth;
      const height = hero.offsetHeight;
      const phone = matches(PHONE);
      const copy = {
        top: eyebrow.offsetTop,
        titleY: title.offsetTop + title.offsetHeight / 2,
        bottom: ctas.offsetTop + ctas.offsetHeight,
      };
      place = layout(width, height, copy, phone);
      ribbon?.resize(width, height, Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2));
      draw();
    };

    const ro = new ResizeObserver(fit);
    ro.observe(hero);
    ro.observe(title);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(hero);
    // The browser may drop the GPU context (long sleep, memory pressure); rebuild when it returns.
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frame);
      ribbon = null;
    };
    const restored = () => {
      ribbon = createRibbon(canvas, [night[0], night[1], night[2]]);
      fit();
      run();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    wake.current = run;
    fit();
    run();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      wake.current = () => {};
      ribbon?.dispose();
    };
  }, []);

  return <canvas ref={ref} className="hero__ribbon" aria-hidden="true" />;
}
