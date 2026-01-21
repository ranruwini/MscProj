import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    bookingType: { type: String, enum: ["package"], default: "package" },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    providerUid: { type: String, required: true },
    customerUid: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slotLabel: { type: String, required: true },
    guests: { type: Number, default: 1 },
    amountCents: { type: Number, required: true },
    currency: { type: String, default: "eur" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    stripePaymentIntentId: { type: String, default: "" }
  },
  { timestamps: true }
);

BookingSchema.index({ packageId: 1, date: 1, slotLabel: 1 }, { unique: true });

export default mongoose.model("Booking", BookingSchema);
