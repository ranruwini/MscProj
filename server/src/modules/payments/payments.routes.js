import { Router } from "express";
import { z } from "zod";
import { stripe } from "../../config/stripe.js";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { validate } from "../../middleware/validate.js";
import Booking from "../bookings/booking.model.js";
import Order from "../orders/order.model.js";
import Package from "../packages/package.model.js";
import Product from "../products/product.model.js";

const router = Router();

const PackageIntentSchema = z.object({
  body: z.object({
    packageId: z.string().min(1),
    date: z.string().min(8),
    slotLabel: z.string().min(1),
    guests: z.number().int().min(1).optional().default(1)
  })
});

router.post(
  "/package-intent",
  requireAuth,
  attachDbUser,
  validate(PackageIntentSchema),
  async (req, res, next) => {
    try {
      if (!req.dbUser || req.dbUser.role !== "customer") {
        return res.status(403).json({ message: "Customers only" });
      }
      const { packageId, date, slotLabel, guests } = req.validated.body;
      const pkg = await Package.findById(packageId);
      if (!pkg || !pkg.active) return res.status(404).json({ message: "Package not found" });

      // Create booking (unique index prevents double-booking)
      const booking = await Booking.create({
        packageId: pkg._id,
        providerUid: pkg.providerUid,
        customerUid: req.auth.uid,
        date,
        slotLabel,
        guests,
        amountCents: pkg.priceCents,
        currency: pkg.currency,
        paymentStatus: "pending"
      });

      const intent = await stripe.paymentIntents.create({
        amount: pkg.priceCents,
        currency: pkg.currency,
        automatic_payment_methods: { enabled: true },
        metadata: {
          type: "booking",
          bookingId: String(booking._id)
        }
      });

      booking.stripePaymentIntentId = intent.id;
      await booking.save();

      res.json({ clientSecret: intent.client_secret, bookingId: booking._id });
    } catch (e) {
      // Handle duplicate booking nicely
      if (e?.code === 11000) {
        return res.status(409).json({ message: "This slot is already booked. Please pick another." });
      }
      next(e);
    }
  }
);

const OrderIntentSchema = z.object({
  body: z.object({
    providerUid: z.string().min(1),
    items: z.array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1),
        variantName: z.string().optional().default("")
      })
    )
  })
});

router.post(
  "/order-intent",
  requireAuth,
  attachDbUser,
  validate(OrderIntentSchema),
  async (req, res, next) => {
    try {
      if (!req.dbUser || req.dbUser.role !== "customer") {
        return res.status(403).json({ message: "Customers only" });
      }
      const { providerUid, items } = req.validated.body;

      const products = await Product.find({ _id: { $in: items.map((i) => i.productId) }, providerUid, active: true });
      if (products.length !== items.length) {
        return res.status(400).json({ message: "One or more items are invalid" });
      }

      let subtotal = 0;
      const orderItems = items.map((i) => {
        const p = products.find((x) => String(x._id) === i.productId);
        const price = p.basePriceCents;
        subtotal += price * i.quantity;
        return {
          productId: p._id,
          title: p.title,
          unitPriceCents: price,
          quantity: i.quantity,
          variantName: i.variantName || ""
        };
      });

      const order = await Order.create({
        customerUid: req.auth.uid,
        providerUid,
        items: orderItems,
        subtotalCents: subtotal,
        currency: "eur",
        status: "pending"
      });

      const intent = await stripe.paymentIntents.create({
        amount: subtotal,
        currency: "eur",
        automatic_payment_methods: { enabled: true },
        metadata: {
          type: "order",
          orderId: String(order._id)
        }
      });

      order.stripePaymentIntentId = intent.id;
      await order.save();

      res.json({ clientSecret: intent.client_secret, orderId: order._id });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
