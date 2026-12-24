import { CONTACT_HREF, START_PROJECT } from "../content";
import type { ActName, Mood, Stance } from "./moves";

/** Everything the companion says, and what it does while saying it (design.md → Companion). */
export type Line = {
  text: string;
  mood?: Mood;
  act?: ActName;
  /** Links under the text. Left out on phones, where one CTA shows at a time. */
  links?: { label: string; href: string }[];
  /** How long the bubble stays once written, ms. Defaults to a reading time. */
  hold?: number;
  /** Hold this stance while speaking (lying down). */
  stay?: Stance;
  /** Desktop: say it from the empty space under this element instead of the bottom right. */
  beside?: string;
  /** Follows on once this line is finished. */
  then?: Line;
};
/** Poked too often: says `hide`, disappears, peeks out and comes back with `back`. */
export type Hide = { hide: string; back: string };

const startProject = { label: "Start a project", href: START_PROJECT.href };
const askUs = { label: "Ask us directly", href: CONTACT_HREF };

/* ---------- home ---------- */

export const HELLO: Line = { text: "Hey! I'll be down here if you need me.", act: "wave", mood: "happy" };

/** One line per section, the first time the visitor comes to rest there. */
export const STOPS: [selector: string, line: Line][] = [
  ["#story", { text: "Five routes, all packed. Guess which one I take.", act: "point" }],
  ["#services", { text: "Not sure which one you need? Tell us the problem instead.", act: "think", links: [{ label: "Tell us", href: CONTACT_HREF }] }],
  [".process", { text: "Four steps. No detours, I checked.", act: "march" }],
  ["#faq", { text: "Question not on the list? I'll walk you over.", act: "think", links: [askUs], beside: ".faq__side" }],
  ["#contact", { text: "You came all this way. Shall we?", act: "dance", hold: 4600 }],
];

/** Services: they've stayed a while, or tried several disciplines on the dial. Only one of the two per visit. */
export const LINGERING: Line = { text: "Still weighing it up? Tell us the goal, we'll map the route.", act: "think", links: [{ label: "Help me choose", href: CONTACT_HREF }] };
export const PICKING: Line = { text: "Can't pick just one? Good. They work better together.", act: "proud", links: [{ label: "Mix a few", href: CONTACT_HREF }] };

/** Work: looking along the projects without opening any, then after closing the first, the third and the last one. */
export const BROWSING: Line = { text: "Psst. They open up. Pick one.", act: "point" };
export const AFTER_CASE: Line = { text: "Like that one? Yours could be next.", act: "cheer", links: [startProject] };
export const AFTER_THREE: Line = { text: "Three so far. Which one feels closest to yours?", act: "think", links: [{ label: "Tell us", href: CONTACT_HREF }] };
export const AFTER_ALL: Line = { text: "That's all of them! There's room for one more, though.", act: "dance", links: [startProject] };

/** The bottom of the page: after a proper look round, or after racing past everything. */
export const THE_END: Line = { text: "And that's the whole route. Ready to start yours?", act: "cheer", links: [startProject] };
export const THAT_WAS_QUICK: Line = { text: "That was quick! The work is worth a proper look.", act: "tilt", links: [{ label: "See the work", href: "#work" }] };

export const CURIOUS: Line = {
  text: "You're curious. I like that. Want to just ask us?",
  act: "pat",
  links: [askUs],
  beside: ".faq__side",
};

/** Tapped while peeking. */
export const GREETINGS: Line[] = [
  { text: "Hey! Looking for something?", act: "wave", links: [{ label: "See the work", href: "#work" }, startProject] },
  { text: "Five routes were taken. I liked the sixth.", act: "proud" },
  { text: "Go on, spin me. Drag left or right.", mood: "wink" },
];

/* ---------- 404 ---------- */

