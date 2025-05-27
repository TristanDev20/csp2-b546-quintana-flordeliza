const mongoose = require("mongoose");
const Cart = require("../models/Cart.js");
const Product = require("../models/Product");
const auth = require("../auth");
const User = require('../models/User');
const { errorHandler } = auth;


module.exports.retrieveCart = async (req, res) => {
    try {
        // Check if user is an admin (admins are not allowed)
        if (req.user.isAdmin) {
            return res.status(403).json({ message: "Admins cannot add items to the cart." });
        }
        const userId = req.user.id;
        
        const cart = await Cart.findById(userId);
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        res.status(200).json({ cart });
    } catch (err) {
        errorHandler(err, req, res);
    }
};


module.exports.addToCart = async (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, subtotal } = req.body;

    
    if (req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot add items to the cart." });
    }

    if (!productId || quantity < 1 || subtotal < 1) {
        return res.status(400).json({ message: "Valid product ID, quantity, and subtotal required" });
    }

    
    Cart.findById(userId)
        .then(cart => {
            if (!cart) {
               
                return new Cart({ _id: userId, userId: userId, cartItems: [], totalPrice: 0 }).save();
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

module.exports.updateCartQuantity = async (req, res) => {
    const userId = req.user.id;
    const { productId, newQuantity } = req.body;

    if (req.user.isAdmin) {
        return res.status(403).json({ message: "Admins cannot update cart quantities." });
    }

    if (!productId || newQuantity < 1) {
        return res.status(400).json({ message: "Valid product ID and quantity required" });
    }

    Cart.findById(userId)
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