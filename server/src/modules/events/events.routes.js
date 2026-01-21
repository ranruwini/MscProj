import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { requireRole } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import Event from "./event.model.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const items = await Event.find({}).sort({ startDate: 1 }).limit(300);
    res.json({ items });
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const item = await Event.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ item });
  } catch (e) { next(e); }
});

const UpsertSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().optional().default(""),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    location: z.string().optional().default(""),
    city: z.string().optional().default(""),
    country: z.string().optional().default(""),
    coverImage: z.string().optional().default(""),
    tags: z.array(z.string()).optional().default([])
  })
});

router.post("/", requireAuth, attachDbUser, requireRole("admin"), validate(UpsertSchema), async (req, res, next) => {
  try {
    const b = req.validated.body;
    const item = await Event.create({
      ...b,
      startDate: new Date(b.startDate),
      endDate: new Date(b.endDate),
      createdByUid: req.auth.uid
    });
    res.json({ item });
  } catch (e) { next(e); }
});

router.put("/:id", requireAuth, attachDbUser, requireRole("admin"), validate(UpsertSchema), async (req, res, next) => {
  try {
    const b = req.validated.body;
    const item = await Event.findByIdAndUpdate(
      req.params.id,
      { ...b, startDate: new Date(b.startDate), endDate: new Date(b.endDate) },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ item });
  } catch (e) { next(e); }
});

router.delete("/:id", requireAuth, attachDbUser, requireRole("admin"), async (req, res, next) => {
  try {
    const item = await Event.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
