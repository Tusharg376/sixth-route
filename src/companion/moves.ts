/**
 * The companion's movements. Every one is a function of time (seconds) that returns the changes
 * to the neutral pose (`REST`). Distances are in artwork units: the character is 1015 tall.
 */
export const REST = {
  /** Sideways, in screen px from the left edge of the stage. */
  x: 0,
  /** Height above the ground. */
  y: 0,
  rot: 0,
  sx: 1,
  sy: 1,
  s: 1,
  /** Head: tilt, sideways, down. */
  hr: 0,
  hx: 0,
  hy: 0,
  /** 0 = hand on hip, 1 = raised. `wag` swings the raised arm. */
  arm: 0,
  wag: 0,
  /** How hard the scarf is blowing, 0 to 1. */
  tail: 0,
  /** Quarter turns: 0 front, 1 facing right, 2 back, -1 facing left. */
  turn: 0,
  /** 1 while lying down. */
  lie: 0,
};
export type Pose = typeof REST;

export type Mood =
  | "open" | "happy" | "wink" | "sleep" | "huh" | "wow" | "flat" | "sad" | "squint" | "grr" | "dizzy" | "love";

export type Move = Partial<Pose> & {
  /** Where the eyes go, -1 to 1 each way. */
  look?: [number, number];
  /** 0 = in place, 1 = run off past the edge of the screen. */
  off?: number;
};
type Motion = (t: number) => Move;

