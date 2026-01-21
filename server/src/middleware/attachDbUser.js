import User from "../modules/users/user.model.js";

// Ensures req.dbUser is loaded for authenticated requests
export async function attachDbUser(req, res, next) {
  try {
    if (!req.auth?.uid) return next();
    const u = await User.findOne({ firebaseUid: req.auth.uid });
    req.dbUser = u || null;
    next();
  } catch (e) {
    next(e);
  }
}
