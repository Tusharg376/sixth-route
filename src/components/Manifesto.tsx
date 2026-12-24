import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MANIFESTO, MANIFESTO_SCENE as M } from "../content";
import { Mark } from "../brand/Logo";
import { foldWhenPast, gsap, prefersReducedMotion, scrubOnce, ScrollTrigger, useArmed } from "../lib/motion";
import { LANDSCAPE_PHONE, PHONE, useMedia } from "../lib/media";
import "./manifesto.css";

type Box = { x: number; y: number; w: number; h: number };

/** Route for one pair: underline the first word, U-turn round its end, then underline the second
 *  word right-to-left. One continuous route joins both words; neither is crossed out. */
function link(from: Box, to: Box, maxX: number) {
  const ya = from.y + from.h * 0.97;
  const x0 = from.x - 6;
  const xe = from.x + from.w + 18;
  const yu = to.y + to.h * 0.98;
  const xr = to.x + to.w + 18;
  const xl = to.x - 6;
  const turn = Math.min(Math.max(xe, xr) + Math.max(60, (yu - ya) * 0.55), maxX);
  return `M${x0} ${ya}L${xe} ${ya}C${turn} ${ya} ${turn} ${yu} ${xr} ${yu}L${xl} ${yu}`;
}

export function Manifesto() {
  // A phone on its side is too short for a pinned scene, so it gets the list instead.
  const sideways = useMedia(LANDSCAPE_PHONE);
  return sideways && !prefersReducedMotion() ? <ManifestoList /> : <ManifestoScene />;
}

/** Layout offset of `el` inside `root` (not its on-screen box, so transforms never skew it). */
function boxIn(root: HTMLElement, el: Element | null): Box {
  let n = el as HTMLElement | null;
  let x = 0;
  let y = 0;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  const he = el as HTMLElement;
  return { x, y, w: he.offsetWidth, h: he.offsetHeight };
}

/**
 * A phone on its side: the manifesto as one list instead of six pinned slides. Each pair reroutes
 * as it scrolls up the screen (first word in, the route underlines it, U-turns at the edge,
 * underlines the second), and every pair stays, so it reads as a whole.
 */
