const mongoose = require("mongoose");
const Cart = require("../models/Cart.js");
const Product = require("../models/Product");
const auth = require("../auth");
const { errorHandler } = auth;

module.exports.getActiveCart = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized. Please log in." });
        }

        const userId = req.user.id;
        const cart = await Cart.findOne({ userId });

        if (!cart || cart.cartItems.length === 0) {
            return res.status(404).json({ message: "No active cart found", cartItems: [] });
        }

        res.status(200).json({ cartItems: cart.cartItems, totalPrice: cart.totalPrice });
    } catch (err) {
        errorHandler(err, req, res);
    }
};

module.exports.retrieveCart = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized. Please log in." });
        }

        const userId = req.user.id;
        const cart = await Cart.findOne({ userId });

        if (!cart || !cart.cartItems.length) {
            return res.status(404).json({ message: "Cart is empty or not found", cartItems: [] });
        }

        res.status(200).json({ cartItems: cart.cartItems, totalPrice: cart.totalPrice });
    } catch (err) {
        errorHandler(err, req, res);
    }
};

module.exports.addToCart = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized. Please log in." });
        }

        const userId = req.user.id;
        const { productId, quantity } = req.body;

        if (!productId || quantity < 1) {
            return res.status(400).json({ message: "Valid product ID and quantity required" });
        }

        let cart = await Cart.findOne({ userId });
        if (!cart) {
            cart = new Cart({ userId, cartItems: [], totalPrice: 0 });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        let cartItem = cart.cartItems.find(item => item.productId.equals(productId));

        if (cartItem) {
            cartItem.quantity += quantity;
            cartItem.subtotal = cartItem.quantity * product.price;
        } else {
            cart.cartItems.push({
                productId: product._id,
                quantity,
                subtotal: product.price * quantity,
            });
        }

        cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);
        const updatedCart = await cart.save();

        res.status(200).json({ message: "Item added to cart successfully", cartItems: updatedCart.cartItems, totalPrice: updatedCart.totalPrice });
    } catch (err) {
        errorHandler(err, req, res);
    }
};

module.exports.updateCartQuantity = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized. Please log in." });
        }

        const userId = req.user.id;
        const { productId, newQuantity } = req.body;

        if (!productId || newQuantity < 1) {
            return res.status(400).json({ message: "Valid product ID and quantity required" });
        }

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const cartItem = cart.cartItems.find(item => item.productId.equals(productId));
        if (!cartItem) {
            return res.status(404).json({ message: "Product not found in cart" });
        }

        cartItem.quantity = newQuantity;
        cartItem.subtotal = cartItem.quantity * (cartItem.price || 1);

        cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);
        const updatedCart = await cart.save();

        res.status(200).json({ message: "Cart item updated successfully", cartItems: updatedCart.cartItems, totalPrice: updatedCart.totalPrice });
    } catch (err) {
        errorHandler(err, req, res);
    }
};