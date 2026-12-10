const mongoose = require("mongoose");

const userschema = new mongoose.Schema({
  Name: { type: String, required: true },
  Email: { type: String, required: true },
  Phone: { type: Number, required: true },
  Password: { type: String, required: true },
  stfl: { type: String, default: "A" },
  Role: { type: String, enum: ["admin", "customer"], default: "customer" },
  crt: { type: String, default: () => new Date().toLocaleDateString("en-GB") },
});

const users = mongoose.model("Users", userschema);

module.exports = users;
