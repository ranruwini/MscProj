import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { requireRole } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import Package from "./package.model.js";

const router = Router();

router.get("/provider/mine", requireAuth, attachDbUser, requireRole("provider"), async (req, res, next) => {
  try {
    const items = await Package.find({ providerUid: req.auth.uid }).sort({ createdAt: -1 });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const q = { active: true };
    const city = req.query.city;
    const tag = req.query.tag;
    if (city) q.city = city;
    if (tag) q.cuisineTags = tag;
    const items = await Package.find(q).sort({ createdAt: -1 }).limit(200);
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const item = await Package.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ item });
  } catch (e) {
    next(e);
  }
});

const UpsertSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().optional().default(""),
    images: z.array(z.string()).optional().default([]),
    priceCents: z.number().int().min(1),
    currency: z.string().optional().default("eur"),
    city: z.string().optional().default(""),
    country: z.string().optional().default(""),
    durationMins: z.number().int().optional().default(120),
    maxGuests: z.number().int().optional().default(10),
    cuisineTags: z.array(z.string()).optional().default([]),
    availableDays: z.array(z.number().int()).optional().default([0,1,2,3,4,5,6]),
    slots: z.array(z.object({ label: z.string(), start: z.string(), end: z.string() })).optional().default([]),
    active: z.boolean().optional().default(true)
  })
});

router.post(
  "/",
  requireAuth,
  attachDbUser,
  requireRole("provider"),
  validate(UpsertSchema),
  async (req, res, next) => {
    try {
      if (req.dbUser.approvalStatus !== "approved") {
        return res.status(403).json({ message: "Account not approved yet" });
      }
      const item = await Package.create({
        providerUid: req.auth.uid,
        ...req.validated.body
      });
      res.json({ item });
    } catch (e) {
      next(e);
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  attachDbUser,
  requireRole("provider"),
  validate(UpsertSchema),
  async (req, res, next) => {
    try {
      const item = await Package.findOneAndUpdate(
        { _id: req.params.id, providerUid: req.auth.uid },
        req.validated.body,
        { new: true }
      );
      if (!item) return res.status(404).json({ message: "Not found" });
      res.json({ item });
    } catch (e) {
      next(e);
    }
  }
);

router.delete(
  "/:id",
  requireAuth,
  attachDbUser,
  requireRole("provider"),
  async (req, res, next) => {
    try {
      const item = await Package.findOneAndDelete({ _id: req.params.id, providerUid: req.auth.uid });
      if (!item) return res.status(404).json({ message: "Not found" });
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  }
);


export default router;
