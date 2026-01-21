import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ["package", "product", "provider"], required: true },
    targetId: { type: String, required: true },
    customerUid: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
    verified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

ReviewSchema.index({ targetType: 1, targetId: 1 });
ReviewSchema.index({ customerUid: 1, targetType: 1, targetId: 1 }, { unique: true });

export default mongoose.model("Review", ReviewSchema);
