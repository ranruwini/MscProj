import { Router } from "express";
import { z } from "zod";
import User from "../users/user.model.js";
import ProviderProfile from "./providerProfile.model.js";
import PractitionerProfile from "./practitionerProfile.model.js";
import { requireAuth } from "../../middleware/auth.js";
import { attachDbUser } from "../../middleware/attachDbUser.js";
import { validate } from "../../middleware/validate.js";

const router = Router();

const CustomerSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    phone: z.string().optional().default(""),
    email: z.string().email()
  })
});

router.post(
  "/customer",
  requireAuth,
  validate(CustomerSchema),
  async (req, res, next) => {
    try {
      const { name, phone, email } = req.validated.body;
      // Upsert user
      const user = await User.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          firebaseUid: req.auth.uid,
          name,
          phone: phone || "",
          email,
          role: "customer",
          approvalStatus: "approved"
        },
        { upsert: true, new: true }
      );
      res.json({ user });
    } catch (e) {
      next(e);
    }
  }
);

const ProviderDraftSchema = z.object({
  body: z.object({
    basic: z.any().optional(),
    business: z.any().optional(),
    portfolio: z.any().optional(),
    selfAssessment: z.any().optional(),
    step: z.number().int().min(1).max(4).optional()
  })
});

router.post(
  "/provider/draft",
  requireAuth,
  validate(ProviderDraftSchema),
  async (req, res, next) => {
    try {
      const patch = req.validated.body;
      const profile = await ProviderProfile.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          $set: {
            ...(patch.basic ? { basic: { ...patch.basic } } : {}),
            ...(patch.business ? { business: { ...patch.business } } : {}),
            ...(patch.portfolio ? { portfolio: { ...patch.portfolio } } : {}),
            ...(patch.selfAssessment ? { selfAssessment: { ...patch.selfAssessment } } : {}),
            ...(patch.step ? { "draft.step": patch.step } : {})
          },
          $setOnInsert: { firebaseUid: req.auth.uid, "draft.isDraft": true }
        },
        { upsert: true, new: true }
      );
      res.json({ profile });
    } catch (e) {
      next(e);
    }
  }
);

const ProviderSubmitSchema = z.object({
  body: z.object({
    basic: z.object({ fullName: z.string().min(1), email: z.string().email(), phone: z.string().optional().default("") }),
    business: z.object({
      businessName: z.string().min(1),
      description: z.string().optional().default(""),
      address: z.string().optional().default(""),
      city: z.string().optional().default(""),
      country: z.string().optional().default(""),
      lat: z.number().optional().default(0),
      lng: z.number().optional().default(0)
    }),
    portfolio: z.any().optional().default({}),
    selfAssessment: z.any().optional().default({})
  })
});

router.post(
  "/provider/submit",
  requireAuth,
  validate(ProviderSubmitSchema),
  async (req, res, next) => {
    try {
      const payload = req.validated.body;
      const profile = await ProviderProfile.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          firebaseUid: req.auth.uid,
          ...payload,
          draft: { isDraft: false, step: 4 }
        },
        { upsert: true, new: true }
      );

      const user = await User.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          firebaseUid: req.auth.uid,
          name: payload.basic.fullName,
          email: payload.basic.email,
          phone: payload.basic.phone || "",
          role: "provider",
          approvalStatus: "pending",
          profileRef: profile._id
        },
        { upsert: true, new: true }
      );

      res.json({ user, profile });
    } catch (e) {
      next(e);
    }
  }
);

const PractitionerDraftSchema = z.object({
  body: z.object({
    personal: z.any().optional(),
    expertise: z.any().optional(),
    documents: z.any().optional(),
    step: z.number().int().min(1).max(3).optional()
  })
});

router.post(
  "/practitioner/draft",
  requireAuth,
  validate(PractitionerDraftSchema),
  async (req, res, next) => {
    try {
      const patch = req.validated.body;
      const profile = await PractitionerProfile.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          $set: {
            ...(patch.personal ? { personal: { ...patch.personal } } : {}),
            ...(patch.expertise ? { expertise: { ...patch.expertise } } : {}),
            ...(patch.documents ? { documents: { ...patch.documents } } : {}),
            ...(patch.step ? { "draft.step": patch.step } : {})
          },
          $setOnInsert: { firebaseUid: req.auth.uid, "draft.isDraft": true }
        },
        { upsert: true, new: true }
      );
      res.json({ profile });
    } catch (e) {
      next(e);
    }
  }
);

const PractitionerSubmitSchema = z.object({
  body: z.object({
    personal: z.object({ fullName: z.string().min(1), email: z.string().email(), phone: z.string().optional().default("") }),
    expertise: z.object({ tags: z.array(z.string()).optional().default([]), bio: z.string().optional().default(""), languages: z.array(z.string()).optional().default([]) }),
    documents: z.any().optional().default({})
  })
});

router.post(
  "/practitioner/submit",
  requireAuth,
  validate(PractitionerSubmitSchema),
  async (req, res, next) => {
    try {
      const payload = req.validated.body;
      const profile = await PractitionerProfile.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          firebaseUid: req.auth.uid,
          ...payload,
          draft: { isDraft: false, step: 3 }
        },
        { upsert: true, new: true }
      );

      const user = await User.findOneAndUpdate(
        { firebaseUid: req.auth.uid },
        {
          firebaseUid: req.auth.uid,
          name: payload.personal.fullName,
          email: payload.personal.email,
          phone: payload.personal.phone || "",
          role: "practitioner",
          approvalStatus: "pending",
          profileRef: profile._id
        },
        { upsert: true, new: true }
      );

      res.json({ user, profile });
    } catch (e) {
      next(e);
    }
  }
);

router.get("/me", requireAuth, attachDbUser, async (req, res) => {
  res.json({ auth: req.auth, user: req.dbUser });
});

export default router;
