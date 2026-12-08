// Global error handler, registered last.
// Turns database errors into meaningful JSON and never sends a stack trace.
module.exports = function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  let errors;

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON";
  } else if (err.name === "ValidationError") {
    // Mongoose schema validation -> 400 with a list of messages
    status = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = `Validation failed: ${errors.join("; ")}`;
  } else if (err.code === 11000) {
    // Duplicate key (e.g. email already registered) -> 409
    status = 409;
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || "value";
    message = field === "email" ? "Email is already registered" : `A record with this ${field} already exists`;
  } else if (err.name === "CastError") {
    // Invalid ObjectId -> 400
    status = 400;
    message = `Invalid ${err.path || "id"}: ${err.value}`;
  }

  if (status >= 500) {
    console.error(err.stack || err); // logged on the server only
    message = "Internal server error";
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(status).json(body);
};
