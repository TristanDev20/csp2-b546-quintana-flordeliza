const bcrypt = require("bcrypt");
const User = require("../models/User");
const auth = require("../auth");

const { errorHandler } = auth;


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

        return newUser.save()
            .then(result => res.status(201).send({ message: "Registered Successfully" }))
            .catch(error => errorHandler(error, req, res));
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
            .catch(error => errorHandler(error, req, res));
    } else {
        return res.status(400).send({ message: "Invalid email" });
    }
};


module.exports.getDetails = (req, res) => {
    return User.findById(req.user.id)
        .select("-password")
        .then(user => {
            if (!user) {
                return res.status(404).json({ error: "User not found" }); 
            } else {
                return res.status(200).json({ user: user });
            }
        })
        .catch(error => errorHandler(error, req, res));
};


module.exports.updatePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Missing current or new password" });
    }

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

        user.password = bcrypt.hashSync(newPassword, 10);
        await user.save();

        res.status(200).json({ message: "Password reset successfully" }); // changed from 201 to 200
    } catch (err) {
        errorHandler(err, req, res);
    }
};



module.exports.updateAdminStatus = async (req, res) => {
    const userId = req.params.id; 

    try {
        if (!req.user.isAdmin) {
            return res.status(403).json({ message: "Admin privileges required" });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.isAdmin = true;
        await user.save();

        res.status(200).json({ message: "User updated as admin successfully" });
    } catch (err) {
        const errorResponse = {
            error: "Failed in Find",
            details: {
                stringValue: `"${userId}"`,
                valueType: typeof userId,
                kind: "ObjectId",
                value: userId,
                path: "_id",
                reason: {
                    message: `Cast to ObjectId failed for value "${userId}" (type ${typeof userId}) at path "_id" for model "User"`
                }
            },
            name: "CastError",
            message: `Cast to ObjectId failed for value "${userId}" (type ${typeof userId}) at path "_id" for model "User"`
        };
        res.status(500).json(errorResponse);
    }
};
