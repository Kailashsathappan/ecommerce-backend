// express is the framework which is used to create the server
const express = require("express");
// Creating router
const router = express.Router();
// Importing the product model
const product = require("../schema/productschema");
// Importing the orderhistory model
const orderhistory = require("../schema/historyschema");

const { verifyToken, verifyAdmin } = require("../auth/authmiddleware");

// ADDING THE PRODUCT (ADMIN ACCESS)
router.post("/addproduct", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const newprodt = {
      Productname: req.body.PRODUCTNAME,
      Price: req.body.PRICE,
      Stock: req.body.STOCK,
      Category: req.body.CATEGORY,
      Imageurl: req.body.IMAGEURL,
    };
    await product.create(newprodt);
    return res.status(201).json({
      message: "Product Created Successfully",
      code: "PRODUCT_CREATED_SUCCESSFULLY",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Failed to Add Product",
      code: "FAILED TO ADD PRODUCT",
    });
  }
});

// GETTING THE PRODUCT
router.get("/products", async (req, res) => {
  try {
    const prodtlist = await product.find();
    res.status(200).json({
      message: "Products gets fetched",
      products: prodtlist,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Failed to fatch the product",
      code: "FAILED_TO_FATCH_PRODUCT",
    });
  }
});

// PURCHASE API
router.post("/purchase", verifyToken, async (req, res) => {
  try {
    const items = req.body.items;
    // Check empty cart
    if (!items || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    let purchasedProducts = [];
    // Deduct stock
    for (const item of items) {
      const updatedProduct = await product.findOneAndUpdate(
        {
          _id: item._id,
          Stock: { $gte: item.quantity },
        },
        {
          $inc: { Stock: -item.quantity },
        },
        {
          returnDocument: "after",
        },
      );
      // Check stock availability
      if (!updatedProduct) {
        return res.status(400).json({
          message: "Insufficient stock",
        });
      }

      // Store product details and purchased quantity
      purchasedProducts.push({
        _id: updatedProduct._id,
        Productname: updatedProduct.Productname,
        Price: updatedProduct.Price,
        Imageurl: updatedProduct.Imageurl,
        quantity: item.quantity,
      });
    }

    // Create order
    const order = new orderhistory({
      Customeremail: req.user.Email,
      Products: purchasedProducts,
      Amount: req.body.Amount,
    });

    // Save order in MongoDB
    await order.save();
    res.status(200).json({
      message: "Purchase successful",
      products: purchasedProducts,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Purchase failed",
    });
  }
});

// ORDER HISTORY

router.get("/orderhistory", verifyToken, async (req, res) => {
  try {
    const orderlist = await orderhistory.find({
      Customeremail: req.user.Email,
    });

    const tenMinutes = 10 * 60 * 1000;

    for (const order of orderlist) {
      const orderTime = new Date(order.Orderdate).getTime();
      const elapsedTime = Date.now() - orderTime;

      if (elapsedTime >= tenMinutes && order.Deliverystatus !== "Delivered") {
        order.Deliverystatus = "Delivered";
        await order.save();
      }
    }

    res.status(200).json({
      orders: orderlist,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Unable to fetch order history",
    });
  }
});

module.exports = router;
