const mongoose = require("mongoose");

const productschema = new mongoose.Schema({
  Productname: { type: String, required: true },
  Price: { type: Number, required: true },
  Stock: { type: Number, required: true },
  Category: { type: String, required: true },
  Imageurl: { type: String, required: true },
  crt: { type: String, default: () => new Date().toLocaleDateString("en-GB") },
});

const pro = mongoose.model("Products", productschema);

module.exports = pro;
