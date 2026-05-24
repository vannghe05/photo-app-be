const express = require("express");
const router = express.Router();

const User = require("../db/userModel");

router.post("/user", async (req, res) => {
    try {
        const {
            login_name,
            password,
            first_name,
            last_name,
            location,
            description,
            occupation
        } = req.body;

        if (
            !login_name ||
            !password ||
            !first_name ||
            !last_name
        ) {
            return res.status(400).json({
                error: "Missing required fields"
            });
        }

        const existingUser = await User.findOne({
            login_name
        });

        if (existingUser) {
            return res.status(400).json({
                error: "Login name already exists"
            });
        }

        const newUser = new User({
            login_name,
            password,
            first_name,
            last_name,
            location,
            description,
            occupation
        });

        await newUser.save();

        res.status(200).json({
            login_name: newUser.login_name,
            _id: newUser._id
        });

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});
module.exports = router;