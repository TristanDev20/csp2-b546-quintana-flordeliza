const express = require("express");
const cartController = require("../controller/cart");
const { verify, verifyAdmin } = require("../auth");


const router = express.Router();

router.get("/active", verify, cartController.getActiveCart);

// Retrieve User's Cart
router.get("/get-cart", verify, cartController.retrieveCart);

// Add to Cart
router.post("/add-to-cart", verify, cartController.addToCart);

// Change Product Quantities in Cart
router.patch("/update-cart-quantity", verify, cartController.updateCartQuantity);


module.exports = router;