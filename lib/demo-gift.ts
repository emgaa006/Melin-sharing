import type { StoredGift } from "./gift-schema";

/** The example gift shown on the landing page and at /g/demo. */
export const DEMO_GIFT: StoredGift = {
  id: "demo",
  occasion: "christmas",
  to: "Maya",
  from: "Leo",
  headline: "Merry Christmas, Maya!",
  intro: "I couldn't fit what I wanted to give you in a box. So I made you this instead.",
  memories: [
    {
      id: "cabin",
      emoji: "🏔️",
      title: "The cabin trip",
      text: "Three days of snow, one very stubborn fireplace, and you reading out loud until we both fell asleep.",
    },
    {
      id: "noodle",
      emoji: "🍜",
      title: "Our 2 a.m. noodle place",
      text: "You ordered for both of us like you'd been doing it for years. That's when I knew.",
    },
    {
      id: "rides",
      emoji: "🎢",
      title: "The day you made me ride it",
      text: "I screamed. You laughed. Completely worth it.",
    },
  ],
  reasonsTitle: "Things I love about you",
  reasons: [
    "The way you laugh at your own jokes before the punchline",
    "How you remember everyone's coffee order",
    "Your terrible, wonderful playlists",
    "That you always save me the last bite",
    "How brave you are, even when you don't feel like it",
  ],
  coupons: [
    { id: "pancake", emoji: "🥞", title: "Breakfast in bed", note: "Pancakes. Syrup. No questions asked." },
    { id: "movie", emoji: "🎬", title: "Movie night, your pick", note: "Even the three-hour one." },
    { id: "massage", emoji: "💆", title: "One long back massage", note: "Twenty minutes, minimum." },
    { id: "dishes", emoji: "🧽", title: "I do the dishes for a week", note: "Valid from December 26." },
  ],
  letter:
    "Maya,\n\nThis year was a lot. The new job, the move, the week the heating died in January. And somehow you made all of it feel like an adventure.\n\nThank you for the slow mornings, the long walks, and for laughing at my jokes even when they weren't funny (most of them).\n\nI can't wait to see what next year looks like with you in it.",
  signoff: "All my love,",
  song: null,
  revealAt: null,
  melody: "jingle",
  premium: true,
  createdAt: "2026-12-20T00:00:00.000Z",
  updatedAt: "2026-12-20T00:00:00.000Z",
  openedAt: null,
  paidAt: null,
  stripeSessionId: null,
  photoSlots: {},
  editTokenHash: "",
  reports: 0,
};
