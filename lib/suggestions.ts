import type { OccasionId } from "./occasions";

export const RELATIONSHIPS = ["partner", "friend", "family", "colleague"] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  partner: "Partner",
  friend: "Friend",
  family: "Family",
  colleague: "Colleague",
};

type Coupon = { emoji: string; title: string };

export const COUPON_IDEAS: Record<Relationship, Coupon[]> = {
  partner: [
    { emoji: "🥞", title: "Breakfast in bed" },
    { emoji: "🎬", title: "Movie night, your pick" },
    { emoji: "💆", title: "A long back massage" },
    { emoji: "🍝", title: "I cook your favorite dinner" },
    { emoji: "🧽", title: "I do the dishes for a week" },
    { emoji: "🗺️", title: "A surprise date, planned by me" },
    { emoji: "📵", title: "A phone-free evening, just us" },
    { emoji: "☕", title: "Coffee in bed for a week" },
  ],
  friend: [
    { emoji: "🍕", title: "Pizza night on me" },
    { emoji: "🎤", title: "Karaoke night, I sing first" },
    { emoji: "📞", title: "One 2 a.m. call, no questions asked" },
    { emoji: "🍸", title: "First round's on me" },
    { emoji: "🎮", title: "Game night at mine" },
    { emoji: "🐶", title: "I pet-sit for a weekend" },
    { emoji: "🛍️", title: "A shopping trip, I carry the bags" },
  ],
  family: [
    { emoji: "🍰", title: "I bake your favorite cake" },
    { emoji: "🧹", title: "I clean the whole house" },
    { emoji: "🍳", title: "Sunday breakfast, made by me" },
    { emoji: "🚗", title: "Your driver for a day" },
    { emoji: "🎲", title: "A board game night" },
    { emoji: "📞", title: "A long phone call every week" },
    { emoji: "🌷", title: "A day in the garden together" },
  ],
  colleague: [
    { emoji: "☕", title: "Coffee's on me" },
    { emoji: "🍜", title: "Lunch on me" },
    { emoji: "📋", title: "I take one boring task off your plate" },
    { emoji: "🍪", title: "A box of cookies" },
    { emoji: "🎧", title: "One meeting-free hour, guarded by me" },
    { emoji: "🌱", title: "I water your plants for a week" },
  ],
};

export const REASON_IDEAS: Record<Relationship, string[]> = {
  partner: [
    "Your laugh",
    "How you make every room feel like home",
    "The way you look at me",
    "How you always know what I need",
    "Your terrible jokes (I love them)",
    "That you're my favorite person to do nothing with",
  ],
  friend: [
    "You always pick up the phone",
    "How you hype me up",
    "You know all my secrets and still like me",
    "Every inside joke we have",
    "You make the boring stuff fun",
    "You tell me the truth, even when it's hard",
  ],
  family: [
    "You always believed in me",
    "How you make everyone feel welcome",
    "Your advice (I do listen)",
    "Your hugs",
    "Your stories",
    "How hard you work for all of us",
  ],
  colleague: [
    "You make Mondays bearable",
    "You always help, even when you're busy",
    "Your calm in a crisis",
    "Your great ideas",
    "You make the whole team better",
  ],
};

export const MEMORY_PROMPTS = [
  "The day we met",
  "Our best trip",
  "When we laughed the hardest",
  "A small moment I loved",
  "The time you saved me",
];

export const LETTER_PROMPTS = [
  "something you're grateful for this year",
  "a moment you'll never forget",
  "what you admire about them",
  "what you wish for them next year",
];

export const EMOJI_CHOICES = [
  "✨", "❤️", "🎄", "🎁", "🏔️", "🌊", "🍜", "🎢", "☕", "🎬", "🍕", "🐶",
  "🌷", "📸", "🎶", "🚗", "✈️", "🏡", "🌙", "🥂", "🎂", "💃", "🧸", "📚",
];

export function defaultReasonsTitle(occasion: OccasionId, relationship: Relationship): string {
  if (occasion === "thanks") return "Things I'm grateful for";
  if (occasion === "newyear") return "What I'm grateful for this year";
  switch (relationship) {
    case "friend":
      return "Why you're the best";
    case "colleague":
      return "Things I appreciate about you";
    default:
      return "Things I love about you";
  }
}
