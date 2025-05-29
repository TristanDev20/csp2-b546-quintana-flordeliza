const mongoose = require("mongoose");
const Order = require("../models/Order.js");
const Product = require("../models/Product");
const User = require("../models/User")
const auth = require("../auth");
const { errorHandler } = auth;
const Cart = require("../models/Cart.js");



module.exports.retrieveMyOrders = (req, res) => {
    const userId = req.user.id;
    
    if (req.user.isAdmin) {
        return res.status(403).send({ message: "Admin is forbidden" });
    }
    
    Order.find({ userId })
    .then(orders => {
        if (orders.length === 0) {
            return res.status(404).json({ message: "No orders found" });
        }
        
        res.status(200).json({ orders });
    })
    .catch(err => {
        errorHandler(err, req, res);
    });
};

module.exports.retrieveAllOrders = (req, res) => {
    if (!req.user.isAdmin) {
        return res.status(403).send({ message: "Admin access required" });
    }
    
    Order.find({})
    .then(orders => {
        res.status(200).json({ orders });
    })
    .catch(err => {
        errorHandler(err, req, res);
    });
};
