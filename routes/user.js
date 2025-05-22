const express = require("express");
const userController = require("../controller/user");
const { verify, verifyAdmin } = require("../auth");

const router = express.Router();

// User Registration
router.post("/register", userController.registerUser);

// User Authentication
router.post("/login", userController.userLogin);

// Retrieve User Details
router.get("/details", verify, userController.userRetrieve);

// Update User as Admin **(Fixed typo & removed extra parentheses)**
router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.userUpdateAsAdmin);

// Update Password **(Fixed missing forward slash in route path)**
router.put("/update-password", verify, userController.userUpdatePassword);

module.exports = router;