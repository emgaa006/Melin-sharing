import { COUPON_IDEAS, LETTER_PROMPTS } from "./suggestions";
import type { OccasionId } from "./occasions";

export interface SeoBlock {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
}

export interface SeoPage {
  slug: string;
  title: string;
  description: string;
  occasion: OccasionId;
  intro: string;
  blocks: SeoBlock[];
  cta: string;
}

export const SEO_PAGES: SeoPage[] = [
  {
    slug: "last-minute-christmas-gift",
    title: "A last-minute Christmas gift that still feels personal",
    description:
      "Out of time? Make a personal digital gift with memories, a letter and coupons in about three minutes. Send it as a link or print a QR card for under the tree.",
    occasion: "christmas",
    intro:
      "The shipping deadlines have passed and the shops are a scrum. The good news: the gifts people remember are rarely the expensive ones. They're the ones that show you were paying attention.",
    blocks: [
      {
        heading: "Why a digital gift works when you're out of time",
        list: [
          "It arrives instantly, wherever they are, on Christmas morning or the minute you finish it.",
          "Nothing to ship, wrap or queue for.",
          "It's about the two of you, not about the price tag.",
          "You can still hand something over: print a little card with a QR code and put it in an envelope.",
        ],
      },
      {
        heading: "What to put inside",
        list: [
          "One memory from this year, with the small detail that made it yours.",
          "Three to five things you love about them. Specific beats grand: \"how you sing in the car\" beats \"you're amazing\".",
          "A short letter. Start with what you're grateful for and end with what you're looking forward to.",
          "A few coupons they can redeem in the new year.",
        ],
      },
      {
        heading: "Coupon ideas that cost little or nothing",
        list: [...COUPON_IDEAS.partner, ...COUPON_IDEAS.friend.slice(0, 3), ...COUPON_IDEAS.family.slice(0, 2)].map(
          (c) => `${c.emoji} ${c.title}`,
        ),
      },
      {
        heading: "How to give it",
        paragraphs: [
          "Send the link in a message on Christmas morning, or print the QR card and tuck it into a stocking. If you finish early, Premium can keep it wrapped with a countdown until the moment you choose, like 18:00 on Christmas Eve.",
        ],
      },
    ],
    cta: "Make a Christmas gift",
  },
  {
    slug: "digital-coupon-book",
    title: "Make a digital coupon book, free",
    description:
      "Make a coupon book they can redeem with a tap: breakfast in bed, movie night, a day off chores. Free to make and send as a link.",
    occasion: "love",
    intro:
      "A coupon book is a handful of promises: breakfast in bed, a movie night of their choosing, a week without doing the dishes. The digital kind can't get lost in a drawer, and redeeming one takes a tap.",
    blocks: [
      {
        heading: "How redeeming works",
        paragraphs: [
          "Each coupon looks like a little ticket with a perforated stub. When they want to use one, they tap Redeem and confirm. It gets a stamp with the date, and they can send you a message straight away so you know it's time to make pancakes.",
        ],
      },
      { heading: "Ideas for a partner", list: COUPON_IDEAS.partner.map((c) => `${c.emoji} ${c.title}`) },
      { heading: "Ideas for a friend", list: COUPON_IDEAS.friend.map((c) => `${c.emoji} ${c.title}`) },
      { heading: "Ideas for family", list: COUPON_IDEAS.family.map((c) => `${c.emoji} ${c.title}`) },
      {
        heading: "Tips for coupons people actually use",
        list: [
          "Be specific: \"pancakes with the good syrup\" is more tempting than \"breakfast\".",
          "Add small print for fun, like \"valid on rainy Sundays\".",
          "Mix effort and indulgence: one chore, one treat, one experience.",
        ],
      },
    ],
    cta: "Make a coupon book",
  },
  {
    slug: "online-love-letter",
    title: "Write an online love letter they'll open like a present",
    description:
      "Write a love letter that arrives wrapped: they tap the bow, a music box plays, and your letter appears on paper with your seal. Free to make.",
    occasion: "love",
    intro:
      "A letter is still the most personal thing you can give. An online one can arrive tonight, wrapped like a present, with a music box playing while they read it.",
    blocks: [
      {
        heading: "What makes it feel special",
        list: [
          "They unwrap it first: a present with a bow, then your words.",
          "The letter appears on paper with a wax seal in your initial.",
          "You can add memories, the little things you love, and a song to play at the end.",
        ],
      },
      {
        heading: "Not sure what to write?",
        paragraphs: ["Pick one or two of these and write a few honest sentences about each:"],
        list: [...LETTER_PROMPTS, "the moment you knew", "a habit of theirs you secretly love", "what an ordinary Tuesday with them is like"],
      },
      {
        heading: "Make it open at the right moment",
        paragraphs: [
          "With Premium, the gift can stay wrapped with a countdown until a date and time you choose: an anniversary, Valentine's Day, or the morning they land after a long trip.",
        ],
      },
    ],
    cta: "Write your letter",
  },
];

export function seoPage(slug: string): SeoPage | undefined {
  return SEO_PAGES.find((p) => p.slug === slug);
}
