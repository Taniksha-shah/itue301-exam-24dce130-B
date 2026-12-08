const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const cache = require("../utils/cache");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const HUBS_KEY = "hubs:all";

// GET /api/v1/hubs  (public) - cached for 60 seconds; X-Cache tells which source served it
exports.listHubs = asyncHandler(async (req, res) => {
  const cached = cache.get(HUBS_KEY);
  if (cached) {
    res.set("X-Cache", "HIT");
    return res.status(200).json({ success: true, hubs: cached });
  }

  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
  cache.set(HUBS_KEY, hubs);

  res.set("X-Cache", "MISS");
  res.status(200).json({ success: true, hubs });
});

// PATCH /api/v1/hubs/:id  (agent) - toggles isOperational and invalidates the cache
exports.toggleHub = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, "Invalid hub id");

  const hub = await Hub.findById(req.params.id);
  if (!hub) throw new AppError(404, "Hub not found");

  hub.isOperational = !hub.isOperational;
  await hub.save();

  cache.del(HUBS_KEY); // next GET /hubs is a MISS and shows the updated hub

  res.status(200).json({ success: true, hub });
});
