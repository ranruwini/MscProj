import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { requireRole } from "../../middleware/requireRole.js";
import Order from "./order.model.js";

const router = Router();

router.get("/customer/mine", requireAuth, attachDbUser, requireRole("customer"), async (req, res, next) => {
  try {
    const items = await Order.find({ customerUid: req.auth.uid }).sort({ createdAt: -1 }).limit(200);
    res.json({ items });
  } catch (e) { next(e); }
});

router.get("/provider/mine", requireAuth, attachDbUser, requireRole("provider"), async (req, res, next) => {
  try {
    const items = await Order.find({ providerUid: req.auth.uid }).sort({ createdAt: -1 }).limit(200);
    res.json({ items });
  } catch (e) { next(e); }
});

export default router;
