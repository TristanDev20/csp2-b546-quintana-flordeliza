const express = require("express");
const orderController = require("../controller/order");
const { verify } = require("../auth");


const router = express.Router();

// Create Order
router.post("/checkout", verify, orderController.createOrder);




module.exports = router;
