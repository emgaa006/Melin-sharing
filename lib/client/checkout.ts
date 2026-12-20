export type CheckoutResult = { url: string } | { notice: string };

/** Starts Stripe Checkout for a gift. Returns a URL to go to, or a notice to show. */
export async function startCheckout(id: string, token: string): Promise<CheckoutResult> {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json", "x-edit-token": token },
      body: JSON.stringify({ id }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 503) {
      return { notice: "Premium opens very soon. Your gift already works with the free features." };
    }
    if (!res.ok || !data.url) return { notice: data.message ?? "Couldn't open checkout. Please try again." };
    return { url: data.url };
  } catch {
    return { notice: "Couldn't reach the server. Check your connection and try again." };
  }
}
