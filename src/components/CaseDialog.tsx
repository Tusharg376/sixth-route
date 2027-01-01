import { useEffect, useRef, type PointerEvent } from "react";
import { CONTACT_HREF, type Project } from "../content";
import { getLenis } from "../lib/motion";
import { ProjectVisual } from "./ProjectVisual";
import { ArrowRight, ArrowUpRight } from "./Icon";
import "./projects.css";

/**
 * The case study. Desktop: a centred dialog. Phones: a bottom sheet that slides up and can be
 * dragged down by its top (handle and artwork) to close.
 */
export function CaseDialog({ project: p, sheet, onClosed }: { project: Project | null; sheet: boolean; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; y: number; dy: number; t: number } | null>(null);
  const close = () => dialog.current?.close();

  // Choosing a project opens the dialog (and holds the page still behind it).
  useEffect(() => {
    const d = dialog.current;
    if (!p || !d || d.open) return;
    d.showModal();
    getLenis()?.stop();
  }, [p]);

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
