const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Cart = require("../models/Cart"); 
const auth = require("../auth");
const { errorHandler } = auth;

module.exports.createOrder = async (req, res) => {
	try {
		const userId = req.user.id;

		if (req.user.isAdmin) {
			return res.status(403).send({ message: "Admin is forbidden" });
		}

		const cart = await Cart.findOne({ userId }); 

		if (!cart || cart.cartItems.length === 0) {
			return res.status(400).json({ message: "Cart is empty" });
		}

		const productOrdered = cart.cartItems.map(item => ({
			productId: item.productId,
			quantity: item.quantity,
			subtotal: item.subtotal
		}));

		const newOrder = new Order({
			userId,
			productOrdered,
			totalPrice: cart.totalPrice
		});

		const savedOrder = await newOrder.save(); 

		cart.cartItems = [];
		cart.totalPrice = 0;
		await cart.save();

		res.status(201).json({
			message: "Order successfully",
		});

	} catch (err) {
		errorHandler(err, req, res);
	}
};
