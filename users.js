// backend/routes/users.js
const express = require("express");
const { User } = require("../models");
const auth = require("../middleware/auth");
const router = express.Router();

// Admin: list users (with optional filter q)
router.get("/", auth("admin"), async (req, res) => {
  try {
    const q = req.query.q || "";
    const users = await User.findAll();
    const filtered = users.filter((u) =>
      (u.name + " " + u.email + " " + u.address).toLowerCase().includes(q.toLowerCase())
    );
    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
