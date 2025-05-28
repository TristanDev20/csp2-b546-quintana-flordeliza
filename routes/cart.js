const express = require("express");
const cartController = require("../controller/cart");
const { verify } = require("../auth"); //remove verifyAdmin


const router = express.Router();


// Retrieve User's Cart
router.get("/get-cart", verify, cartController.retrieveCart);

// Add to Cart
router.post("/add-to-cart", verify, cartController.addToCart);

// Change Product Quantities in Cart
router.patch("/update-cart-quantity", verify, cartController.updateCartQuantity);

// remove from cart
router.patch("/:productId/remove-from-cart", verify, cartController.removeFromCart);

// clear cart
router.patch("/clear-cart", verify, cartController.clearCart)


module.exports = router;