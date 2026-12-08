const jwt = require("jsonwebtoken");

// Verifies the Bearer JWT and attaches req.user = { id, role }.
// Returns 401 if the token is missing, invalid or expired.
module.exports = function authGuard(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Authentication token is missing" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Token is invalid or expired" });
  }
};
