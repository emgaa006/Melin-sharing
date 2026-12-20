import type { MelodyId } from "./melodies";

export const OCCASION_IDS = ["christmas", "newyear", "birthday", "love", "thanks", "friendship"] as const;
export type OccasionId = (typeof OCCASION_IDS)[number];

export type EffectMode = "snow" | "confetti" | "fireworks" | "hearts" | "sparkles";

export interface Palette {
  /** page background, top and bottom of the gradient */
  bg: string;
  bg2: string;
  /** text on the background */
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  /** paper cards (letters, coupons) */
  paper: string;
  paperInk: string;
  /** the gift box */
  box: string;
  boxShade: string;
  ribbon: string;
  particles: string[];
  /** true when the background is dark */
  dark: boolean;
}

export interface Occasion {
  id: OccasionId;
  label: string;
  emoji: string;
  blurb: string;
  effect: EffectMode;
  melody: MelodyId;
  palette: Palette;
  headline: (to: string) => string;
  finale: string;
  reasonsTitle: string;
}

export const OCCASIONS: Record<OccasionId, Occasion> = {
  christmas: {
    id: "christmas",
    label: "Christmas",
    emoji: "🎄",
    blurb: "Snow, a music box and a present to unwrap",
    effect: "snow",
    melody: "jingle",
    palette: {
      bg: "#0d2a1e",
      bg2: "#143d2b",
      ink: "#fbf4e4",
      muted: "#b9cdbd",
      accent: "#e9b949",
      accent2: "#d9434d",
      paper: "#fcf5e6",
      paperInk: "#2b2218",
      box: "#b9252f",
      boxShade: "#8a1a23",
      ribbon: "#e9b949",
      particles: ["#ffffff", "#f6f1e3", "#dfe9e2"],
      dark: true,
    },
    headline: (to) => `Merry Christmas, ${to}!`,
    finale: "Merry Christmas",
    reasonsTitle: "Things I love about you",
  },
  newyear: {
    id: "newyear",
    label: "New Year",
    emoji: "🥂",
    blurb: "Midnight blue, gold and fireworks",
    effect: "fireworks",
    melody: "auld",
    palette: {
      bg: "#0a0f2c",
      bg2: "#1b2156",
      ink: "#f8f4ea",
      muted: "#b8bde0",
      accent: "#f3d27e",
      accent2: "#93a9ff",
      paper: "#fdf8ec",
      paperInk: "#1d1d33",
      box: "#16193a",
      boxShade: "#0c0e24",
      ribbon: "#f3d27e",
      particles: ["#f3d27e", "#ffffff", "#93a9ff", "#ffb4c8"],
      dark: true,
    },
    headline: (to) => `Happy New Year, ${to}!`,
    finale: "Here's to the year ahead",
    reasonsTitle: "What I'm grateful for this year",
  },
  birthday: {
    id: "birthday",
    label: "Birthday",
    emoji: "🎂",
    blurb: "Candy colors and a burst of confetti",
    effect: "confetti",
    melody: "birthday",
    palette: {
      bg: "#ffe9dc",
      bg2: "#ffd3e2",
      ink: "#3b1a46",
      muted: "#7d5a85",
      accent: "#ff4f81",
      accent2: "#2bb3a9",
      paper: "#ffffff",
      paperInk: "#3b1a46",
      box: "#2bb3a9",
      boxShade: "#1f8a82",
      ribbon: "#ff4f81",
      particles: ["#ff4f81", "#2bb3a9", "#ffc145", "#7a5cff", "#ff8a5c"],
      dark: false,
    },
    headline: (to) => `Happy birthday, ${to}!`,
    finale: "Happy birthday",
    reasonsTitle: "Things I love about you",
  },
  love: {
    id: "love",
    label: "Love",
    emoji: "💌",
    blurb: "Deep rose, floating hearts, a love letter",
    effect: "hearts",
    melody: "lullaby",
    palette: {
      bg: "#3a0d1e",
      bg2: "#6a1836",
      ink: "#fff0f3",
      muted: "#f1b8c6",
      accent: "#ff8fab",
      accent2: "#ffd6a5",
      paper: "#fff7f8",
      paperInk: "#3a0d1e",
      box: "#ffdfe6",
      boxShade: "#f3bccb",
      ribbon: "#d1365a",
      particles: ["#ff8fab", "#ff5c8a", "#ffd6e0", "#ffffff"],
      dark: true,
    },
    headline: (to) => `${to}, this is for you`,
    finale: "With all my love",
    reasonsTitle: "Things I love about you",
  },
  thanks: {
    id: "thanks",
    label: "Thank you",
    emoji: "🌻",
    blurb: "Warm sunshine and a heartfelt thank-you",
    effect: "sparkles",
    melody: "joy",
    palette: {
      bg: "#fbf0d9",
      bg2: "#f5ddb2",
      ink: "#3a2a12",
      muted: "#7a6440",
      accent: "#dd7a1c",
      accent2: "#5f8f45",
      paper: "#fffdf6",
      paperInk: "#3a2a12",
      box: "#5f8f45",
      boxShade: "#47703a",
      ribbon: "#f4c430",
      particles: ["#f4c430", "#dd7a1c", "#ffe8a3", "#ffffff"],
      dark: false,
    },
    headline: (to) => `Thank you, ${to}!`,
    finale: "Thank you, truly",
    reasonsTitle: "Things I'm grateful for",
  },
  friendship: {
    id: "friendship",
    label: "Friendship",
    emoji: "🫶",
    blurb: "Bright, playful and full of inside jokes",
    effect: "confetti",
    melody: "twinkle",
    palette: {
      bg: "#e6f0ff",
      bg2: "#f6e6ff",
      ink: "#1f2352",
      muted: "#5d6191",
      accent: "#6a5cff",
      accent2: "#ff9f1c",
      paper: "#ffffff",
      paperInk: "#1f2352",
      box: "#ff9f1c",
      boxShade: "#e0820a",
      ribbon: "#6a5cff",
      particles: ["#6a5cff", "#ff9f1c", "#2ec4b6", "#ff5d8f", "#ffd23f"],
      dark: false,
    },
    headline: (to) => `${to}, you're the best`,
    finale: "Lucky to have you",
    reasonsTitle: "Why you're the best",
  },
};

export function isOccasionId(v: unknown): v is OccasionId {
  return typeof v === "string" && (OCCASION_IDS as readonly string[]).includes(v);
}
