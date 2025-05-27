const express = require("express");
const productController = require("../controller/product");
const { verify, verifyAdmin } = require("../auth");


const router = express.Router();

// Create Product
router.post("/", verify, verifyAdmin, productController.createProduct);

// Retrieve all products
router.get("/all", verify, productController.getAllProducts);

// Retrieve all active products
router.get("/active", verify, productController.getAllActiveProducts);

// Retrieve single product
router.get("/:productId", verify, productController.getSingleProduct);

// Update Product Info
router.patch("/:productId/update", verify, verifyAdmin, productController.updateProduct);

// Archive Product
router.patch("/:productId/archive", verify, verifyAdmin, productController.archiveProduct); 

// Activate Product
router.patch("/:productId/activate", verify, verifyAdmin, productController.activateProduct);

module.exports = router;