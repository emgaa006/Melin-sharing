export const SITE_NAME = "Tinybow";

/** Absolute origin of the site, e.g. https://tinybow.vercel.app */
export function siteUrl(req?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (req) return new URL(req.url).origin;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export interface PriceConfig {
  cents: number;
  currency: string;
  label: string;
}

/** Premium price in the currency's smallest unit (cents). Defaults to $4.99. */
export function priceConfig(): PriceConfig {
  const rawCents = Number(process.env.PREMIUM_PRICE_CENTS);
  const cents = Number.isInteger(rawCents) && rawCents >= 50 && rawCents <= 100_000 ? rawCents : 499;
  const rawCurrency = (process.env.PREMIUM_CURRENCY || "usd").toLowerCase();
  const currency = /^[a-z]{3}$/.test(rawCurrency) ? rawCurrency : "usd";
  let label: string;
  try {
    label = new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
  } catch {
    return { cents: 499, currency: "usd", label: "$4.99" };
  }
  return { cents, currency, label };
}

export function ownerDetails() {
  return {
    name: process.env.OWNER_NAME?.trim() || "",
    email: process.env.CONTACT_EMAIL?.trim() || "",
    address: process.env.OWNER_ADDRESS?.trim() || "",
    vat: process.env.OWNER_VAT?.trim() || "",
  };
}
