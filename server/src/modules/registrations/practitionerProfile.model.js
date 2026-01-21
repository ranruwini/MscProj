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

const PractitionerProfileSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, index: true, required: true },
    personal: {
      fullName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" }
    },
    expertise: {
      tags: { type: [String], default: [] },
      bio: { type: String, default: "" },
      languages: { type: [String], default: [] }
    },
    documents: {
      licenses: { type: [FileSchema], default: [] },
      certifications: { type: [FileSchema], default: [] }
    },
    draft: {
      isDraft: { type: Boolean, default: true },
      step: { type: Number, default: 1 }
    }
  },
  { timestamps: true }
);

export default mongoose.model("PractitionerProfile", PractitionerProfileSchema);
