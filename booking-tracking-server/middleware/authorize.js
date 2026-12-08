// authorize('agent') or authorize('agent', 'admin')
// Returns 403 if req.user.role is not in the allowed list. Use after authGuard.
module.exports = (...roles) =>
  function authorize(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You do not have permission to do this" });
    }
    next();
  };
