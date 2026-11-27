import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload?.sub) throw new Error("Token has no subject");
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session expired. Sign in again." });
  }
}
