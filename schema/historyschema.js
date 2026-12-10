const mongoose = require("mongoose");

const histoschema = new mongoose.Schema({
  Customeremail: { type: String, required: true },
  Products: { type: Array, required: true },
  Amount: { type: Number, required: true },
  Orderdate: { type: Date, default: Date.now },
  Deliverystatus: { type: String, default: "Pending" },
});

const history = mongoose.model("orderhistory", histoschema);

module.exports = history;
