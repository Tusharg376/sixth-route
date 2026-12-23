import { curve, OUTER_HALO, POOLS, SURFACES, trace, type Point } from "./shape";
import { ROWS, SHADES } from "./shades";

/**
 * Places one half of the board on screen: `at` (board px) lands on `to` (CSS px) at `scale`.
 * `tail` dims the ribbon's far end (0 → 1), for when it runs behind copy.
 */
export type Placement = { at: Point; to: Point; scale: number; tail?: number };
export type Frame = { left: Placement; right: Placement; time: number; reveal: number };

const ALONG = 144;
const ACROSS = 14;

// The whole ribbon moves through one slow swell, worked out per vertex from where it sits on the
// board. Points shared by two surfaces therefore always move together and folds never open.
const MOTION = `
uniform vec2 uView;
uniform vec4 uPlace[2]; // at.xy, to.xy
uniform float uScale[2];
uniform float uTime;
vec2 swell(vec2 p) {
  float t = uTime;
  float a = p.x * 0.0052 + p.y * 0.0040 - t * 0.42;
  float b = p.x * 0.0098 - p.y * 0.0062 + t * 0.29;
  float c = p.x * 0.0070 + p.y * 0.0135 - t * 0.36;
  return p + vec2(9.0 * sin(b + 0.6) + 8.0 * cos(c), 17.0 * sin(a) + 8.0 * sin(b + 1.9) + 5.0 * sin(c + 0.8));
}
vec2 place(vec2 p, int side) {
  return (p - uPlace[side].xy) * uScale[side] + uPlace[side].zw;
}
vec4 toClip(vec2 s) { return vec4(s.x / uView.x * 2.0 - 1.0, 1.0 - s.y / uView.y * 2.0, 0.0, 1.0); }
`;

const LIGHT = `
uniform float uReveal;
uniform float uTail[2];
float shown(float route, int side) {
  return smoothstep(0.0, 0.22, uReveal * 1.22 - route) * mix(1.0, uTail[side], smoothstep(0.7, 0.84, route));
}
// Breaks up banding in the long dark gradients.
float grain(vec2 p) { return (fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; }
`;

const FACE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
layout(location=1) in vec2 aUv;
layout(location=2) in vec3 aFace;
layout(location=3) in vec3 aRimA;
layout(location=4) in vec3 aRimB;
layout(location=5) in vec3 aInfo; // route, fade, side
${MOTION}
out vec2 vUv; out vec3 vFace; out vec3 vRimA; out vec3 vRimB; out vec2 vInfo; flat out int vSide;
void main() {
  vUv = aUv; vFace = aFace; vRimA = aRimA; vRimB = aRimB; vInfo = aInfo.xy; vSide = int(aInfo.z);
  gl_Position = toClip(place(swell(aPos), vSide));
}`;

const FACE_FS = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vFace; in vec3 vRimA; in vec3 vRimB; in vec2 vInfo; flat in int vSide;
uniform float uTime; uniform float uDpr;
${LIGHT}
out vec4 o;
void main() {
  // Distance to each edge in CSS px, so rims keep one weight however narrow the fold gets.
  float g = max(length(vec2(dFdx(vUv.y), dFdy(vUv.y))) * uDpr, 1e-5);
  float da = vUv.y / g;
  float db = (1.0 - vUv.y) / g;
  // A broad sheen that travels slowly along the ribbon.
  float at = mix(-0.5, 1.5, fract(uTime / 17.0 + float(vSide) * 0.35));
  float d = (vInfo.x - at) / 0.2;
  float sheen = exp(-d * d);
  vec3 col = vFace * (0.94 + 0.42 * sheen * (0.55 + 0.45 * sin(vUv.y * 3.14159)));
  float ra = exp(-da * da / 1.5);
  float rb = exp(-db * db / 1.5);
  col = mix(col, vRimA * (1.0 + 0.2 * sheen), ra);
  col = mix(col, vRimB * (1.0 + 0.2 * sheen), rb);
  float alpha = vInfo.y * shown(vInfo.x, vSide) * smoothstep(0.0, 0.9, da + 0.35) * smoothstep(0.0, 0.9, db + 0.35);
  o = vec4((col + grain(gl_FragCoord.xy)) * alpha, alpha);
}`;

