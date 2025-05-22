const bcrypt = require("bcrypt");
const mongoose = require("mongoose"); // Ensure mongoose is imported
const User = require("../models/User");
const auth = require("../auth");

module.exports.registerUser = (req, res) => {
  if (!req.body.email.includes("@")) {
    return res.status(400).send({ error: "Email invalid" });
  } else if (req.body.mobileNo.length !== 11) {
    return res.status(400).send({ error: "Mobile number invalid" });
  } else if (req.body.password.length < 8) {
    return res.status(400).send({ error: "Password must be at least 8 characters" });
  } else {
    let newUser = new User({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      mobileNo: req.body.mobileNo,
      password: bcrypt.hashSync(req.body.password, 13)
    });

    return newUser
      .save()
      .then(result => res.status(201).send({ message: "Registered Successfully" }))
      .catch(err => res.status(500).json({ error: err.message }));
  }
};

module.exports.loginUser = (req, res) => {
  if (req.body.email.includes("@")) {
    return User.findOne({ email: req.body.email })
      .then(result => {
        if (!result) {
          return res.status(404).send({ message: "No email found" });
        }
        const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);
        return isPasswordCorrect
          ? res.status(200).send({ access: auth.createAccessToken(result) })
          : res.status(401).send({ message: "Email and password do not match" });
      })
      .catch(err => res.status(500).json({ error: err.message }));
  } else {
    return res.status(400).send({ message: "Invalid email" });
  }
};

module.exports.getDetails = (req, res) => {
  // If no user is provided (or missing token data), return 404.
  if (!req.user || !req.user.id) {
    return res.status(404).json({ message: "User not found" });
  }

  User.findById(req.user.id)
    .select("-password")
    .then(user => {
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      } else {
        return res.status(200).json({ user });
      }
    })
    .catch(err =>
      res.status(500).json({ message: "Internal Server Error", details: err.message })
    );
};

module.exports.updatePassword = (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!req.user || !req.user.id) {
    return res.status(404).json({ message: "User not found or unauthorized" });
  }

  User.findById(req.user.id)
    .then(user => {
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      return bcrypt.compare(currentPassword, user.password)
        .then(isMatch => {
          if (!isMatch) {
            // If current password does not match, return with 401.
            return res.status(401).json({ message: "Current password is incorrect" });
          }
          // If passwords match, hash the new password.
          return bcrypt.hash(newPassword, 10)
            .then(hashedPassword => {
              user.password = hashedPassword;
              return user.save();
            })
            .then(() => {
              return res.status(200).json({ message: "Password reset successfully" });
            });
        });
    })
    .catch(err => {
      console.error("updatePassword error:", err);
      return res.status(500).json({ message: "Internal Server Error", details: err.message });
    });
};

module.exports.updateAdminStatus = async (req, res) => {
  const userId = req.params.id;

  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: "Admin privileges required" });
    }

    // Validate ObjectId format to help prevent CastErrors.
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID format", value: userId });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.isAdmin = true;
    await user.save();

    res.status(200).json({ message: "User updated as admin successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
};