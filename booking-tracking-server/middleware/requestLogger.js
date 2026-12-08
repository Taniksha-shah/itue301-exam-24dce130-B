// Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
// Uses res.on('finish') so the final status code is known.
module.exports = function requestLogger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${Date.now() - start} ms]`);
  });
  next();
};
