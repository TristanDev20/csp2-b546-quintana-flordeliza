const express = require('express');
const userController = require('../controllers/user');

const router = express.Router();

// User Registration
router.post("/register", userController.registerUser);

// User Authentication
router.post("/login", userController.userLogin);

// User Retrieve User Details
router.get("/details", verify, userController.userRetrieve);

// Update User as Admin
router.patch("/:id/set-as-admin)", verify, verifyAdmin, userController.userUpdateAsAdmin);

// Update Password
router.("update-password", verify, userController.userUpdatePassword);


module.exports = router;