export const LOST_INTRO: Line[] = [
  { text: "Got misplaced?", mood: "huh", act: "lookaround", hold: 2100 },
  { text: "Hehe, you took the seventh route and landed here.", act: "tickle", mood: "happy", hold: 2800 },
  {
    text: "Need some help? I know the way back.",
    act: "wave",
    links: [
      { label: "Take me home", href: "/" },
      { label: "Show me the work", href: "/#work" },
    ],
    hold: 14000,
  },
];
export const WAY_HOME: Line = { text: "Good choice. Follow me!", mood: "happy", act: "march", hold: 2600 };
export const WAY_OUT: Line = { text: "Ooh, I know that one. Go!", mood: "happy", act: "point", hold: 2600 };

/* ---------- contact ---------- */

export const BRIEF_HELLO: Line = { text: "Rough ideas are fine. We'll shape them together.", act: "wave", mood: "happy" };
export const niceToMeet = (name: string): Line => ({ text: `Nice to meet you, ${name}!`, act: "wave", mood: "happy" });
export const formErrors = (count: number): Line => ({
  text: count > 1 ? "Almost. A few spots need a second look." : "Almost. One spot needs a second look.",
  act: "no",
  mood: "sad",
});
export const BRIEF_SENT: Line = { text: "Sent! That was the hard part.", act: "cheer", mood: "happy", hold: 4200 };

/* ---------- anywhere ---------- */

export const WOKEN: Line = { text: "I wasn't sleeping. I was thinking.", mood: "huh", act: "tilt" };
export const SPUN: Line = { text: "Whoa. Again!", act: "dizzy", hold: 2600 };
export const QUIET: Line = { text: "Okay, zipping it. Tap me if you need me.", mood: "wink", hold: 1800 };

/** A single, gentle tap: the answer depends on what was touched. */
export type Part = "head" | "phones" | "scarf" | "pack" | "foot" | "belly";
export const TOUCHED: Record<Part, Line[]> = {
  head: [
    { text: "Aw. Do that again.", act: "pat" },
    { text: "Careful with the helmet. It's my thinking one.", act: "pat" },
  ],
  phones: [{ text: "This is my favourite bit!", act: "dance", hold: 4200 }],
  scarf: [{ text: "Feel that? Wind from the next big thing.", act: "proud" }],
  pack: [{ text: "Spare routes. In case the sixth is busy.", act: "proud" }],
  foot: [{ text: "Hey, new shoes!", act: "hop" }],
  belly: [{ text: "Hehe, that tickles!", act: "tickle" }],
};

const lieDown = (text: string): Line => ({ text, act: "flop", stay: "lie", mood: "flat", hold: 7000 });
const POKED: Line = { text: "Five more minutes.", act: "flinch", stay: "lie", mood: "flat", hold: 6000 };

/** Quick repeated taps wind it up, one step at a time. Each place has its own story. */
export const WINDUP: Record<"home" | "lost" | "brief" | "faq", (Line | Hide)[]> = {
  home: [
    { text: "Hehe, stop it!", act: "tickle" },
    { text: "Wheee!", act: "spin", then: { text: "Whoa. Who's moving the page?", act: "dizzy", hold: 2600 } },
    lieDown("That's it. I'm lying down."),
    POKED,
    { hide: "Nobody's home.", back: "Is it safe?" },
  ],
  lost: [
    { text: "I'm lost, not deaf!", act: "tickle" },
    { text: "It's this way. No, wait. That way.", act: "lookaround", hold: 3000 },
    { text: "Fine, I'll go and check.", act: "run", hold: 3500, then: { text: "Nope. Dead end over there too.", act: "shrug" } },
    lieDown("Tell them I tried."),
    POKED,
    { hide: "404. Mascot not found.", back: "Okay, found myself." },
  ],
  brief: [
    { text: "Eyes on the form, please.", act: "tickle" },
    { text: "Fine, I won't peek at your answers.", act: "turnaway", hold: 3400 },
    { text: "That brief won't write itself, you know.", act: "impatient" },
    { hide: "I'll be behind the form.", back: "Done yet?" },
  ],
  faq: [
    { text: "Is that question nine?", act: "think" },
    { text: "No idea. The team will know, though.", act: "shrug" },
    lieDown("Too many questions. Lying down."),
    POKED,
    { hide: "Ask me something else.", back: "Easier one this time?" },
  ],
};
