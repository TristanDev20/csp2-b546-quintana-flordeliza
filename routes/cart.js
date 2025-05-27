const express = require("express");
const cartController = require("../controller/cart");
const { verify, verifyAdmin } = require("../auth");


const router = express.Router();



// Retrieve User's Cart
router.get("/get-cart", verify, cartController.retrieveUserCart);

// Add to Cart
router.post("/add-to-cart", verify, cartController.addToCart);

// Change Product Quantities in Cart
router.patch("/update-cart-quantity", verify, cartController.changeProductQuantitiesInCart);


module.exports = router;