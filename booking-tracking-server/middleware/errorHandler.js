// Global error handler, registered last. Never sends a stack trace to the client.
module.exports = function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join("; ");
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    status = 409;
    message = "A record with this value already exists";
  }

  if (status >= 500) {
    console.error(err.stack || err); // logged on the server only
    message = "Internal server error";
  }

  res.status(status).json({ success: false, message });
};
