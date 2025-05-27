const mongoose = require("mongoose"); 
const Product = require("../models/Product");
const auth = require("../auth");
const User = require('../models/User');
const { errorHandler } = auth;

module.exports.createProduct = async (req, res) => {
	try {
		const { name, description, price } = req.body;

		if (!name || !description || !price) {
			return res.status(400).json({ message: 'All fields are required' });
		}

		const newProduct = new Product({ name, description, price });
		await newProduct.save();

		res.status(201).json({
			message: 'Product created successfully',
			product: newProduct
		});
	} catch (err) {
		errorHandler(err, req, res);
	}
};


module.exports.getAllProducts = async (req, res) => {
	try {
		const products = await Product.find(); 
		if (!products) {
			return res.status(403).json({
				"auth": "Failed",
				"message": "Action Forbidden"
			});
		}
		res.status(200).json(products);
	} catch (err) {
		errorHandler(err, req, res);
	}
};


module.exports.getAllActiveProducts = async (req, res) => {
    try {
        const activeProducts = await Product.find({ isActive: true }); 

        
        if (!activeProducts || activeProducts.length === 0) {
            return res.status(404).json({ message: "No active products found", products: [] });
        }

        res.status(200).json({ products: activeProducts });
    } catch (err) {
        errorHandler(err, req, res);
    }
};

module.exports.getSingleProduct = async (req, res) => {
  const productId = req.params.productId;
 
  try {

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "Invalid product ID format", value: productId });
    }

    const product = await Product.findById(productId);
    if (!product) {
    	return res.status(404).json({ error: "Product not found" });
  }
    res.status(200).json(product);

  } catch (err) {
    errorHandler(err, req, res);
  }
};

module.exports.updateProduct = async (req, res) => {
  const productId = req.params.productId;

  try {

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "Invalid product ID format", value: productId });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    product.name = req.body.name,
    product.description = req.body.description,
    product.price = req.body.price

    await product.save();

    res.status(200).json({ success: true, message: "Product updated successfully" });
  } catch (err) {
    errorHandler(err, req, res);
  }
};

module.exports.archiveProduct = async (req, res) => {
	const productId = req.params.productId;

	try {
		if (!mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({ error: "Invalid product ID format", value: productId });
		}
		const product = await Product.findById(productId);
		if (!product) return res.status(404).json({ error: "Product not found"});

		product.isActive = false

		await product.save();
		res.status(200).json({
			message: "Product already archived",
			archiveProduct: product
		});
	} catch (err) {
		errorHandler(err, req, res);
	}
};

module.exports.activateProduct = async (req, res) => {
	const productId = req.params.productId;

	try {
		if (!mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({ error: "Invalid product ID format", value: productId });
		}
		const product = await Product.findById(productId);
		if (!product) return res.status(404).json({ error: "Product not found"});

		product.isActive = true

		await product.save();
		res.status(200).json({
			message: "Product already active",
			archiveProduct: product
		});
	} catch (err) {
		errorHandler(err, req, res);
	}
};