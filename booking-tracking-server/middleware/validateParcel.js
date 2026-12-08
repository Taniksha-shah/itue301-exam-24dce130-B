const mongoose = require("mongoose");

const SERVICE_TYPES = ["standard", "express"];

// Checks the POST /parcels body and returns 400 before any database call.
module.exports = function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || !mongoose.isValidObjectId(originHubId)) {
    errors.push("originHubId must be a valid hub id");
  }
  if (typeof destinationCity !== "string" || destinationCity.trim() === "") {
    errors.push("destinationCity must be a non-empty string");
  }
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg <= 0) {
    errors.push("weightKg must be a number greater than 0");
  }
  if (!SERVICE_TYPES.includes(serviceType)) {
    errors.push(`serviceType must be one of: ${SERVICE_TYPES.join(", ")}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join("; ") });
  }
  next();
};
