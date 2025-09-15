// backend/routes/admin.js
const express = require("express");
const { User, Store, Rating } = require("../models");
const auth = require("../middleware/auth"); // ✅ your middleware (auth.js)
const router = express.Router();

// ✅ Middleware to check admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ msg: "Access denied. Admins only." });
  }
  next();
};

// GET all users
router.get("/users", auth, isAdmin, async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch users" });
  }
});

// GET all stores
router.get("/stores", auth, isAdmin, async (req, res) => {
  try {
    const stores = await Store.findAll();
    res.json(stores);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch stores" });
  }
});

// GET all ratings
router.get("/ratings", auth, isAdmin, async (req, res) => {
  try {
    const ratings = await Rating.findAll();
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch ratings" });
  }
});

module.exports = router;
