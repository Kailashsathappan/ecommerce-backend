const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

const app = express();

// If app.js is inside the backend folder:
const authrouter = require("./routes/authrouter");
const product = require("./routes/product");

app.use(
  cors({
    origin: "https://ecommerce-pdt.netlify.app",
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());

const port = process.env.PORT || 5000;

async function startserver() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Atlas connected successfully");

    app.use("/ecommerce/auth", authrouter);
    app.use("/ecommerce", product);

    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
}

startserver();
