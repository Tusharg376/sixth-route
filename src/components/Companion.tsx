import { useEffect, useRef } from "react";
import type { Place } from "../companion/companion";

/**
 * The mascot companion (design.md → Companion). Decoration only, so its code and artwork wait
 * until the page itself has finished loading, and are skipped when the visitor is saving data.
 */
export function Companion({ place }: { place: Place }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;
    let stop: (() => void) | undefined;
    let left = false;
    const load = async () => {
      try {
        const { startCompanion } = await import("../companion/companion");
        if (!left && host.current) stop = startCompanion(host.current, place);
      } catch {
        /* offline or an old deploy: the page is complete without it */
      }
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      left = true;
      window.removeEventListener("load", load);
      stop?.();
    };
  }, [place]);

  return <div ref={host} className="mate" />;
}
