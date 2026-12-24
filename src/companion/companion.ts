import { PROJECTS } from "../content";
import { DESKTOP, PHONE, matches } from "../lib/media";
import { getLenis, prefersReducedMotion } from "../lib/motion";
import {
  AFTER_ALL, AFTER_CASE, AFTER_THREE, BRIEF_HELLO, BRIEF_SENT, BROWSING, CURIOUS, GREETINGS, HELLO, LINGERING, LOST_INTRO, PICKING,
  QUIET, SPUN, STOPS, THAT_WAS_QUICK, THE_END, TOUCHED, WAY_HOME, WAY_OUT, WINDUP, WOKEN, formErrors, niceToMeet, type Hide, type Line, type Part,
} from "./lines";
import { ACTS, STANCE, type ActName, type Mood, type Move, type Stance } from "./moves";
import { createPuppet } from "./puppet";
import "./companion.css";

/** Where the companion lives: peeking into the home page, lost on the 404, or on top of the brief form. */
export type Place = "home" | "lost" | "brief";

/** Remembered for the visit: lines it has already said, and whether it was asked to be quiet. */
const SAID = "sr-mascot-said";
const HUSHED = "sr-mascot-quiet";
const recall = (key: string) => {
  try {
    return sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
const remember = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* storage blocked: it may repeat itself on the next page */
  }
};

/** Px dragged per quarter turn is 1 / this. */
const DRAG_TURN = 0.016;
/** Taps closer together than this (seconds) wind it up. */
const QUICK_TAP = 2.6;
/** Seconds spent in a section before it offers help there. */
const LINGER = { "#services": 25, "#work": 14 };
/** Disciplines tried on the dial that count as not being able to choose. */
const MANY_PICKS = 4;
/** Reaching the bottom this soon (seconds) means they raced past everything. */
const RACED = 40;
/** Seconds it keeps quiet after a line before remarking on what the visitor is doing. */
const BREATHER = 8;
const { abs, exp, max, min, round, sin } = Math;
const clamp = (v: number, limit: number) => max(-limit, min(limit, v));
const $ = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector);

const MARKUP = `
  <div class="mate__stage" aria-hidden="true"></div>
  <button type="button" class="mate__hit" aria-label="Play with the Sixth Route mascot"></button>
  <b class="mate__z" aria-hidden="true">z</b><b class="mate__z" aria-hidden="true">z</b><b class="mate__z" aria-hidden="true">z</b>
  <div class="mate__say" data-at="above">
    <p aria-live="polite"></p>
    <div class="mate__links"></div>
    <button type="button" class="mate__close" aria-label="Quiet, please">×</button>
  </div>`;

/**
 * Brings the companion to life inside `host` and returns a function that removes it again.
 * It is decoration: nothing on the page depends on it, and it only appears once fully loaded.
 */
