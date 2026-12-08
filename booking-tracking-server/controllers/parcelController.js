const mongoose = require("mongoose");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const parcelEvents = require("../events/parcelEvents");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const calcCharge = require("../utils/calcCharge");
const generateTrackingId = require("../utils/generateTrackingId");

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const loadParcel = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid parcel id");
  const parcel = await Parcel.findById(id);
  if (!parcel) throw new AppError(404, "Parcel not found");
  return parcel;
};

// POST /api/v1/parcels  (customer) - body already checked by validateParcel
exports.bookParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body; // any client "charge" is ignored

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    throw new AppError(400, "Origin hub does not exist or is not operational");
  }

  const charge = calcCharge(weightKg, serviceType); // always computed on the server

  // trackingId is random; retry in the rare case it collides with an existing one
  let parcel;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      parcel = await Parcel.create({
        trackingId: generateTrackingId(),
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge,
      });
      break;
    } catch (err) {
      const trackingIdClash = err.code === 11000 && err.keyPattern && err.keyPattern.trackingId;
      if (!trackingIdClash || attempt === 2) throw err;
    }
  }

  // Look up the email for the notification; a failure here must not fail the booking
  let customerEmail;
  try {
    const customer = await Customer.findById(req.user.id).select("email");
    customerEmail = customer && customer.email;
  } catch {
    /* notification will just have no email */
  }

  res.status(201).json({ success: true, parcel });

  // Fire the event after responding: the SMS work runs in the background and is not awaited
  parcelEvents.emit("parcel-booked", {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail,
  });
});

// GET /api/v1/parcels/my  (customer)
exports.myParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate("originHubId", "name city");
  res.status(200).json({ success: true, parcels });
});

// PATCH /api/v1/parcels/:id/cancel  (owner only, only while "booked")
exports.cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await loadParcel(req.params.id);

  if (parcel.customerId.toString() !== req.user.id) {
    throw new AppError(403, "You can only cancel your own parcels");
  }
  if (parcel.status !== "booked") {
    throw new AppError(400, `Only booked parcels can be cancelled (this one is ${parcel.status})`);
  }

  parcel.status = "cancelled";
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});

// PATCH /api/v1/parcels/:id/status  (agent)
// Moves forward one step at a time. Body { "status": "in-transit" } is optional:
// if sent it must be exactly the next status; if omitted, the parcel moves to the next one.
exports.advanceStatus = asyncHandler(async (req, res) => {
  const parcel = await loadParcel(req.params.id);

  const current = FLOW.indexOf(parcel.status);
  if (current === -1) {
    throw new AppError(400, `A ${parcel.status} parcel cannot change status`);
  }

  const requested = req.body && req.body.status !== undefined ? req.body.status : FLOW[current + 1];
  const next = FLOW.indexOf(requested);

  if (next !== current + 1) {
    throw new AppError(400, `Invalid move from ${parcel.status} to ${requested}. Allowed order: ${FLOW.join(" -> ")}`);
  }

  parcel.status = requested;
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});