function ManifestoList() {
  const root = useRef<HTMLElement>(null);
  const armed = useArmed();
  const [paths, setPaths] = useState<{ rows: string[]; future: string; end: { x: number; y: number } } | null>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => {
      const rows = Array.from(el.querySelectorAll<HTMLElement>(".mf-row")).map((row) =>
        link(boxIn(row, row.querySelector(".mf-from")), boxIn(row, row.querySelector(".mf-to")), row.offsetWidth + 12),
      );
      const fin = el.querySelector<HTMLElement>(".mfl__finale")!;
      const fut = boxIn(fin, fin.querySelector(".mf-create"));
      const ys = fut.y + fut.h * 0.98;
      const endX = fut.x + fut.w - 22;
      setPaths({ rows, future: `M${fut.x} ${ys}L${endX - 30} ${ys}`, end: { x: endX, y: ys } });
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Until the page is scrolled the list simply shows everything, finished (see lib/motion).
  useEffect(() => {
    if (!paths || !armed) return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      (q(".mf-line") as unknown as SVGPathElement[]).forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: `${len} ${len + 2}`, strokeDashoffset: len + 1 });
      });
      (q(".mf-row") as HTMLElement[]).forEach((row) => {
        const rq = gsap.utils.selector(row);
        const tl = gsap
          .timeline({ defaults: { ease: "power2.out" }, paused: true })
          .from(rq(".mf-from"), { yPercent: 60, opacity: 0, duration: 0.3 }, 0)
          .to(rq(".mf-line"), { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, 0.2)
          .from(rq(".mf-to"), { yPercent: 60, opacity: 0, duration: 0.3 }, 0.55);
        scrubOnce(tl, { trigger: row, start: "top 84%", end: "top 46%" });
      });
      const finale = gsap
        .timeline({ defaults: { ease: "power2.out" }, paused: true })
        .from(q(".mfl__finale > p"), { y: 34, opacity: 0, stagger: 0.12, duration: 0.3 }, 0)
        .to(q(".mfl__future-line"), { strokeDashoffset: 0, duration: 0.4, ease: "power1.inOut" }, 0.25)
        .from(q(".mf-endmark"), { scale: 0, transformOrigin: "50% 50%", duration: 0.2, ease: "back.out(2)" }, 0.6);
      scrubOnce(finale, { trigger: q(".mfl__finale")[0], start: "top 82%", end: "top 30%" });
    }, el);
    return () => ctx.revert();
  }, [paths, armed]);

  return (
    <section className="mf2 mfl on-dark" data-nav="dark" ref={root} aria-label="Manifesto">
      <div className="wrap">
        {/* The question sticks only for the pairs, then lets go before the finale. */}
        <div className="mfl__pairs">
          <div className="mfl__head">
            <p className="eyebrow mf-eyebrow">Manifesto</p>
            <p className="mfl__q">
              {M.question[0]} <span className="accent">{M.question[1]}</span>
            </p>
            <p className="mfl__verb">{M.verb}…</p>
          </div>
          <ol className="mfl__rows">
            {M.pairs.map(([from, to], i) => (
              <li className="mf-row" key={from}>
                <span className="mf-from">{from}</span>
                <span className="mf-to accent">{to}</span>
                <svg className="mf-routes" aria-hidden="true">
                  {paths && <path className="mf-line" d={paths.rows[i]} />}
                </svg>
              </li>
            ))}
          </ol>
        </div>

        <div className="mfl__finale">
          <p className="mf-future">{M.future[0]}</p>
          <p className="mf-create accent">{M.future[1]}</p>
          <p className="mf-closers">
            {M.closers.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </p>
          <p className="mf-welcome">{M.welcome}</p>
          <svg className="mf-routes" aria-hidden="true">
            {paths && (
              <>
                <path className="mf-line mfl__future-line" d={paths.future} />
                <g className="mf-endmark">
                  <svg x={paths.end.x - 22} y={paths.end.y - 22} width={44} height={44} viewBox="0 0 100 100" overflow="visible">
                    <Mark size={100} glow />
                  </svg>
                </g>
              </>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
}

/** The pinned sequence of reroutes, one pair at a time, on every upright screen. */
function ManifestoScene() {
  const phone = useMedia(PHONE);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<{ pairs: string[]; future: string; end: { x: number; y: number } } | null>(null);
  // The pinned scene is tall and empty until it plays, so until the page is scrolled (and for
  // reduced motion) the manifesto is shown as plain lines instead: all of it, nothing hidden.
  const armed = useArmed();
  const reduced = prefersReducedMotion() || !armed;
  // Once the sequence has played and been scrolled past, the long runway it needed is dead
  // scroll: the section folds to one screen showing the finale (see the effect below).
  const done = useRef(false);

  // The scene is far taller than the lines: re-measure every scroll trigger below it.
  useLayoutEffect(() => {
    if (!reduced) ScrollTrigger.refresh();
  }, [reduced]);

  // Measure word boxes and build each pair's route (on load, font swap and resize).
  useLayoutEffect(() => {
    if (reduced) return;
    const st = stage.current!;
    const measure = () => {
      const base = st.getBoundingClientRect();
      // Layout offsets (not on-screen boxes), so animation transforms never skew the routes.
      const box = (el: Element | null): Box => {
        let n = el as HTMLElement | null;
        let x = 0;
        let y = 0;
        while (n && n !== st) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        const he = el as HTMLElement;
        return { x, y, w: he.offsetWidth, h: he.offsetHeight };
      };
      const pairs = Array.from(st.querySelectorAll(".mf-pair")).map((p) => link(box(p.querySelector(".mf-from")), box(p.querySelector(".mf-to")), base.width - 8));
      const fut = box(st.querySelector(".mf-create"));
      const ys = fut.y + fut.h * 0.98;
      // On a phone the line ends on a smaller mark at the edge of the copy.
      const endX = Math.min(base.width - (phone ? 46 : 60), fut.x + fut.w + 220);
      setPaths({ pairs, future: `M${fut.x} ${ys}L${endX - (phone ? 32 : 46)} ${ys}`, end: { x: endX, y: ys } });
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    return () => ro.disconnect();
  }, [reduced, phone]);

  // One scrubbed timeline: each pair is one beat, then the finale.
  useEffect(() => {
    if (reduced || !paths) return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const lines = q(".mf-line") as unknown as SVGPathElement[];
      lines.forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: `${len} ${len + 2}`, strokeDashoffset: len + 1 });
      });
      gsap.set(q(".mf-pair"), { autoAlpha: 0 });
      gsap.set(q(".mf-from, .mf-to"), { yPercent: 70, opacity: 0 });
      gsap.set(q(".mf-finale > *"), { autoAlpha: 0, y: 40 });
      gsap.set(q(".mf-endmark"), { scale: 0, transformOrigin: "50% 50%" });

      // The scene never opens on a blank screen: the question comes up as the section slides in
      // (from 25% on screen) and the first pair is already drawing by the time it pins.
      const intro = gsap
        .timeline({ defaults: { ease: "power2.out" }, paused: true })
        .from(q(".mf-eyebrow, .mf-count"), { opacity: 0, duration: 0.3 }, 0)
        .from(q(".mf-q span"), { yPercent: 100, opacity: 0, stagger: 0.08, duration: 0.35 }, 0);
      scrubOnce(intro, { trigger: el, start: "top 75%", end: "top 25%" }, 0.7);

      const tl = gsap.timeline({ defaults: { ease: "power2.out" }, paused: true });
      // The first pair builds during the slide-in (about 0.7 of a beat before the section pins),
      // so it lands as the scene locks in.
      const lead = 0.25;
      M.pairs.forEach((_, i) => {
        const t = lead + i;
        const pair = q(".mf-pair")[i];
        const pq = gsap.utils.selector(pair);
        const line = lines[i];
        tl.set(pair, { autoAlpha: 1 }, t)
          // Not a tween: GSAP reads "02" as a number and drops the zero. The scene only plays forward.
          .call(() => void (q(".mf-count b")[0].textContent = String(i + 1).padStart(2, "0")), [], t)
          .to(pq(".mf-from"), { yPercent: 0, opacity: 1, duration: 0.18 }, t)
          .to(line, { strokeDashoffset: 0, duration: 0.42, ease: "power1.inOut" }, t + 0.16)
          .to(pq(".mf-to"), { yPercent: 0, opacity: 1, duration: 0.2 }, t + 0.42)
          .to(pair, { autoAlpha: 0, yPercent: -18, duration: 0.18, ease: "power2.in" }, t + 0.8)
          .to(line, { opacity: 0, duration: 0.14 }, t + 0.8);
      });
      const f = lead + M.pairs.length;
      tl.to(q(".mf-top"), { autoAlpha: 0, y: -30, duration: 0.25 }, f)
        .to(q(".mf-finale > *"), { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.3 }, f + 0.1)
        .to(lines[lines.length - 1], { strokeDashoffset: 0, duration: 0.4, ease: "power1.inOut" }, f + 0.3)
        .to(q(".mf-endmark"), { scale: 1, duration: 0.2, ease: "back.out(2)" }, f + 0.66)
        .to({}, { duration: 0.3 });
      if (done.current) {
        intro.progress(1);
        tl.progress(1);
        return;
      }
      const main = scrubOnce(tl, { trigger: el, start: "top 60%", end: "bottom bottom" }, 0.7);

      // The runway folds to one screen (the finale) once the reader is past it.
      return foldWhenPast(el, {
        finished: () => tl.progress() >= 1,
        fold: () => {
          done.current = true;
          main.kill();
          gsap.killTweensOf(tl);
          intro.progress(1);
          tl.progress(1);
          el.classList.add("mf2--done");
        },
      });
    }, el);
    return () => ctx.revert();
  }, [paths, reduced]);

  if (reduced) {
    return (
      <section className="mf2 mf2--static on-dark" data-nav="dark" data-thumb-clear aria-label="Manifesto">
        <div className="wrap">
          {MANIFESTO.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      </section>
    );
  }

  const mark = phone ? 44 : 60;
  return (
    <section className="mf2 on-dark" data-nav="dark" data-thumb-clear ref={root} style={{ ["--beats" as string]: M.pairs.length + 2 }}>
      <p className="sr-only">{MANIFESTO.join(" ")}</p>
      <div className="mf2__sticky" aria-hidden="true">
        <div className="mf2__stage wrap" ref={stage}>
          <div className="mf-top">
            <p className="eyebrow mf-eyebrow">Manifesto</p>
            <p className="mf-q">
              <span>{M.question[0]}</span> <span className="accent">{M.question[1]}</span>
            </p>
            <p className="mf-count">
              <b>01</b> / {String(M.pairs.length).padStart(2, "0")}
            </p>
          </div>

          <div className="mf-pairs">
            {M.pairs.map(([from, to]) => (
              <div className="mf-pair" key={from}>
                <span className="mf-verb">{M.verb}</span>
                <span className="mf-from">{from}</span>
                <span className="mf-to accent">{to}</span>
              </div>
            ))}
          </div>

          <div className="mf-finale">
            <p className="mf-future">{M.future[0]}</p>
            <p className="mf-create accent">{M.future[1]}</p>
            <p className="mf-closers">
              {M.closers.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </p>
            <p className="mf-welcome">{M.welcome}</p>
          </div>

          <svg className="mf-routes" aria-hidden="true">
            {paths?.pairs.map((d, i) => <path key={i} className="mf-line" d={d} />)}
            {paths && <path className="mf-line mf-line--future" d={paths.future} />}
            {paths && (
              <g className="mf-endmark" style={{ transformOrigin: `${paths.end.x}px ${paths.end.y}px` }}>
                <svg x={paths.end.x - mark / 2} y={paths.end.y - mark / 2} width={mark} height={mark} viewBox="0 0 100 100" overflow="visible">
                  <Mark size={100} glow />
                </svg>
              </g>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
}