export function startCompanion(host: HTMLElement, place: Place) {
  host.innerHTML = MARKUP;
  const part = <E extends HTMLElement = HTMLElement>(name: string) => host.querySelector<E>(`.mate__${name}`)!;
  const stage = part("stage");
  const hit = part<HTMLButtonElement>("hit");
  const bubble = part("say");
  const words = bubble.querySelector("p")!;
  const links = part("links");
  const zs = host.querySelectorAll<HTMLElement>(".mate__z");
  const puppet = createPuppet(stage);
  const calm = prefersReducedMotion();
  const phone = () => matches(PHONE);

  /* ---------- lifetime ---------- */
  const life = new AbortController();
  const { signal } = life;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  /** Never resolves once stopped, so whatever is waiting on it simply ends there. */
  const wait = (ms: number) => new Promise<void>((resolve) => later(resolve, ms));
  const cleanups: (() => void)[] = [];

  /* ---------- state ---------- */
  const now = () => performance.now() / 1000;
  let stance: Stance = "away";
  let since = 0;
  let home: Stance = place === "home" ? "peek" : "up";
  let mood: Mood = place === "lost" ? "huh" : "open";
  let act: ActName | null = null;
  let actAt = 0;
  let side: "left" | "right" = "right";
  let asleep = false;
  let hover = false;
  let quiet = recall(HUSHED) === "1";
  const said = new Set(recall(SAID).split(" ").filter(Boolean));

  let width = window.innerWidth;
  /** Left edge of the space it stands in while on the left. */
  let columnX = 0;
  /** Home: how far it stands in from the right edge, to keep the project arrows free. */
  let inset = 0;
  /** On the brief: the form card's right edge, and its top edge in the document. */
  let cardRight = 0;
  let cardTop = 0;

  // Quarter turns from dragging, their speed, and how hard scrolling blows the scarf.
  let spin = 0;
  let spinSpeed = 0;
  let wind = 0;
  let gaze = { x: 0, y: 0 };
  let drag: { x: number; t: number; moved: number; part: Part } | null = null;
  /** Set when it should appear in its new spot instead of gliding across the page. */
  let relocated = true;

  const go = (next: Stance) => {
    if (next !== stance) since = now();
    stance = next;
    host.dataset.stance = next;
  };
  const play = (name?: ActName) => {
    if (!name) return;
    act = name;
    actAt = now();
    if (name === "spin") spinSpeed = 0;
  };
  const hidden = () => stance === "away" || stance === "gone";

  /* ---------- size and place ---------- */
  const card = place === "brief" ? $(".ct-form") : null;
  const standOnCard = () => {
    if (!card) return;
    const r = card.getBoundingClientRect();
    cardRight = r.right;
    cardTop = r.top + window.scrollY;
    host.style.top = `${cardTop}px`;
  };
  const resize = () => {
    const small = phone();
    const vh = window.innerHeight;
    width = document.documentElement.clientWidth;
    let height = small ? 112 : min(204, vh * 0.26);
    if (place === "lost") height = small ? 134 : min(262, vh * 0.3);
    if (place === "brief") {
      height = small ? 112 : 192;
      home = small ? "ledge" : "up";
    }
    if (vh < 560) height = min(height, 108);
    puppet.resize(height, place === "brief" ? 0 : small ? 10 : 16);
    standOnCard();
  };
  /** Where it stands. The room kept on the right fits a raised arm, so a wave never leaves the screen. */
  const standX = () => {
    const s = puppet.scale;
    if (side === "left") return columnX + 478 * s;
    if (place === "brief") return cardRight - 392 * s;
    return width - inset - (phone() ? 10 : 22) - 372 * s;
  };

  /** The pose, face and gaze for this moment. */
  function pose(t: number): { target: Move; face: Mood; look: { x: number; y: number } } {
    const s = puppet.scale;
    const x = standX();
    const lyingX = side === "left" ? max(x, columnX + 1020 * s) : x + 200 * s;
    const stanceTime = calm ? 0 : stance === "lie" ? t - since : t;
    let target: Move = { ...STANCE[stance](stanceTime), x };
    if (stance === "peek") {
      target.x = width - inset - (phone() ? 8 : 14) - 262 * s * 0.72;
      if (hover) target.y = -330;
    } else if (stance === "lie") target.x = lyingX;
    else if (hidden()) target.x = puppet.x || x;

    let face: Mood = stance === "lie" ? "flat" : mood;
    let look = gaze;
    if (act) {
      const [seconds, motion, actMood] = ACTS[act];
      const at = t - actAt;
      if (at > seconds) {
        if (act === "spin") spin = 0;
        act = null;
      } else {
        face = actMood;
        if (calm) {
          // Reduced motion: the face and a raised arm say it, without moving.
          target.arm = motion(seconds / 2).arm;
        } else {
          const { look: to, off = 0, x: dx = 0, ...move } = motion(at);
          if (to) look = { x: to[0], y: to[1] };
          if (stance === "ledge" || stance === "peek") move.y = (move.y ?? 0) + (target.y ?? 0);
          const from = act === "flop" ? lyingX : target.x!;
          target = { ...target, ...move, x: from + dx * s * 2 + off * (width - x + 620 * s) };
          if (act === "spin") spin = 4 * (1 - (1 - at / seconds) ** 2);
        }
      }
    }
    if (asleep) return { target, face: "sleep", look: { x: 0, y: 0.4 } };
    return { target, face, look };
  }

  /* ---------- drawing ---------- */
  let frame = 0;
  let last = 0;
  /** Middle of the head when the bubble was last placed. */
  let spot = { x: 0, y: 0 };
  let bubblePlaced = false;

  function tick() {
    frame = requestAnimationFrame(tick);
    const t = now();
    const dt = min(0.05, t - last);
    last = t;
    const gone = hidden() && t - since > 1.2 && !act;
    const scrolledAway = place === "brief" && (cardTop < window.scrollY - 40 || cardTop - window.scrollY > window.innerHeight + 260);
    stage.style.visibility = gone ? "hidden" : "";
    if (gone) relocated = true;
    if (gone || scrolledAway) return;

    const { target, face, look } = pose(t);
    if (relocated) puppet.placeAt(target.x!);
    relocated = false;

    if (act !== "spin" && !drag) {
      // Keeps turning after a flick, then settles facing front.
      spin += spinSpeed * dt;
      spinSpeed *= exp(-2.4 * dt);
      if (abs(spinSpeed) < 1.6) spin += (round(spin / 4) * 4 - spin) * (1 - exp(-9 * dt));
    }
    wind *= exp(-2.6 * dt);
    if (!calm) {
      target.tail = min(1, (target.tail ?? 0) + abs(wind) + abs(spinSpeed) * 0.1);
      if (stance !== "lie") target.rot = (target.rot ?? 0) + clamp(spinSpeed * 1.1, 9); // leans into a drag
    }
    const lid = t % 4.3;
    puppet.frame(target, {
      t: calm ? 1 : t,
      dt,
      mood: face,
      look,
      blink: calm || asleep || lid > 0.16 ? 0 : sin((lid / 0.16) * Math.PI),
      spin: calm ? 0 : spin,
      rate: act === "run" || act === "flop" ? 20 : hidden() ? 6 : 12,
      still: calm,
    });
    follow();
  }

  /** Keep the tap area, the z's and the speech bubble with it. */
  function follow() {
    const b = puppet.bounds();
    const { x, y, radius } = b.head;
    const bottom = max(0, b.bottom);
    hit.style.left = `${b.left}px`;
    hit.style.bottom = `${bottom}px`;
    hit.style.width = `${max(44, b.right - b.left)}px`;
    hit.style.height = `${max(44, b.top - bottom)}px`;
    if (asleep) {
      zs.forEach((z) => {
        z.style.left = `${x + radius * 0.6}px`;
        z.style.bottom = `${y + radius}px`;
      });
    }

    if (bubblePlaced && Math.hypot(x - spot.x, y - spot.y) < 14) return; // it doesn't bob along
    spot = { x, y };
    bubble.classList.toggle("is-following", bubblePlaced); // a new bubble opens in place, then follows
    bubblePlaced = true;
    const w = bubble.offsetWidth;
    const gap = 12;
    let at = side === "left" ? "right" : place === "brief" || phone() ? "left" : "above";
    if (stance === "lie" || x - radius * 1.12 - w - gap < 10) at = at === "right" && stance !== "lie" ? "right" : "above";
    let left = x + radius * 1.12 + gap;
    let base = y - 30;
    if (at === "left") left = x - radius * 1.12 - w - gap;
    if (at === "above") {
      left = min(width - w - 16, max(10, x - w * 0.6));
      base = y + radius + gap + 4;
      bubble.style.setProperty("--tail", `${max(20, min(w - 36, x - left - 8))}px`);
    }
    bubble.dataset.at = at;
    bubble.style.left = `${left}px`;
    bubble.style.bottom = `${max(10, base)}px`;
  }

  /* ---------- talking ---------- */
  /** Each line takes a new turn; a line whose turn has passed stops quietly. */
  let turn = 0;
  /** The tap reaction in progress, 0 for none. Section lines don't cut in on one. */
  let reaction = 0;
  let reactions = 0;
  let windup = 0;

  const speaking = () => bubble.classList.contains("is-on");
  const wake = () => {
    asleep = false;
    host.classList.remove("is-asleep");
  };
  /** Phones: a control lives at the bottom edge (the dial wheel), so it keeps out of the way. */
  const inTheWay = () =>
    phone() &&
    [...document.querySelectorAll("[data-thumb-clear]")].some((el) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > window.innerHeight * 0.5;
    });
  const moveTo = (to: "left" | "right", x = 0) => {
    side = to;
    columnX = x;
    relocated = true;
  };
  const rest = () => {
    if (asleep) return;
    mood = place === "lost" ? "huh" : "open";
    if (side === "left") {
      const mine = turn;
      go("away");
      later(() => {
        if (mine !== turn) return;
        moveTo("right");
        go(inTheWay() ? "away" : home);
      }, 650);
    } else go(inTheWay() ? "away" : home);
  };
  const hush = () => {
    turn++;
    reaction = 0;
    windup = 0;
    bubble.classList.remove("is-on");
    wake();
    rest();
  };

  /** Says a line and acts it out. Resolves true if it got to finish. `stayPut` keeps it on its current side. */
  async function speak(line: Line, { stayPut = false, brief = false } = {}) {
    const mine = ++turn;
    bubble.classList.remove("is-on");
    wake();
    if (place === "home" && !stayPut) {
      const column = line.beside && matches(DESKTOP) ? $(line.beside) : null;
      if (!!column !== (side === "left")) {
        go("away");
        await wait(calm ? 0 : 600);
        if (mine !== turn) return false;
        if (column) moveTo("left", column.getBoundingClientRect().left);
        else moveTo("right");
      }
    }
    go(line.stay ?? (home === "ledge" ? "ledge" : "up"));
    mood = line.mood ?? "open";
    act = null;
    play(line.act);
    await wait(calm ? 0 : 260);
    if (mine !== turn) return false;

    // The whole sentence is in place from the start (screen readers get it once); its words then appear in turn.
    const spans = line.text.split(" ").map((word) => {
      const span = document.createElement("span");
      span.textContent = word;
      return span;
    });
    words.replaceChildren(...spans.flatMap((span, i) => (i ? [" ", span] : [span])));
    const offered = phone() ? [] : (line.links ?? []);
    links.replaceChildren(
      ...offered.map(({ label, href }) => {
        const a = document.createElement("a");
        a.textContent = label;
        a.href = href;
        return a;
      }),
    );
    links.classList.remove("is-on");
    bubblePlaced = false;
    bubble.classList.add("is-on");
    for (const span of spans) {
      span.className = "is-on";
      if (!calm) await wait(65);
      if (mine !== turn) return false;
    }
    links.classList.add("is-on");

    const reading = 2300 + line.text.length * 42 + offered.length * 2500;
    await wait(offered.length === (line.links?.length ?? 0) ? (line.hold ?? reading) : reading);
    while (mine === turn && !brief && (bubble.matches(":hover") || bubble.contains(document.activeElement))) await wait(300);
    if (mine !== turn) return false;
    bubble.classList.remove("is-on");
    return true;
  }
  const tell = async (line: Line) => {
    if (!quiet && !reaction && (await speak(line))) rest();
  };
  /** Says something once per visit. */
  const tellOnce = async (key: string, line: Line) => {
    if (quiet || reaction || said.has(key)) return;
    said.add(key);
    remember(SAID, [...said].join(" "));
    await tell(line);
  };

  /* ---------- being poked ---------- */
  let taps = 0;
  let lastTap = 0;
  let greeting = 0;
  const touched: Partial<Record<Part, number>> = {};

  async function react(line: Line | Hide) {
    const mine = (reaction = ++reactions);
    const current = () => mine === reaction;
    let finished: boolean;
    if ("hide" in line) {
      finished = await speak({ text: line.hide, mood: "wink", hold: 900 }, { stayPut: true, brief: true });
      if (finished) {
        go("gone");
        await wait(3200);
        if (!current()) return;
        go(home === "up" ? "peek" : home);
        if (place === "brief") go(home);
        for (const x of [-0.8, 0.8]) {
          gaze = { x, y: 0 };
          await wait(900);
          if (!current()) return;
        }
        finished = await speak({ text: line.back, mood: "huh", act: "lookaround", hold: 2200 }, { stayPut: true });
      }
      if (current()) windup = 0;
    } else {
      finished = await speak(line, { stayPut: true });
      if (finished && line.then && current()) finished = await speak(line.then, { stayPut: true });
    }
    if (!current()) return;
    reaction = 0;
    if (finished) {
      windup = 0;
      rest();
    }
  }

  function tap(where: Part) {
    const t = now();
    taps = t - lastTap < QUICK_TAP ? taps + 1 : 1;
    lastTap = t;
    if (asleep) {
      wake();
      windup = 0;
      return react(WOKEN);
    }
    if (hidden()) return;
    if (stance === "peek" && !reaction) return react(GREETINGS[greeting++ % GREETINGS.length]);
    if (stance === "lie" || taps >= 2) {
      if (act && t - actAt < 0.45) return; // let each reaction land before the next
      const story = WINDUP[side === "left" ? "faq" : place];
      return react(story[windup++ % story.length]);
    }
    const lines = TOUCHED[where];
    const n = (touched[where] = (touched[where] ?? -1) + 1);
    react(lines[n % lines.length]);
  }

  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    el.addEventListener(type, fn, { signal });
  on(hit, "pointerenter", (e) => (hover = e.pointerType === "mouse"));
  on(hit, "pointerleave", () => (hover = false));
  on(hit, "mousedown", (e) => e.preventDefault()); // dragging it must not select the page's text
  on(hit, "pointerdown", (e) => {
    const r = host.getBoundingClientRect();
    drag = { x: e.clientX, t: now(), moved: 0, part: puppet.partAt(e.clientX - r.left, r.top - e.clientY) };
    hit.setPointerCapture(e.pointerId);
  });
  on(hit, "pointermove", (e) => {
    if (!drag || calm || stance === "lie" || stance === "peek" || stance === "ledge") return;
    const dx = e.clientX - drag.x;
    const t = now();
    drag.moved += abs(dx);
    if (drag.moved > 6) {
      spin += dx * DRAG_TURN;
      spinSpeed = clamp((dx * DRAG_TURN) / max(0.008, t - drag.t), 14);
    }
    drag.x = e.clientX;
    drag.t = t;
  });
  /** What the click that follows a press means: a part was tapped, or it was only dragged. */
  let pressed: Part | "dragged" = "belly";
  on(hit, "pointerup", () => {
    if (!drag) return;
    pressed = drag.moved > 6 ? "dragged" : drag.part;
    drag = null;
    if (pressed === "dragged" && abs(spinSpeed) > 9 && !reaction) later(() => !reaction && react(SPUN), 1500);
  });
  on(hit, "pointercancel", () => (drag = null));
  on(hit, "click", (e) => {
    const part = e.detail ? pressed : "belly"; // a keyboard press has no position
    if (part !== "dragged") tap(part);
  });
  on(part("close"), "click", async () => {
    quiet = true;
    reaction = 0;
    remember(HUSHED, "1");
    if (await speak(QUIET, { stayPut: true })) rest();
  });

  /* ---------- noticing the visitor ---------- */
  let lastInput = now();
  const lookAt = (x: number, y: number) => {
    const r = host.getBoundingClientRect();
    gaze = { x: clamp((x - r.left - spot.x) / 320, 1), y: clamp((y - r.top + spot.y) / 280, 1) };
  };
  const typing = () => document.activeElement?.matches("input:not([type=checkbox]):not([type=radio]), textarea");
  const stir = () => {
    lastInput = now();
    if (!asleep || host.matches(":hover")) return;
    wake();
    if (quiet || said.has("woken")) rest();
    else tellOnce("woken", WOKEN);
  };
  const quietly = { signal, passive: true };
  window.addEventListener("resize", resize, { signal });
  window.addEventListener("keydown", stir, { signal });
  for (const type of ["pointermove", "pointerdown"] as const) {
    window.addEventListener(
      type,
      (e) => {
        stir();
        if (type === "pointerdown" || !typing()) lookAt(e.clientX, e.clientY);
      },
      quietly,
    );
  }
  let scrolled = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      wind = clamp(wind + (window.scrollY - scrolled) * 0.002, 1); // the scarf feels the scroll
      scrolled = window.scrollY;
    },
    quietly,
  );
  // Left alone, it fidgets on the 404 and dozes off everywhere.
  const boredom = window.setInterval(() => {
    if (reaction || asleep || document.hidden || speaking() || hidden()) return;
    const idle = now() - lastInput;
    if (idle > (place === "lost" ? 26 : 45)) {
      asleep = true;
      host.classList.add("is-asleep");
      if (stance === "up") go("doze");
    } else if (place === "lost" && !calm && idle > 7 && !act && Math.random() < 0.35) {
      const fidgets: ActName[] = ["lookaround", "tilt", "impatient"];
      play(fidgets[Math.floor(Math.random() * fidgets.length)]);
    }
  }, 2000);

  /* ---------- the three places ---------- */
  async function beLost() {
    let cheering = false;
    document.querySelectorAll<HTMLAnchorElement>(".nf__actions a, .nf__routes a").forEach((a) => {
      const cheer = () => {
        if (cheering) return;
        cheering = true;
        tell(a.getAttribute("href") === "/" ? WAY_HOME : WAY_OUT);
      };
      on(a, "pointerenter", cheer);
      on(a, "focus", cheer);
      on(a, "pointerleave", () => (cheering = false));
      on(a, "blur", () => (cheering = false));
    });
    await wait(1500);
    if (quiet) return rest();
    for (const line of LOST_INTRO) if (!(await speak(line))) return;
    rest();
  }

  async function beHome() {
    // Speak where the visitor comes to rest, never over a dialog or the phone CTA.
    const busy = () => inTheWay() || !!$("dialog[open]") || !!$(".thumb.is-shown") || speaking();
    const inside = (selector: string) => {
      const middle = window.innerHeight / 2;
      const r = $(selector)?.getBoundingClientRect();
      return !!r && r.top < middle * 0.9 && r.bottom > middle * 1.1;
    };
    /** Projects opened on this page, by title. */
    const opened = new Set<string>();
    /** The project arrows sit in its corner, under the last card and its button: there, it stands to the left of both. */
    const room = () => {
      const arrows = $(".work__nav")?.getBoundingClientRect();
      const low = !!arrows && arrows.bottom > window.innerHeight * 0.6 && arrows.top < window.innerHeight;
      return low ? round(max(width - arrows.left, ($(".card--end")?.offsetWidth ?? 0) + 44)) : 0;
    };
    let moving = false;
    const settle = () => {
      if (moving) return;
      if (!reaction && !speaking() && side === "right" && inset !== room()) {
        moving = true;
        go("away");
        later(() => {
          moving = false;
          inset = room();
          relocated = true;
          settle();
        }, 600);
        return;
      }
      if (inTheWay()) return reaction ? undefined : go("away");
      if (stance === "away" && !reaction && side === "right") go("peek");
      if (busy()) return;
      if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 60) {
        return void tellOnce("end", now() < RACED && !opened.size ? THAT_WAS_QUICK : THE_END);
      }
      const stop = STOPS.find(([selector]) => inside(selector));
      if (stop) tellOnce(...stop);
    };
    let settling = 0;
    let from = window.scrollY;
    let lastScroll = 0;
    window.addEventListener(
      "scroll",
      () => {
        lastInput = now();
        lastScroll = lastInput;
        if (stance === "peek" || stance === "away") from = window.scrollY;
        else if (abs(window.scrollY - from) > window.innerHeight * 0.45) {
          // They've moved on, so does it.
          hush();
          from = window.scrollY;
        }
        window.clearTimeout(settling);
        settling = later(settle, 650);
      },
      quietly,
    );

    // Time spent in Services and Work, while they're really looking, and what they try there.
    const spent = { "#services": 0, "#work": 0 };
    const picked = new Set<string>();
    let lastWords = 0;
    const attention = window.setInterval(() => {
      if (speaking()) lastWords = now();
      if (document.hidden || asleep || $("dialog[open]")) return;
      for (const section of ["#services", "#work"] as const) if (inside(section)) spent[section]++;
      if (moving || busy() || reaction || now() - lastWords < BREATHER || now() - lastScroll < 0.7) return;
      if (inside("#services")) {
        if (picked.size >= MANY_PICKS) tellOnce("services-more", PICKING);
        else if (spent["#services"] >= LINGER["#services"]) tellOnce("services-more", LINGERING);
      } else if (inside("#work") && !opened.size && spent["#work"] >= LINGER["#work"]) tellOnce("browsing", BROWSING);
    }, 1000);
    cleanups.push(() => window.clearInterval(attention));
    document.addEventListener(
      "click",
      (e) => {
        const pick = e.target instanceof Element && e.target.closest(".dial__seg, .caps__legend button");
        if (pick) later(() => picked.add($(".caps__detail h3")?.textContent ?? ""), 100);
      },
      { signal },
    );
    document.addEventListener(
      "close",
      (e) => {
        if (!(e.target instanceof HTMLDialogElement)) return;
        const title = e.target.querySelector("#case-title")?.textContent;
        if (title) opened.add(title);
        later(() => {
          if ($("dialog[open]")) return; // already on to the next one
          if (opened.size >= PROJECTS.length) tellOnce("case-all", AFTER_ALL);
          else if (opened.size >= 3) tellOnce("case-three", AFTER_THREE);
          else tellOnce("case", AFTER_CASE);
        }, 500);
      },
      { signal, capture: true },
    );
    let answers = 0;
    document.addEventListener(
      "click",
      (e) => e.target instanceof Element && e.target.closest(".faq__item button") && ++answers === 3 && tellOnce("curious", CURIOUS),
      { signal },
    );

    await wait(1600);
    if (!quiet && !said.has("hello") && window.scrollY < window.innerHeight * 0.5) tellOnce("hello", HELLO);
    else if (stance === "away") rest();
  }

  async function beOnBrief(form: HTMLElement) {
    const observer = new ResizeObserver(standOnCard);
    observer.observe(document.body);
    cleanups.push(() => observer.disconnect());
    const inSight = () => host.getBoundingClientRect().top > 100;

    form.addEventListener(
      "focusin",
      (e) => {
        const r = (e.target as Element).getBoundingClientRect();
        lookAt(r.left + r.width / 2, r.top + r.height / 2);
      },
      { signal },
    );
    let met = false;
    form.addEventListener(
      "focusout",
      (e) => {
        if (met || !(e.target instanceof HTMLInputElement) || e.target.name !== "name" || !inSight()) return;
        const name = e.target.value.trim().split(/\s+/)[0];
        if (name.length < 2 || name.length > 20) return;
        met = true;
        tell(niceToMeet(name));
      },
      { signal },
    );
    form.addEventListener(
      "submit",
      () =>
        later(() => {
          const errors = form.querySelectorAll(".field.has-error").length;
          if (errors && inSight()) tell(formErrors(errors));
        }, 150),
      { signal },
    );
    const sent = new MutationObserver(async () => {
      if (!form.querySelector(".brief--done")) return;
      sent.disconnect();
      // The card shrinks to the confirmation: bring its top, and the companion, back into view.
      later(() => {
        standOnCard();
        const top = max(0, cardTop - puppet.scale * 1015 - 110);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(top);
        else window.scrollTo(0, top);
      }, 250);
      home = "up";
      await tell(BRIEF_SENT);
      resize();
      rest();
    });
    sent.observe(form, { childList: true, subtree: true });
    cleanups.push(() => sent.disconnect());

    await wait(1700);
    if (stance === "away") go(home);
    await wait(700);
    if (!phone()) tellOnce("brief", BRIEF_HELLO);
  }

  /* ---------- start and stop ---------- */
  host.classList.toggle("is-on-brief", place === "brief");
  go("away");
  puppet.ready.then(
    () => {
      if (signal.aborted) return;
      resize();
      last = now();
      tick();
      if (place === "lost") beLost();
      else if (card) beOnBrief(card);
      else beHome();
    },
    () => stop(), // artwork didn't load: leave the page as it was
  );

  function stop() {
    life.abort();
    cancelAnimationFrame(frame);
    window.clearInterval(boredom);
    timers.forEach((id) => window.clearTimeout(id));
    cleanups.forEach((fn) => fn());
    host.replaceChildren();
  }
  return stop;
}
