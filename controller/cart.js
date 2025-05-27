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
        const userId = req.user.id;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        res.status(200).json({ cart });
    } catch (err) {
        errorHandler(err, req, res);
    }
};


module.exports.addToCart = (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, subtotal } = req.body;

    if (!req.user || req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot add items to the cart." });
    }

    if (!productId || quantity < 1 || subtotal < 1) {
        return res.status(400).json({ message: "Valid product ID, quantity, and subtotal required" });
    }

    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                return new Cart({ userId, cartItems: [], totalPrice: 0 }).save();
            }
            return cart;
        })
        .then(cart => {
            return Product.findById(productId).then(product => {
                if (!product) {
                    throw { status: 404, message: "Product not found" };
                }
                return { cart, product };
            });
        })
        .then(({ cart, product }) => {
            let cartItem = cart.cartItems.find(item => item.productId.equals(productId));

            if (cartItem) {
                cartItem.quantity += quantity;
                cartItem.subtotal = cartItem.quantity * product.price;
            } else {
                cart.cartItems.push({
                    productId: product._id,
                    quantity,
                    subtotal,
                });
            }

            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);
            return cart.save();
        })
        .then(updatedCart => {
            res.status(200).json({ message: "Item added to cart successfully", cart: updatedCart });
        })
        .catch(err => {
            errorHandler(err, req, res);
        });
};

module.exports.updateCartQuantity = (req, res) => {
    const userId = req.user.id;
    const { productId, newQuantity } = req.body;

    if (!req.user || req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot update cart quantities." });
    }

    if (!productId || newQuantity < 1) {
        return res.status(400).json({ message: "Valid product ID and quantity required" });
    }

    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                return res.status(404).json({ message: "Cart not found" });
            }

            const cartItem = cart.cartItems.find(item => item.productId.equals(productId));
            if (!cartItem) {
                return res.status(404).json({ message: "Product not found in cart" });
            }

            cartItem.quantity = newQuantity;
            cartItem.subtotal = cartItem.quantity * (cartItem.price ?? 1);

            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);
            return cart.save();
        })
        .then(updatedCart => {
            res.status(200).json({ message: "Cart item updated successfully", cart: updatedCart });
        })
        .catch(err => {
            errorHandler(err, req, res);
        });
};