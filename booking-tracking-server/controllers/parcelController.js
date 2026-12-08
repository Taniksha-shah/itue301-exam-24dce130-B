const mongoose = require("mongoose");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const calcCharge = require("../utils/calcCharge");
const generateTrackingId = require("../utils/generateTrackingId");

const STATUS_FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const loadParcel = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid parcel id");
  const parcel = await Parcel.findById(id);
  if (!parcel) throw new AppError(404, "Parcel not found");
  return parcel;
};

// POST /api/v1/parcels  (customer) - body already checked by validateParcel
exports.bookParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub) throw new AppError(404, "Origin hub not found");
  if (!hub.isOperational) throw new AppError(409, "Origin hub is not operational right now");

  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge: calcCharge(weightKg, serviceType),
  });

  res.status(201).json({ success: true, parcel });
});

// GET /api/v1/parcels/my  (customer)
exports.myParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, parcels });
});

// PATCH /api/v1/parcels/:id/cancel  (owner only)
exports.cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await loadParcel(req.params.id);

  if (parcel.customerId.toString() !== req.user.id) {
    throw new AppError(403, "You can only cancel your own parcels");
  }
  if (parcel.status !== "booked") {
    throw new AppError(409, `A ${parcel.status} parcel cannot be cancelled`);
  }

  parcel.status = "cancelled";
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});

// PATCH /api/v1/parcels/:id/status  (agent) - moves the parcel to the next status
exports.advanceStatus = asyncHandler(async (req, res) => {
  const parcel = await loadParcel(req.params.id);

  const index = STATUS_FLOW.indexOf(parcel.status);
  if (index === -1 || index === STATUS_FLOW.length - 1) {
    throw new AppError(409, `A ${parcel.status} parcel cannot move to another status`);
  }

  parcel.status = STATUS_FLOW[index + 1];
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});