const { sin, cos, abs, PI, min, max } = Math;
const ease = (t: number, from: number, to: number) => {
  const k = min(1, max(0, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

// Side view, tipped back until the head, backpack and heels all touch the ground.
const LYING = { turn: 1, rot: -82, y: 147, lie: 1 };
/** Low enough that nothing shows above the bottom of the stage. */
const BELOW = -1350;

/** How the companion holds itself between actions. */
export const STANCE = {
  up: (t) => ({ sy: 1 + sin(t * 1.9) * 0.007, sx: 1 - sin(t * 1.9) * 0.004, hr: sin(t * 0.8) * 1.1, hy: sin(t * 1.9 - 0.5) * 2 }),
  doze: (t) => ({ hr: 9 + sin(t * 1.2) * 2, hy: 9 + sin(t * 1.2) * 4, sy: 0.985 + sin(t * 1.2) * 0.01, rot: 1.2 }),
  lie: (t) => ({ ...LYING, sx: 1 + sin(t * 1.4) * 0.012 }),
  /** Head and shoulders above the bottom of the screen. */
  peek: () => ({ s: 0.72, y: -398 }),
  /** The same, behind the top edge of the brief form on phones. */
  ledge: (t) => ({ y: -560 + sin(t * 1.6) * 6 }),
  /** Hiding because it was poked too often. */
  gone: () => ({ y: BELOW }),
  /** Out of the way of something else on the page. */
  away: () => ({ y: BELOW }),
} satisfies Record<string, Motion>;
export type Stance = keyof typeof STANCE;

/** One-off actions: how long they last, the movement, and the face that goes with it. */
type Act = [seconds: number, motion: Motion, mood: Mood];
const acts = <K extends string>(a: Record<K, Act>) => a;

export const ACTS = acts({
  hop: [
    0.96,
    (t) => {
      const p = (t % 0.48) / 0.48;
      const h = 4 * p * (1 - p);
      const landed = h < 0.2;
      return { y: 190 * h, sy: landed ? 0.93 : 1.03, sx: landed ? 1.05 : 0.98, tail: h * 0.7 };
    },
    "happy",
  ],
  wave: [2.1, (t) => ({ arm: 1, wag: sin(t * 12) * 15, hr: 5, rot: -1.5 }), "happy"],
  tickle: [
    1.6,
    (t) => ({ rot: sin(t * 26) * 2.6, hr: sin(t * 26 + 1.4) * 5, sy: 0.96 + sin(t * 20) * 0.02, sx: 1.03, y: abs(sin(t * 13)) * 26, tail: 0.3 }),
    "squint",
  ],
  spin: [1.3, (t) => ({ y: sin((t / 1.3) * PI) * 90, tail: 1 }), "wow"],
  dizzy: [2.8, (t) => ({ rot: sin(t * 4.2) * 6, hr: sin(t * 4.2 - 0.8) * 9, x: sin(t * 2.1) * 8 }), "dizzy"],
  dance: [
    4.4,
    (t) => {
      const c = sin(t * 3.7);
      return {
        rot: c * 6,
        hr: -c * 9,
        x: c * 12,
        y: abs(sin(t * 7.4)) * 42,
        sy: 1 - abs(cos(t * 7.4)) * 0.035,
        arm: t % 1.7 > 0.85 ? 1 : 0,
        wag: sin(t * 15) * 10,
        tail: 0.35,
      };
    },
    "happy",
  ],
  cheer: [
    2.2,
    (t) => {
      const h = abs(sin(t * 6));
      return { y: h * 150, sy: 1 + (h - 0.3) * 0.05, arm: 1, wag: sin(t * 14) * 12, tail: 0.6, hr: sin(t * 6) * 4 };
    },
    "happy",
  ],
  think: [3.2, (t) => ({ hr: 8 + sin(t * 1.5), hy: -3, rot: 0.8, look: [0.6, -0.9] }), "open"],
  tilt: [1.9, (t) => ({ hr: 9 * ease(t, 0, 0.2) }), "huh"],
  lookaround: [3, (t) => ({ turn: t < 1.25 ? -1 : t < 2.4 ? 1 : 0, y: abs(sin(t * 5)) * 10 }), "huh"],
  point: [2.4, (t) => ({ turn: -1, x: -abs(sin(t * 6)) * 12, rot: -3 }), "happy"],
  shrug: [1.7, (t) => ({ sy: t < 0.9 ? 1.035 : 1, hy: t < 0.9 ? 9 : 0, hr: 8, rot: -1.5 }), "flat"],
  no: [1.4, (t) => ({ hx: sin(t * 15) * 13, hr: sin(t * 15) * 3 }), "sad"],
  impatient: [2.6, (t) => ({ sy: 1 - max(0, sin(t * 11)) * 0.022, hr: -5, rot: -1, hy: max(0, sin(t * 11)) * 5 }), "flat"],
  turnaway: [3.6, (t) => ({ turn: t < 3 ? 2 : 0, y: t < 3 ? abs(sin(t * 3)) * 5 : 0 }), "open"],
  march: [3, (t) => ({ rot: sin(t * 7.6) * 5, y: abs(sin(t * 7.6)) * 34, hr: -sin(t * 7.6) * 4 }), "happy"],
  proud: [2.8, (t) => ({ rot: 2.4, hr: 4, hy: -4, sy: 1.02, tail: 0.9 + sin(t * 5) * 0.1 }), "happy"],
  pat: [2.2, (t) => ({ hr: sin(t * 5) * 7, hy: 6 + sin(t * 10) * 3, sy: 0.975, sx: 1.015 }), "love"],
  /** Falls over backwards into the lying pose, with one small bounce. */
  flop: [
    0.85,
    (t) =>
      t < 0.22
        ? { rot: 6, hr: 8 }
        : {
            turn: 1,
            rot: LYING.rot * ease(t, 0.22, 0.62),
            y: LYING.y * ease(t, 0.25, 0.62) + max(0, sin((t - 0.62) * 13)) * 26,
            lie: ease(t, 0.3, 0.7),
          },
    "wow",
  ],
  /** Poked while lying down. */
  flinch: [
    1,
    (t) => ({ ...LYING, y: LYING.y + abs(sin(t * 9)) * 70 * (1 - ease(t, 0, 1)), rot: LYING.rot + sin(t * 22) * 3 * (1 - t) }),
    "grr",
  ],
  /** Runs off the right of the screen and comes back. */
  run: [
    3.6,
    (t) => {
      const out = t < 1.8;
      return {
        turn: out ? 1 : -1,
        off: out ? ease(t, 0.25, 1.6) : 1 - ease(t, 1.9, 3.2),
        y: abs(sin(t * 15)) * 44,
        rot: (out ? 7 : -7) + sin(t * 15) * 3,
        tail: 1,
      };
    },
    "wow",
  ],
});
export type ActName = keyof typeof ACTS;
