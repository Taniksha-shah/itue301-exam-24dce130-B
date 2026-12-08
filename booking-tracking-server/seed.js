// npm run seed  -> adds sample hubs and one agent account (only if they don't exist yet)
require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const Hub = require("./models/Hub");
const Customer = require("./models/Customer");

const HUBS = [
  { name: "Vadodara Central", city: "Vadodara", pincode: "390001" },
  { name: "Ahmedabad Hub", city: "Ahmedabad", pincode: "380001" },
  { name: "Surat Hub", city: "Surat", pincode: "395001" },
  { name: "Rajkot Hub", city: "Rajkot", pincode: "360001", isOperational: false }, // closed hub for testing
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  for (const h of HUBS) {
    await Hub.updateOne({ name: h.name }, { $setOnInsert: h }, { upsert: true });
  }

  // Agent accounts cannot be created through /auth/register, so it is created here.
  const email = "agent@swiftparcel.com";
  if (!(await Customer.findOne({ email }))) {
    await Customer.create({
      name: "Demo Agent",
      email,
      password: await bcrypt.hash("Agent@123", 10),
      phone: "9876543210",
      role: "agent",
    });
  }

  console.log("Seed complete. Agent login: agent@swiftparcel.com / Agent@123");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
