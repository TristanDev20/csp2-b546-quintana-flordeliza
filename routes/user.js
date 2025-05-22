const express = require("express");
const userController = require("../controller/user");
const { verify, verifyAdmin } = require("../auth");

const router = express.Router();

// User Registration
router.post("/register", userController.registerUser);

// User Authentication
router.post("/login", userController.loginUser);

// Retrieve User Details
router.get("/details", verify, userController.getProfile);

// Update User as Admin 
router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.updateAdminStatus);

// Update Password 
router.patch("/update-password", verify, userController.changePassword);

module.exports = router;