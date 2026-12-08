const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// GET /api/v1/hubs  (public) - caching is added in Task 5
exports.listHubs = asyncHandler(async (req, res) => {
  const hubs = await Hub.find().sort({ city: 1, name: 1 });
  res.status(200).json({ success: true, hubs });
});

// PATCH /api/v1/hubs/:id  (agent) - toggles isOperational; cache invalidation is added in Task 5
exports.toggleHub = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, "Invalid hub id");

  const hub = await Hub.findById(req.params.id);
  if (!hub) throw new AppError(404, "Hub not found");

  hub.isOperational = !hub.isOperational;
  await hub.save();

  res.status(200).json({ success: true, hub });
});
