import mongoose from "mongoose";

const FileSchema = new mongoose.Schema(
  {
    url: { type: String, default: "" },
    path: { type: String, default: "" },
    contentType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    name: { type: String, default: "" }
  },
  { _id: false }
);

const ProviderProfileSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, index: true, required: true },
    basic: {
      fullName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" }
    },
    business: {
      businessName: { type: String, default: "" },
      description: { type: String, default: "" },
      address: { type: String, default: "" },
      city: { type: String, default: "" },
      country: { type: String, default: "" },
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 }
    },
    portfolio: {
      certifications: { type: [FileSchema], default: [] },
      portfolioImages: { type: [FileSchema], default: [] },
      menuFiles: { type: [FileSchema], default: [] },
      safetyDocs: { type: [FileSchema], default: [] }
    },
    selfAssessment: {
      hygieneCertified: { type: Boolean, default: false },
      allergyAware: { type: Boolean, default: false },
      canHandleLargeGroups: { type: Boolean, default: false },
      hasPublicLiabilityInsurance: { type: Boolean, default: false },
      notes: { type: String, default: "" }
    },
    draft: {
      isDraft: { type: Boolean, default: true },
      step: { type: Number, default: 1 }
    }
  },
  { timestamps: true }
);

export default mongoose.model("ProviderProfile", ProviderProfileSchema);
