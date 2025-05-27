const mongoose = require("mongoose");
const Cart = require("../models/Cart.js");
const Product = require("../models/Product");
const auth = require("../auth");
const User = require('../models/User');
const { errorHandler } = auth;



module.exports.retrieveCart = async (req, res) => {
    try {
        if (req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot add items to the cart." });
    }
        const userId = req.user.id;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(200).json({ message: "Cart not found" });// status code: 200
        }

        res.status(200).json({ cart });
    } catch (err) {
        errorHandler(err, req, res);
    }
};



module.exports.addToCart = async (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, subtotal } = req.body;

    // 1. Disallow admin from adding to cart
    if (req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot add items to the cart." });
    }

    // 2. Basic validations
    if (!productId || quantity < 1 || subtotal < 1) {
        return res.status(400).json({ message: "Valid product ID, quantity, and subtotal required" });
    }

    try {
        // 3. Check product existence and isActive
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (!product.isActive) {
            return res.status(403).json({ message: "Product is inactive and cannot be added to cart" });
        }

        // 4. Find or create cart
        let cart = await Cart.findOne({ userId });
        if (!cart) {
            cart = new Cart({ userId, cartItems: [], totalPrice: 0 });
        }

        // 5. Update or add product to cart
        let cartItem = cart.cartItems.find(item => item.productId.equals(productId));

        if (cartItem) {
            cartItem.quantity += quantity;
            cartItem.subtotal = cartItem.quantity * product.price;
        } else {
            cart.cartItems.push({
                productId: product._id,
                quantity,
                subtotal: quantity * product.price, // safer than trusting client subtotal
            });
        }

        // 6. Recalculate total
        cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);

        // 7. Save and respond
        const updatedCart = await cart.save();
        res.status(200).json({ message: "Item added to cart successfully", cart: updatedCart });

    } catch (err) {
        errorHandler(err, req, res);
    }
};

module.exports.updateCartQuantity = async (req, res) => {
    const userId = req.user.id;
    const { productId, newQuantity } = req.body;

    if (req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot update cart quantities." });
    }

    if (!productId || newQuantity < 1) {
        return res.status(400).json({ message: "Valid product ID and quantity required" });
    }

    try {
        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const cartItem = cart.cartItems.find(item => item.productId.equals(productId));
        if (!cartItem) {
            return res.status(404).json({ message: "Product not found in cart" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (!product.isActive) {
            return res.status(403).json({ message: "Product is inactive. Cannot update cart quantity." });
        }

        cartItem.quantity = newQuantity;
        cartItem.subtotal = newQuantity * product.price;

        cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);

        const updatedCart = await cart.save();
        res.status(200).json({ message: "Cart item updated successfully", cart: updatedCart });

    } catch (err) {
        errorHandler(err, req, res);
    }
};
