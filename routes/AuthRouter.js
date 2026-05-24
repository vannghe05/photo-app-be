const express = require("express");
const User = require("../db/userModel");
const router = express.Router();
const jwt = require("jsonwebtoken");
require("dotenv").config();
router.post("/admin/login", async (req, res) => {
    try {
        const { login_name, password } = req.body;

        if (!login_name || !password) {
            return res.status(400).json({
                error: "Missing login_name or password"
            });
        }

        const user = await User.findOne({
            login_name
        });

        if (!user) {
            return res.status(400).json({
                error: "Invalid login"
            });
        }

        if (user.password !== password) {
            return res.status(400).json({
                error: "Wrong password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.status(200).json({
            token,
            _id: user._id,
            first_name: user.first_name
        });

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});
module.exports = router;