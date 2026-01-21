import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, default: "" },
    unitPriceCents: { type: Number, required: true },
    quantity: { type: Number, required: true },
    variantName: { type: String, default: "" }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    customerUid: { type: String, required: true },
    providerUid: { type: String, required: true },
    items: { type: [ItemSchema], default: [] },
    subtotalCents: { type: Number, required: true },
    currency: { type: String, default: "eur" },
    status: { type: String, enum: ["pending", "paid", "failed", "fulfilled"], default: "pending" },
    stripePaymentIntentId: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
