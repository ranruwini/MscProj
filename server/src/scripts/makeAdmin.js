import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../config/db.js";
import User from "../modules/users/user.model.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node src/scripts/makeAdmin.js <email>");
  process.exit(1);
}

(async () => {
  await connectDB(process.env.MONGODB_URI);
  const u = await User.findOneAndUpdate(
    { email },
    { role: "admin", approvalStatus: "approved" },
    { new: true }
  );
  if (!u) {
    console.error("No user found with that email. Register first, then re-run.");
    process.exit(1);
  }
  console.log("Updated user to admin:", { id: u._id.toString(), email: u.email });
  process.exit(0);
})();
