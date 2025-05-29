const express = require("express");
const orderController = require("../controller/order");
const { verify, verifyAdmin } = require("../auth");

const router = express.Router();

// Create Order
router.post("/checkout", verify, orderController.createOrder);

// retrieve logged in user's orders
router.get("/my-orders", verify, orderController.retrieveMyOrders);

// retrieve all user's orders
router.get("/all-orders", verify, verifyAdmin, orderController.retrieveAllOrders);

module.exports = router;
