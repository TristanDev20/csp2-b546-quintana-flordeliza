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
        if (!req.user || !req.user.isAdmin) { 
            return res.status(403).json({
                auth: "Failed",
                message: "Action Forbidden"
            });
        }

        const products = await Product.find(); 
        res.status(200).json(products);
    } catch (err) {
        errorHandler(err, req, res);
    }
};


module.exports.getAllActiveProducts = async (req, res) => {
	try {
		const activeProducts = await Product.find({isActive: true});
		res.status(200).json(activeProducts);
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


module.exports.retrieveByName = async (req, res) => {
    
    try {
    	const productName = req.body.name;

    	if (!productName){
    		return res.status(400).json({ error: "Product name is required"});
    	}

    	const result = await Product.findOne({name: productName});
    	
    	if (!result) {
    		return res.status(404).json({ error: "Product not found"});
    }
    	res.status(200).json(result);
    } catch (err) {
	errorHandler(err, req, res);
	}
};



module.exports.retrieveByPriceRange = async (req, res) => {
    
    try {
    	const {minPrice, maxPrice} = req.body;

    	 // Check if both values are missing or undefined
        if (minPrice == null && maxPrice == null) {
            return res.status(400).json({ error: "Both minPrice and maxPrice are required" });
        }

        // If one of them is missing
        if (minPrice == null || maxPrice == null) {
            return res.status(400).json({ error: "Both values must be provided" });
        }

        // If values are invalid
        if (typeof minPrice !== "number" || typeof maxPrice !== "number" || minPrice > maxPrice) {
            return res.status(400).json({ error: "Invalid minPrice or maxPrice values" });
        }

    	const results = await Product.find({price: {$gte:minPrice, $lte:maxPrice} 
    });

    res.status(200).json(results);	
    } catch (err) {
	errorHandler(err, req, res);
	}
};
