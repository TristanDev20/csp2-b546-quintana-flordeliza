const mongoose = require("mongoose");
const Cart = require("../models/Cart.js");
const Product = require("../models/Product");
const auth = require("../auth");
const User = require('../models/User');
const { errorHandler } = auth;


module.exports.retrieveCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const cart = await Cart.findOne({ userId });

        if(req.user.isAdmin){
        return res.status(403).send({ message: 'Admin is forbidden' });
        }

        if (!cart) {
            return res.status(200).json({ message: "Cart not found" });// status code: 200
        }

        res.status(200).json({ cart });
    } catch (err) {
        errorHandler(err, req, res);
    }
};




module.exports.addToCart = (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, subtotal } = req.body;

    if (req.user.isAdmin) {
        return res.status(403).send({ message: "Admin is forbidden" });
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

                if (!product.isActive) {
                    throw { status: 403, message: "Product is inactive and cannot be added to cart" };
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

    if(req.user.isAdmin){
        return res.status(403).send({ message: 'Admin is forbidden' });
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

module.exports.removeFromCart = async (req, res) => {
    const userId = req.user.id;
    const { productId } = req.params;

    if(req.user.isAdmin){
        return res.status(403).send({message: "Admin is forbidden"});
    }


    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                res.status(404).json({message: "Item not found in cart"});
            }
            const cartItemIndex = cart.cartItems.findIndex(item => item.productId.equals(productId));

            if (cartItemIndex === -1) {
                res.status(404).json({message: "Item not found in cart"});
            }

            cart.cartItems.splice(cartItemIndex, 1);
            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.subtotal, 0);

            return cart.save();
        })
        .then(updatedCart => {
            res.status(200).json({message: "Item removed from cart successfully", updatedCart: updatedCart});
        })
        .catch(err => {
            errorHandler(err, req, res);
        });
};

module.exports.clearCart = async (req, res) => {
    const userId = req.user.id;

    if (req.user.isAdmin) {
        return res.status(403).send({ message: "Admin is forbidden" });
    }

    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                res.status(200).json({message: "Cart not found"});
            }
            if (cart.cartItems.length === 0) {
                res.status(200).json({message: "Cart is already empty"});
            }

            cart.cartItems = [];
            cart.totalPrice = 0;

            return cart.save();
        })
        .then(updatedCart => {
            res.status(200).json({ message: "Cart cleared successfully", cart: updatedCart });
        })
        .catch(err => {
            errorHandler(err, req, res);
        });
};
