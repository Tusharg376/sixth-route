import { FRONT, SIDE, frontFace, sideFace } from "./face";
import type { Part } from "./lines";
import { REST, type Mood, type Move, type Pose } from "./moves";

/**
 * The original mascot artwork, cut into parts and moved like a paper puppet. There are four drawn
 * views (0 front, 1 facing right, 2 back, 3 facing left). Each part is its own layer with no box
 * around the character, so nothing it does can be cropped.
 *
 * Coordinates are artwork pixels inside a view (all are 1060 tall) unless a name says "stage".
 */
const { sin, cos, abs, PI, min, max, round, sign } = Math;

const GROUND = 1033;
const FIGURE_HEIGHT = 1015;
/** Each view's width, the x it turns around, its outline (left, right) and the middle of its head. */
const VIEWS = [
  { width: 800, pivot: 500, left: 230, right: 762, head: 480 },
  { width: 600, pivot: 376, left: 30, right: 560, head: 345 },
  { width: 720, pivot: 310, left: 60, right: 620, head: 312 },
  { width: 620, pivot: 226, left: 60, right: 490, head: 275 },
];
const HEAD = { y: 230, radius: 212 };
/** Where the moving parts are hinged. */
const NECK = [482, 440];
const SHOULDER = [676, 538];
const SCARF = [308, 506];
const SCARF_SIDE = [246, 500];

type Step = { from: number; to: number; dir: number; p: number; seconds: number };
type FrameOptions = {
  t: number;
  dt: number;
  mood: Mood;
  look: { x: number; y: number };
  blink: number;
  /** Extra quarter turns from being dragged or spinning. */
  spin: number;
  /** How quickly it eases to the target pose. */
  rate: number;
  /** Jump straight to the pose (reduced motion). */
  still: boolean;
};
export type Puppet = ReturnType<typeof createPuppet>;

