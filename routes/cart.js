const express = require("express");
const cartController = require("../controller/cart");
const { verify, verifyAdmin } = require("../auth");


const router = express.Router();

// Retrieve User's Cart
router.get("/get-cart", verify, verifyAdmin, cartController.retrieveCart);

// Add to Cart
router.post("/add-to-cart", verify, verifyAdmin, cartController.addToCart);

// Change Product Quantities in Cart
router.patch("/update-cart-quantity", verify, verifyAdmin, cartController.updateCartQuantity);


module.exports = router;