const GLOW_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;    // on the board
layout(location=1) in vec2 aOut;    // offset from it, board px
layout(location=2) in vec2 aLocal;  // halo: distance, 0 · pool: unit disc
layout(location=3) in vec3 aRgb;
layout(location=4) in vec3 aInfo;   // route, kind (0 halo, 1 pool), side
${MOTION}
out vec2 vLocal; out vec3 vRgb; out vec2 vInfo; flat out int vSide;
void main() {
  vLocal = aLocal; vRgb = aRgb; vInfo = aInfo.xy; vSide = int(aInfo.z);
  gl_Position = toClip(place(swell(aPos) + aOut, vSide));
}`;

const GLOW_FS = `#version 300 es
precision highp float;
in vec2 vLocal; in vec3 vRgb; in vec2 vInfo; flat in int vSide;
uniform float uTime;
${LIGHT}
out vec4 o;
void main() {
  float k;
  if (vInfo.y < 0.5) {
    float d = vLocal.x;
    k = 0.62 * exp(-d / 7.0) + 0.4 * exp(-d / 26.0);
    k *= 1.0 - smoothstep(60.0, 100.0, d);
  } else {
    float r = dot(vLocal, vLocal);
    k = exp(-r * 3.2) * (1.0 - smoothstep(0.7, 1.0, r));
  }
  k *= shown(vInfo.x, vSide) * (0.88 + 0.12 * sin(uTime * 0.5 + float(vSide) * 2.0));
  o = vec4(max(vRgb * k + grain(gl_FragCoord.xy) * step(0.002, k), 0.0), 0.0);
}`;

const rgb = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Samples a row of evenly spaced hex colours smoothly at u (0 → 1). */
function ramp(row: string) {
  const stops = row.split(" ").map(rgb);
  const xs = stops.map((_, i) => i / (stops.length - 1));
  const channels = [0, 1, 2].map((c) => stops.map((s) => s[c]));
  return (u: number) => channels.map((ys) => Math.min(1, Math.max(0, curve(xs, ys, u))));
}

const keyed = (keys: Point[], u: number) => {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const [[x0, y0], [x1, y1]] = [keys[i], keys[i + 1]];
  const t = Math.min(1, Math.max(0, (u - x0) / (x1 - x0)));
  return y0 + (y1 - y0) * t * t * (3 - 2 * t);
};
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

function grid(indices: number[], base: number, columns: number, rows: number) {
  for (let i = 0; i < columns - 1; i++) {
    for (let j = 0; j < rows - 1; j++) {
      const a = base + i * rows + j;
      indices.push(a, a + rows, a + 1, a + 1, a + rows, a + rows + 1);
    }
  }
}

function buildFaces() {
  const data: number[] = [];
  const indices: number[] = [];
  SURFACES.forEach((s) => {
    const shade = SHADES[s.id];
    const A = trace(s.a, ALONG);
    const B = trace(s.b, ALONG);
    const rimA = ramp(shade.a);
    const rimB = ramp(shade.b);
    const face = shade.face.map(ramp);
    const base = data.length / 16;
    for (let i = 0; i < ALONG; i++) {
      const u = i / (ALONG - 1);
      const lines = face.map((f) => f(u));
      const across = [0, 1, 2].map((c) => lines.map((l) => l[c]));
      const ra = rimA(u);
      const rb = rimB(u);
      const [fadeIn, fadeOut] = s.fade ?? [0, 0];
      const fade = (fadeIn ? smooth(u / fadeIn) : 1) * (fadeOut ? smooth((1 - u) / fadeOut) : 1);
      const route = s.route[0] + (s.route[1] - s.route[0]) * u;
      for (let j = 0; j < ACROSS; j++) {
        const v = j / (ACROSS - 1);
        const x = A[i][0] + (B[i][0] - A[i][0]) * v;
        const y = A[i][1] + (B[i][1] - A[i][1]) * v;
        const col = across.map((ys) => Math.min(1, Math.max(0, curve(ROWS, ys, v))));
        data.push(x, y, u, v, ...col, ...ra, ...rb, route, fade, s.side === "left" ? 0 : 1);
      }
    }
    grid(indices, base, ALONG, ACROSS);
  });
  return { data: new Float32Array(data), indices: new Uint16Array(indices) };
}

const HALO_STEPS = [0, 4, 10, 20, 34, 56, 100];

function buildGlow() {
  const data: number[] = [];
  const indices: number[] = [];
  const halo = (edge: Point[], other: Point[], keys: Point[], route: [number, number], side: number) => {
    const base = data.length / 12;
    edge.forEach((p, i) => {
      const u = i / (ALONG - 1);
      const n = edge[Math.min(i + 1, ALONG - 1)];
      const m = edge[Math.max(i - 1, 0)];
      const l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
      let nx = -(n[1] - m[1]) / l;
      let ny = (n[0] - m[0]) / l;
      // Point away from the surface, judged at its middle where it is widest.
      const mid = Math.floor(ALONG / 2);
      const ref = i < ALONG * 0.97 && i > ALONG * 0.03 ? i : mid;
      if (nx * (other[ref][0] - edge[ref][0]) + ny * (other[ref][1] - edge[ref][1]) > 0) {
        nx = -nx;
        ny = -ny;
      }
      const k = keyed(keys, u);
      for (const d of HALO_STEPS) {
        data.push(p[0], p[1], nx * d, ny * d, d, 0, 0.93 * k, 0.3 * k, 0.07 * k, route[0] + (route[1] - route[0]) * u, 0, side);
      }
    });
    grid(indices, base, ALONG, HALO_STEPS.length);
  };
  for (const s of SURFACES) {
    const A = trace(s.a, ALONG);
    const B = trace(s.b, ALONG);
    const side = s.side === "left" ? 0 : 1;
    if (s.halo) halo(s.halo.edge === "a" ? A : B, s.halo.edge === "a" ? B : A, s.halo.keys, s.route, side);
    if (s.id === "loopFront") halo(B, A, OUTER_HALO, s.route, side);
  }
  for (const pool of POOLS) {
    const base = data.length / 12;
    const c = Math.cos(pool.tilt);
    const n = Math.sin(pool.tilt);
    for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const dx = x * pool.r[0];
      const dy = y * pool.r[1];
      const col = pool.rgb.map((v) => (v / 255) * pool.k);
      data.push(...pool.at, dx * c - dy * n, dx * n + dy * c, x, y, ...col, 0.7, 1, pool.side === "left" ? 0 : 1);
    }
    indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
  }
  return { data: new Float32Array(data), indices: new Uint16Array(indices) };
}

/** Draws the hero ribbon. Returns null when the browser has no WebGL2: the hero works without it. */
export function createRibbon(canvas: HTMLCanvasElement, background: [number, number, number]) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, depth: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "Ribbon shader failed to compile");
      }
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    return p;
  };
  const mesh = ({ data, indices }: { data: Float32Array; indices: Uint16Array }, sizes: number[]) => {
    const vao = gl.createVertexArray();
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b, 0) * 4;
    let offset = 0;
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, offset);
      offset += size * 4;
    });
    gl.bindVertexArray(null);
    return { vao, buffers, count: indices.length };
  };

  const part = (vs: string, fs: string, built: ReturnType<typeof buildFaces>, sizes: number[]) => {
    const p = program(vs, fs);
    const names = ["uView", "uPlace", "uScale", "uTail", "uTime", "uReveal", "uDpr"] as const;
    const at = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
    return { program: p, at, mesh: mesh(built, sizes) };
  };
  const parts = [
    part(GLOW_VS, GLOW_FS, buildGlow(), [2, 2, 2, 3, 3]),
    part(FACE_VS, FACE_FS, buildFaces(), [2, 2, 3, 3, 3, 3]),
  ];

  let dpr = 1;
  return {
    resize(width: number, height: number, ratio: number) {
      dpr = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    },
    draw({ left, right, time, reveal }: Frame) {
      const sides = [left, right];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...background, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const part of parts) {
        const { at } = part;
        gl.useProgram(part.program);
        gl.uniform2f(at.uView, canvas.width / dpr, canvas.height / dpr);
        gl.uniform4fv(at.uPlace, sides.flatMap((s) => [...s.at, ...s.to]));
        gl.uniform1fv(at.uScale, sides.map((s) => s.scale));
        gl.uniform1fv(at.uTail, sides.map((s) => s.tail ?? 1));
        gl.uniform1f(at.uTime, time);
        gl.uniform1f(at.uReveal, reveal);
        gl.uniform1f(at.uDpr, dpr);
        gl.bindVertexArray(part.mesh.vao);
        gl.drawElements(gl.TRIANGLES, part.mesh.count, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      for (const part of parts) {
        gl.deleteProgram(part.program);
        gl.deleteVertexArray(part.mesh.vao);
        part.mesh.buffers.forEach((b) => gl.deleteBuffer(b));
      }
    },
  };
}
