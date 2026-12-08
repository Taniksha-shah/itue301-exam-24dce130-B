const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid"],
    },
    password: { type: String, required: true, select: false }, // bcrypt hash, never returned by default
    phone: {
      type: String,
      required: [true, "Phone is required"],
      match: [/^\d{10}$/, "Phone must be 10 digits"],
    },
    role: { type: String, enum: ["customer", "agent", "admin"], default: "customer" },
  },
  { timestamps: true, collection: "Customer" }
);

module.exports = mongoose.model("Customer", customerSchema);
