const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const toPublic = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

// POST /api/v1/auth/register  (public)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {}; // any "role" sent by the client is ignored

  if (typeof name !== "string" || name.trim().length < 2) throw new AppError(400, "Name must be at least 2 characters");
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) throw new AppError(400, "Email is not valid");
  if (typeof password !== "string" || password.length < 6) throw new AppError(400, "Password must be at least 6 characters");
  if (typeof phone !== "string" || !/^\d{10}$/.test(phone)) throw new AppError(400, "Phone must be 10 digits");

  const exists = await Customer.findOne({ email: email.toLowerCase() });
  if (exists) throw new AppError(409, "Email is already registered");

  const hash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({ name, email, password: hash, phone, role: "customer" });

  res.status(201).json({ success: true, message: "Registered successfully", customer: toPublic(customer) });
});

// POST /api/v1/auth/login  (public)
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "Email and password are required");
  }

  const customer = await Customer.findOne({ email: email.toLowerCase() }).select("+password");
  const ok = customer && (await bcrypt.compare(password, customer.password));
  if (!ok) throw new AppError(401, "Invalid email or password");

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: "1h" });

  res.status(200).json({ success: true, token, customer: toPublic(customer) });
});
