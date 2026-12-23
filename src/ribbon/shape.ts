/**
 * The hero ribbon's drawing: five folded surfaces, traced from the approved hero artwork on a
 * 1600 × 726 board. Each surface is the area between two edges (`a`, `b`) that run the same way.
 * Where one surface passes behind another it runs a few px under it, so folds never open as they move.
 */
export const BOARD = { width: 1600, height: 726 };

export type Point = readonly [number, number];
export type SurfaceId = "leftBack" | "leftFront" | "loopBack" | "loopUnder" | "loopFront" | "loopTail";
export type Surface = {
  id: SurfaceId;
  side: "left" | "right";
  a: Point[];
  b: Point[];
  /** Where this surface sits along its ribbon (0 → 1): drives the entrance and the sheen. */
  route: [number, number];
  /** Fade in over the first / out over the last part of the surface (fraction of its length). */
  fade?: [number, number];
  /** Edge that carries a halo, and its strength along the edge as [position, strength] keys. */
  halo?: { edge: "a" | "b"; keys: Point[] };
};

/** Back to front. */
export const SURFACES: Surface[] = [
  {
    id: "leftBack",
    side: "left",
    a: [[200, 512], [240, 502], [280, 496], [320, 494], [360, 497], [400, 505.5], [440, 518.5], [480, 530], [532, 541], [572, 546], [650, 550]],
    b: [[200, 514], [240, 516], [280, 528], [340, 558], [400, 588], [460, 612], [520, 625], [572, 629.5], [620, 629], [690, 620]],
    route: [0.6, 1],
    fade: [0, 0.4],
  },
  {
    id: "leftFront",
    side: "left",
    a: [[-420, 640], [-240, 505], [-90, 427], [0, 402], [60, 398], [120, 403], [168, 414], [240, 440], [300, 465], [352, 488], [400, 506.5]],
    b: [[-420, 1010], [-240, 850], [-90, 718], [0, 639], [40, 604], [100, 564], [160, 535], [220, 513], [280, 501], [320, 499], [360, 501], [400, 506.5]],
    route: [0, 0.68],
    halo: { edge: "a", keys: [[0, 0], [0.56, 0], [0.68, 0.25], [0.84, 1], [0.93, 0.6], [1, 0]] },
  },
  {
    id: "loopBack",
    side: "right",
    a: [[1000, 300], [1052, 254], [1100, 216], [1160, 180], [1220, 153], [1280, 135], [1340, 126.5], [1380, 128], [1420, 141], [1452, 166], [1470, 196]],
    b: [[1000, 312], [1040, 285], [1092, 268], [1160, 262], [1220, 262], [1280, 267], [1320, 275], [1360, 287], [1392, 301], [1418, 316], [1448, 338]],
    route: [0, 0.42],
    fade: [0.34, 0],
  },
  {
    id: "loopUnder",
    side: "right",
    a: [[1503, 402], [1460, 414], [1400, 425], [1340, 437], [1314, 443], [1276, 463], [1244, 492], [1220, 523], [1199, 555]],
    b: [[1503, 404], [1460, 432], [1400, 465], [1340, 496], [1280, 526], [1240, 543], [1201, 557]],
    route: [0.66, 0.9],
  },
  {
    id: "loopTail",
    side: "right",
    a: [[1340, 437], [1288, 447], [1260, 456], [1200, 476], [1140, 494], [1080, 512], [1020, 528], [950, 546]],
    b: [[1340, 440], [1316, 446], [1280, 466], [1248, 494], [1224, 524], [1202, 556], [1176, 592], [1148, 615], [1108, 632], [1060, 642], [1000, 648], [930, 650]],
    route: [0.72, 1],
    fade: [0, 0.5],
  },
  {
    id: "loopFront",
    side: "right",
    a: [[1368, 127], [1420, 142], [1444, 160], [1458, 180], [1463, 200], [1460, 232], [1444, 272], [1418, 316], [1388, 352], [1352, 386], [1316, 418], [1288, 440], [1260, 457]],
    b: [[1368, 127], [1420, 139], [1452, 162], [1480, 191], [1508, 228], [1532, 272], [1546, 312], [1548, 340], [1540, 372], [1524, 390], [1502, 404], [1460, 417], [1400, 428], [1340, 440], [1288, 450.5], [1260, 457]],
    route: [0.36, 0.76],
    halo: { edge: "a", keys: [[0, 0], [0.55, 0], [0.7, 0.35], [0.87, 1], [0.94, 0.7], [1, 0]] },
  },
];

/** A second halo, on the outside of the loop's bend. */
export const OUTER_HALO: Point[] = [[0, 0], [0.12, 0.16], [0.22, 0.6], [0.34, 0.5], [0.45, 0.6], [0.54, 0.25], [0.6, 0]];

/** Soft pools of light: centre, radii, tilt (radians), colour, strength. */
export type Pool = { side: "left" | "right"; at: Point; r: Point; tilt: number; rgb: [number, number, number]; k: number };
export const POOLS: Pool[] = [
  { side: "right", at: [1190, 615], r: [150, 10], tilt: -0.09, rgb: [214, 74, 22], k: 0.62 },
  { side: "right", at: [1240, 612], r: [330, 62], tilt: -0.08, rgb: [150, 46, 16], k: 0.3 },
  { side: "right", at: [1290, 400], r: [240, 170], tilt: -0.6, rgb: [140, 48, 18], k: 0.26 },
  { side: "left", at: [540, 629], r: [190, 12], tilt: 0.03, rgb: [170, 56, 18], k: 0.34 },
  { side: "left", at: [420, 620], r: [330, 60], tilt: 0.05, rgb: [110, 34, 14], k: 0.2 },
  { side: "left", at: [250, 400], r: [260, 130], tilt: 0.4, rgb: [130, 40, 16], k: 0.24 },
];

/** Cubic Hermite through (xs, ys) with finite-difference tangents. */
export function curve(xs: number[], ys: number[], x: number) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let i = 0;
  while (x > xs[i + 1]) i++;
  const slope = (k: number) => (ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]);
  const tangent = (k: number) => {
    if (k === 0) return slope(0);
    if (k === n - 1) return slope(n - 2);
    const l = xs[k] - xs[k - 1];
    const r = xs[k + 1] - xs[k];
    return (slope(k - 1) * r + slope(k) * l) / (l + r);
  };
  const h = xs[i + 1] - xs[i];
  const t = (x - xs[i]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * tangent(i) + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * tangent(i + 1)
  );
}

/** `count` points spread evenly along the smooth line through `points`. */
export function trace(points: Point[], count: number): Point[] {
  const at = [0];
  for (let i = 1; i < points.length; i++) {
    at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const total = at[at.length - 1];
  return Array.from({ length: count }, (_, i) => {
    const d = (total * i) / (count - 1);
    return [curve(at, xs, d), curve(at, ys, d)] as const;
  });
}
