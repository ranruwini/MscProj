import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { validate } from "../../middleware/validate.js";
import Review from "./review.model.js";
import Booking from "../bookings/booking.model.js";
import Order from "../orders/order.model.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const targetType = req.query.targetType;
    const targetId = req.query.targetId;
    const q = {};
    if (targetType) q.targetType = targetType;
    if (targetId) q.targetId = targetId;
    const items = await Review.find(q).sort({ createdAt: -1 }).limit(300);
    res.json({ items });
  } catch (e) { next(e); }
});

const CreateSchema = z.object({
  body: z.object({
    targetType: z.enum(["package", "product", "provider"]),
    targetId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().optional().default("")
  })
});

router.post("/", requireAuth, attachDbUser, validate(CreateSchema), async (req, res, next) => {
  try {
    if (!req.dbUser || req.dbUser.role !== "customer") {
      return res.status(403).json({ message: "Customers only" });
    }
    const { targetType, targetId, rating, comment } = req.validated.body;

    // Verified rule: only allow verified reviews if user has paid booking/order
    let verified = false;
    if (targetType === "package") {
      const b = await Booking.findOne({ customerUid: req.auth.uid, packageId: targetId, paymentStatus: "paid" });
      verified = !!b;
    }
    if (targetType === "product") {
      const o = await Order.findOne({ customerUid: req.auth.uid, status: "paid", "items.productId": targetId });
      verified = !!o;
    }

    const item = await Review.create({
      targetType,
      targetId,
      customerUid: req.auth.uid,
      rating,
      comment,
      verified
    });

    res.json({ item });
  } catch (e) {
    if (e?.code === 11000) return res.status(409).json({ message: "You already reviewed this item." });
    next(e);
  }
});

export default router;
