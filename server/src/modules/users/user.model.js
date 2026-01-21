import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, unique: true, index: true },
    name: { type: String, default: "" },
    email: { type: String, index: true, default: "" },
    phone: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "provider", "practitioner", "admin"],
      required: true
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved"
    },
    profileRef: { type: mongoose.Schema.Types.ObjectId, default: null },
    rejectionNote: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
