import { getStripe, handleWebhookEvent, type WebhookEventLike } from "@/lib/payments";
import { getStore } from "@/lib/storage";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new Response("Webhook not configured", { status: 404 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });
  const payload = await req.text();
  let event: WebhookEventLike;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret) as unknown as WebhookEventLike;
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  try {
    await handleWebhookEvent(getStore(), event);
    return Response.json({ received: true });
  } catch (e) {
    console.error("webhook handling failed", e);
    return new Response("Webhook handler failed", { status: 500 });
  }
}
