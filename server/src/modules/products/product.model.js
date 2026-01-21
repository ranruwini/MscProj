import mongoose from "mongoose";

const VariantSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    priceCents: { type: Number, default: 0 },
    sku: { type: String, default: "" },
    stock: { type: Number, default: 0 }
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    providerUid: { type: String, index: true, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: { type: [String], default: [] },
    basePriceCents: { type: Number, required: true },
    currency: { type: String, default: "eur" },
    category: { type: String, default: "" },
    tags: { type: [String], default: [] },
    variants: { type: [VariantSchema], default: [] },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Product", ProductSchema);
