// backend/routes/auth.js
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;

    // Validate password strength and name length
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        msg: "Password must be 8-16 chars, include 1 uppercase and 1 special char",
      });
    }
    if (!name || name.length < 20) {
      return res.status(400).json({ msg: "Name must be 20 to 60 characters" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ msg: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      address,
      password: hashed,
      role: role || "user",
    });

    return res.status(201).json({ msg: "User registered successfully", user: { id: user.id, name: user.name, email: user.email, role: user.role }});
  } catch (err) {
    console.error(err);
    if (err.errors) return res.status(400).json({ errors: err.errors });
    res.status(500).json({ msg: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ msg: "Login successful", token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
