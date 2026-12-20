import type { OccasionId } from "./occasions";

const DAY = 86_400_000;

function daysUntil(now: Date, month: number, day: number): number {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const target = Date.UTC(now.getUTCFullYear(), month - 1, day);
  return Math.round((target - start) / DAY);
}

const inDays = (n: number, what: string) => (n === 1 ? `${what} is tomorrow.` : `${what} is in ${n} days.`);

/** A short, true line about the next gift moment. */
export function seasonalNudge(now: Date): { text: string; occasion: OccasionId } {
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  if (m === 12 && d < 24) return { text: inDays(daysUntil(now, 12, 24), "Christmas Eve"), occasion: "christmas" };
  if (m === 12 && d === 24) return { text: "It's Christmas Eve. There's still time.", occasion: "christmas" };
  if (m === 12 && d === 25) return { text: "Merry Christmas! Missed someone? It's not too late.", occasion: "christmas" };
  if (m === 12 && d < 31) return { text: inDays(daysUntil(now, 12, 31), "New Year's Eve"), occasion: "newyear" };
  if (m === 12 && d === 31) return { text: "It's New Year's Eve.", occasion: "newyear" };
  if (m === 1 || (m === 2 && d < 14)) return { text: inDays(daysUntil(now, 2, 14), "Valentine's Day"), occasion: "love" };
  if (m === 2 && d === 14) return { text: "It's Valentine's Day.", occasion: "love" };
  return { text: "Birthdays, anniversaries, thank-yous: there's always someone.", occasion: "birthday" };
}
