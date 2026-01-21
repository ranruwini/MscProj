import { stripe } from "../../config/stripe.js";
import Booking from "../bookings/booking.model.js";
import Order from "../orders/order.model.js";

export function stripeWebhookHandler(req, res) {
  const sig = req.headers["stripe-signature"];
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET missing");
    event = stripe.webhooks.constructEvent(req.body, sig, secret);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const obj = event.data.object;

  (async () => {
    try {
      if (event.type === "payment_intent.succeeded") {
        const meta = obj.metadata || {};
        if (meta.type === "booking" && meta.bookingId) {
          await Booking.findByIdAndUpdate(meta.bookingId, { paymentStatus: "paid" });
        }
        if (meta.type === "order" && meta.orderId) {
          await Order.findByIdAndUpdate(meta.orderId, { status: "paid" });
        }
      }
      if (event.type === "payment_intent.payment_failed") {
        const meta = obj.metadata || {};
        if (meta.type === "booking" && meta.bookingId) {
          await Booking.findByIdAndUpdate(meta.bookingId, { paymentStatus: "failed" });
        }
        if (meta.type === "order" && meta.orderId) {
          await Order.findByIdAndUpdate(meta.orderId, { status: "failed" });
        }
      }
      res.json({ received: true });
    } catch (e) {
      console.error("[stripe webhook] handler error", e);
      res.status(500).json({ received: false });
    }
  })();
}
