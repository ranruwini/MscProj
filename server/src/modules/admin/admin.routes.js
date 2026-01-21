import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { requireRole } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import User from "../users/user.model.js";
import ProviderProfile from "../registrations/providerProfile.model.js";
import PractitionerProfile from "../registrations/practitionerProfile.model.js";
import { sendEmail } from "../../utils/email.js";

const router = Router();

router.get(
  "/registrations",
  requireAuth,
  attachDbUser,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const status = req.query.status || "pending";
      const role = req.query.role; // provider/practitioner
      const q = { approvalStatus: status };
      if (role) q.role = role;
      const users = await User.find(q).sort({ createdAt: -1 }).limit(200);

      const enrich = await Promise.all(
        users.map(async (u) => {
          let profile = null;
          if (u.role === "provider" && u.profileRef) profile = await ProviderProfile.findById(u.profileRef);
          if (u.role === "practitioner" && u.profileRef) profile = await PractitionerProfile.findById(u.profileRef);
          return { user: u, profile };
        })
      );

      res.json({ items: enrich });
    } catch (e) {
      next(e);
    }
  }
);

const DecisionSchema = z.object({
  body: z.object({ note: z.string().optional().default("") })
});

router.post(
  "/registrations/:userId/approve",
  requireAuth,
  attachDbUser,
  requireRole("admin"),
  validate(DecisionSchema),
  async (req, res, next) => {
    try {
      const u = await User.findByIdAndUpdate(
        req.params.userId,
        { approvalStatus: "approved", rejectionNote: "" },
        { new: true }
      );
      if (!u) return res.status(404).json({ message: "User not found" });

      await sendEmail({
        to: u.email,
        subject: "Culinary Connect — Registration Approved",
        html: `<p>Hello ${u.name || ""},</p><p>Your registration has been approved. You can now access your dashboard.</p>`
      });

      res.json({ user: u });
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  "/registrations/:userId/reject",
  requireAuth,
  attachDbUser,
  requireRole("admin"),
  validate(DecisionSchema),
  async (req, res, next) => {
    try {
      const note = req.validated.body.note || "";
      const u = await User.findByIdAndUpdate(
        req.params.userId,
        { approvalStatus: "rejected", rejectionNote: note },
        { new: true }
      );
      if (!u) return res.status(404).json({ message: "User not found" });

      await sendEmail({
        to: u.email,
        subject: "Culinary Connect — Registration Update",
        html: `<p>Hello ${u.name || ""},</p><p>Your registration requires changes.</p><p><b>Reason:</b> ${note || "Not provided"}</p>`
      });

      res.json({ user: u });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