export function createPuppet(stage: HTMLElement) {
  const add = <K extends keyof HTMLElementTagNameMap>(parent: Element, tag: K, className = "") => {
    const el = document.createElement(tag);
    el.className = className;
    parent.append(el);
    return el;
  };
  const shadow = add(stage, "i", "mate__shadow");
  const figure = add(stage, "div", "mate__figure");
  figure.hidden = shadow.hidden = true; // shown once every part has loaded

  const views = VIEWS.map((v) => {
    const el = add(figure, "div", "mate__view");
    el.style.cssText = `left:${-v.pivot}px;top:${-GROUND}px;width:${v.width}px`;
    return el;
  });
  const images: HTMLImageElement[] = [];
  const image = (parent: Element, name: string, hinge?: number[]) => {
    const el = add(parent, "img");
    el.alt = "";
    el.draggable = false;
    el.decoding = "sync"; // paint whole or not at all, never one part after another
    el.src = `/mascot/${name}.webp`;
    if (hinge) el.style.transformOrigin = `${hinge[0]}px ${hinge[1]}px`;
    images.push(el);
    return el;
  };
  const screen = (parent: Element, x: number, y: number, size: { width: number; height: number }) => {
    const el = add(parent, "canvas");
    el.width = size.width;
    el.height = size.height;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    return el;
  };

  // Back to front. The body goes last: it covers the neck, and its strap covers the shoulder.
  const scarf = image(views[0], "tail", SCARF);
  const head = add(views[0], "div", "mate__head");
  head.style.transformOrigin = `${NECK[0]}px ${NECK[1]}px`;
  image(head, "head");
  const drawFace = frontFace(screen(head, FRONT.x, FRONT.y, FRONT).getContext("2d")!);
  const armDown = image(views[0], "arm", SHOULDER);
  const armUp = image(views[0], "wave", SHOULDER);
  image(views[0], "body");
  const scarfSide = image(views[1], "rtail", SCARF_SIDE);
  image(views[1], "right");
  const drawRight = sideFace(screen(views[1], 470, 170, SIDE).getContext("2d")!);
  image(views[2], "back");
  image(views[3], "left");
  const leftScreen = screen(views[3], 34, 170, SIDE);
  leftScreen.style.transform = "scaleX(-1)";
  const drawLeft = sideFace(leftScreen.getContext("2d")!);

  // A sideways-only blur, which CSS blur() can't do.
  const blurId = "mate-blur";
  stage.insertAdjacentHTML(
    "beforeend",
    `<svg width="0" height="0" aria-hidden="true"><filter id="${blurId}" x="-25%" y="-5%" width="150%" height="110%"><feGaussianBlur stdDeviation="0 0"/></filter></svg>`,
  );
  const blur = stage.querySelector("feGaussianBlur")!;

  const now: Pose = { ...REST };
  const eyes = { x: 0, y: 0 };
  let scale = 0.2;
  /** Stage px between the ground and the bottom of the stage. */
  let floor = 0;
  let view = 0;

  /*
   * Turning. With four drawings a slow rotation can't be shown, so it steps round one view at a
   * time. Each step is a quick hop: the head and eyes lead, the old view slides off in the turn's
   * direction, and the new one arrives behind a short sideways blur.
   */
  let shown = 0;
  let goal = 0;
  let lastAngle = 0;
  let step: Step | null = null;
  const turnTo = (angle: number, dt: number, still: boolean) => {
    if (abs(angle - lastAngle) > 3) {
      // The angle was wound back by whole turns, which look the same: follow without turning.
      const turns = round((angle - lastAngle) / 4) * 4;
      shown += turns;
      goal += turns;
      if (step) step = { ...step, from: step.from + turns, to: step.to + turns };
    }
    lastAngle = angle;
    if (abs(angle - goal) > 0.6) goal = round(angle);
    if (still) {
      shown = goal;
      step = null;
      return;
    }
    if (step) {
      step.p += dt / step.seconds;
      if (step.p >= 1) {
        shown = step.to;
        step = null;
      }
    }
    if (!step && goal !== shown) {
      const dir = sign(goal - shown);
      const left = abs(goal - shown);
      step = { from: shown, to: shown + dir, dir, p: 0, seconds: left > 2 ? 0.085 : left > 1 ? 0.13 : 0.2 };
    }
  };

  /** Ease toward `target` and draw one frame. */
  function frame(target: Move, { t, dt, mood, look, blink, spin, rate, still }: FrameOptions) {
    const k = still ? 1 : 1 - Math.exp(-rate * dt);
    for (const key of Object.keys(REST) as (keyof Pose)[]) now[key] += ((target[key] ?? REST[key]) - now[key]) * k;
    const e = still ? 1 : 1 - Math.exp(-14 * dt);
    eyes.x += (look.x - eyes.x) * e;
    eyes.y += (look.y - eyes.y) * e;

    turnTo((target.turn ?? 0) + spin, dt, still);
    const p = step?.p ?? 0;
    const leaving = p < 0.5;
    const facing = step ? (leaving ? step.from : step.to) : shown;
    view = ((facing % 4) + 4) % 4;
    const arch = sin(p * PI);
    // How far the view is pushed in the turn's direction: 0 to 1 leaving, -1 to 0 arriving.
    const push = step ? step.dir * (leaving ? (p * 2) ** 2 : -((2 - p * 2) ** 2)) : 0;

    views.forEach((el, i) => (el.style.visibility = i === view ? "visible" : "hidden"));
    views[view].style.transform = step ? `translateX(${push * 46}px) skewX(${-push * 3}deg)` : "";
    views[view].style.filter = arch > 0.12 ? `url(#${blurId})` : "";
    if (step) blur.setAttribute("stdDeviation", `${(arch ** 2 * 30).toFixed(1)} 0`);

    const height = now.y + arch * 46 * (1 - now.lie);
    const size = scale * now.s;
    figure.style.transform = `translate3d(${now.x}px,${-height * scale - floor}px,0) rotate(${now.rot}deg) scale(${size * now.sx * (1 - 0.2 * arch)},${size * now.sy})`;

    const breeze = sin(t * 2.3) * 2;
    if (view === 0) {
      head.style.transform = `translate(${now.hx + eyes.x * 5 + push * 34}px,${now.hy + eyes.y * 3}px) rotate(${now.hr + eyes.x * 2.2 + push * 3}deg)`;
      scarf.style.transform = `rotate(${breeze + now.tail * (16 + sin(t * 15) * 5) + push * 16}deg) skewX(${sin(t * 1.9 + 1) * 1.6 - now.tail * 5}deg)`;
      // Halfway up, the arm swaps for the raised one, squashed flat at that moment so it doesn't show.
      const up = now.arm;
      const raised = up >= 0.5;
      armDown.style.visibility = raised ? "hidden" : "";
      armUp.style.visibility = raised ? "" : "hidden";
      const swing = (raised ? 14 + up * 22 : -up * 40) + now.wag * up;
      (raised ? armUp : armDown).style.transform = up < 0.02 ? "none" : `rotate(${swing}deg) scaleY(${1 - up * 2})`;
      drawFace(mood, eyes.x + push * 3.6, eyes.y, blink, t);
    } else if (view === 1) {
      const blown = breeze + now.tail * (20 + sin(t * 15) * 6);
      scarfSide.style.transform = `rotate(${-41 * now.lie + (1 - now.lie) * blown}deg)`;
      drawRight(mood, blink);
    } else if (view === 3) {
      drawLeft(mood, blink);
    }

    const air = max(0, now.y - now.lie * 147);
    shadow.style.transform = `translate3d(${now.x - now.lie * 470 * scale}px,${-floor}px,0) scale(${size * (1 + now.lie * 0.9) * (1 - min(0.5, air / 700))},${size})`;
    shadow.style.opacity = String(now.y < -60 ? 0 : 1 - min(0.7, air / 420));
  }

  /** Where it is on the stage, in px: x from the left, y up from the bottom. */
  function bounds() {
    const s = scale * now.s;
    const a = (now.rot * PI) / 180;
    const { pivot, left, right, head: headX } = VIEWS[view];
    const toStage = (x: number, y: number) => {
      const dx = (x - pivot) * s;
      const dy = (y - GROUND) * s;
      return { x: now.x + dx * cos(a) - dy * sin(a), y: now.y * scale + floor - (dx * sin(a) + dy * cos(a)) };
    };
    const corners = [toStage(left, 25), toStage(right, 25), toStage(left, 1035), toStage(right, 1035)];
    const xs = corners.map((c) => c.x);
    const ys = corners.map((c) => c.y);
    return {
      left: min(...xs),
      right: max(...xs),
      bottom: min(...ys),
      top: max(...ys),
      head: { ...toStage(headX, HEAD.y), radius: HEAD.radius * s },
    };
  }

  /** Which part of it is at a point on the stage. */
  function partAt(stageX: number, stageY: number): Part {
    const s = scale * now.s;
    const a = (-now.rot * PI) / 180;
    const dx = stageX - now.x;
    const dy = -(stageY - now.y * scale - floor);
    const x = (dx * cos(a) - dy * sin(a)) / s + VIEWS[view].pivot;
    const y = (dx * sin(a) + dy * cos(a)) / s + GROUND;
    if (y > 890) return "foot";
    if (y > 500) return view === 2 ? "pack" : view === 0 && x < 230 ? "scarf" : "belly";
    if (y > 425) return "scarf";
    if (y < 90) return "phones";
    if (view === 0 && (x < 300 || x > 690)) return "phones";
    if (view % 2 && abs(x - (view === 1 ? 300 : 320)) < 95 && y > 170 && y < 390) return "phones";
    return "head";
  }

  /** Resolves once every part has loaded; rejects if one can't, so a half-drawn figure never shows. */
  const ready = Promise.all(
    images.map(
      (el) =>
        new Promise<void>((resolve, reject) => {
          if (el.complete && el.naturalWidth) return resolve();
          el.onload = () => resolve();
          el.onerror = () => reject(new Error(`Mascot artwork missing: ${el.src}`));
        }),
    ),
  ).then(async () => {
    // Unpack the artwork ahead of time so the first turn doesn't stutter. Only a head start: don't wait long.
    const unpacked = Promise.allSettled(images.map((el) => el.decode()));
    await Promise.race([unpacked, new Promise((resolve) => setTimeout(resolve, 800))]);
    figure.hidden = shadow.hidden = false;
  });

  return {
    ready,
    frame,
    bounds,
    partAt,
    /** Its height in px, and how far its feet are from the bottom of the stage. */
    resize(height: number, lift: number) {
      scale = height / FIGURE_HEIGHT;
      floor = lift;
    },
    /** Move sideways at once, without gliding there. */
    placeAt(x: number) {
      now.x = x;
    },
    get x() {
      return now.x;
    },
    get scale() {
      return scale;
    },
  };
}
