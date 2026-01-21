import mongoose from "mongoose";

const SlotSchema = new mongoose.Schema(
  { label: String, start: String, end: String },
  { _id: false }
);

const PackageSchema = new mongoose.Schema(
  {
    providerUid: { type: String, index: true, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: { type: [String], default: [] },
    priceCents: { type: Number, required: true },
    currency: { type: String, default: "eur" },
    city: { type: String, default: "" },
    country: { type: String, default: "" },
    durationMins: { type: Number, default: 120 },
    maxGuests: { type: Number, default: 10 },
    cuisineTags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    availableDays: { type: [Number], default: [0,1,2,3,4,5,6] },
    slots: { type: [SlotSchema], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model("Package", PackageSchema);
