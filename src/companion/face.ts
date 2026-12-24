import type { Mood } from "./moves";

/**
 * The glowing expressions, drawn on a canvas laid over the blank visor in the artwork. Both only
 * redraw when something visible has changed. The colours are the artwork's own glow.
 */
const GLOW = "#ffad48";
const HALO = "#ff6a10";
const { min, max, round, sin, cos } = Math;

export const FRONT = { x: 330, y: 124, width: 366, height: 226 };
export const SIDE = { width: 100, height: 150 };

/** Both eyes, for the front view. `lx`/`ly` push them round the visor. */
export function frontFace(g: CanvasRenderingContext2D) {
  let last = "";
  const X = 84;
  const pill = (x: number, w: number, h: number) => {
    g.beginPath();
    g.roundRect(x - w / 2, -h / 2, w, h, min(w, h) / 2);
    g.fill();
  };
  const arc = (x: number, up: boolean) => {
    const [end, mid] = up ? [22, -36] : [-12, 32];
    g.beginPath();
    g.moveTo(x - 38, end);
    g.bezierCurveTo(x - 31, mid, x + 31, mid, x + 38, end);
    g.stroke();
  };
  const dash = (x: number, from: number, to: number) => {
    g.beginPath();
    g.moveTo(x - 30, from);
    g.lineTo(x + 30, to);
    g.stroke();
  };
  const eyes = (mood: Mood, open: number, t: number) => {
    const lid = (h: number) => max(8, h * open);
    switch (mood) {
      case "open":
        pill(-X, 38, lid(66));
        pill(X, 36, lid(66));
        break;
      case "huh":
        pill(-X, 34, lid(34));
        pill(X, 48, lid(48));
        break;
      case "wow":
        pill(-X, 54, lid(60));
        pill(X, 52, lid(60));
        break;
      case "wink":
        pill(-X, 38, lid(66));
        dash(X, 2, 0);
        break;
      case "happy":
      case "sleep":
        arc(-X, mood === "happy");
        arc(X, mood === "happy");
        break;
      case "flat":
        dash(-X, 0, 0);
        dash(X, 0, 0);
        break;
      case "sad":
        dash(-X, 11, -10);
        dash(X, -10, 11);
        break;
      case "squint":
      case "grr":
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(s * (X + 24), -26);
          g.lineTo(s * (X - 20), 0);
          g.lineTo(s * (X + 24), 26);
          g.stroke();
        }
        break;
      case "dizzy":
        g.lineWidth = 9;
        for (const s of [-1, 1]) {
          g.beginPath();
          for (let a = 0; a < 14; a += 0.3) {
            const angle = a * s + t * 7;
            g.lineTo(s * X + cos(angle) * a * 2.6, sin(angle) * a * 2.6);
          }
          g.stroke();
        }
        break;
      case "love": {
        const beat = 0.95 + sin(t * 9) * 0.095;
        for (const s of [-1, 1]) {
          g.save();
          g.translate(s * X, 0);
          g.scale(beat, beat);
          g.beginPath();
          g.moveTo(0, 36);
          g.bezierCurveTo(-58, -4, -36, -48, 0, -18);
          g.bezierCurveTo(36, -48, 58, -4, 0, 36);
          g.fill();
          g.restore();
        }
      }
    }
  };
  return (mood: Mood, lx: number, ly: number, blink: number, t: number) => {
    const tick = mood === "dizzy" || mood === "love" ? Math.floor(t * 24) : 0;
    const id = [mood, round(lx * 30), round(ly * 30), round(blink * 10), tick].join();
    if (id === last) return;
    last = id;
    g.clearRect(0, 0, FRONT.width, FRONT.height);
    g.save();
    g.beginPath();
    g.roundRect(2, 6, 356, 212, 90); // the visor
    g.clip();
    g.translate(190 + lx * 22, 116 + ly * 16);
    g.strokeStyle = g.fillStyle = GLOW;
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = 17;
    g.shadowColor = HALO;
    for (const blur of [20, 8]) {
      g.shadowBlur = blur;
      eyes(mood, 1 - blink, t);
    }
    g.restore();
  };
}

/** The one eye that shows from the side. Drawn for the right-facing view; the left one mirrors it. */
export function sideFace(g: CanvasRenderingContext2D) {
  let last = "";
  return (mood: Mood, blink: number) => {
    const id = mood + round(blink * 6);
    if (id === last) return;
    last = id;
    g.clearRect(0, 0, SIDE.width, SIDE.height);
    g.save();
    g.translate(54, 72);
    g.strokeStyle = g.fillStyle = GLOW;
    g.lineCap = "round";
    g.lineWidth = 11;
    g.shadowColor = HALO;
    g.shadowBlur = 14;
    g.beginPath();
    if (mood === "sleep") {
      g.moveTo(-17, -9);
      g.quadraticCurveTo(0, 20, 17, -9);
    } else if (mood === "flat") {
      g.moveTo(-16, 0);
      g.lineTo(16, 0);
    } else if (mood === "happy") {
      g.moveTo(-19, 18);
      g.bezierCurveTo(-14, -30, 14, -30, 18, 18);
    } else if (mood === "squint" || mood === "grr") {
      g.moveTo(-14, -20);
      g.lineTo(14, 0);
      g.lineTo(-14, 20);
    } else {
      const h = max(6, 52 * (1 - blink));
      g.roundRect(-10, -h / 2, 20, h, 10);
      g.fill();
      g.restore();
      return;
    }
    g.stroke();
    g.restore();
  };
}
