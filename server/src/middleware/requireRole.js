export function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.dbUser) return res.status(401).json({ message: "Not signed in" });
    if (!allowed.includes(req.dbUser.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
}
