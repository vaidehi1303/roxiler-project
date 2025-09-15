const express = require("express");
const router = express.Router();
const { Rating, User, Store } = require("../models"); // adjust paths to your models
const authMiddleware = require("../middleware/auth"); // your JWT auth middleware

// 📌 Get all ratings for the logged-in store owner
router.get("/owner", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "STORE_OWNER") {
      return res.status(403).json({ msg: "Access denied" });
    }

    // find the store owned by this user
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    if (!store) {
      return res.status(404).json({ msg: "Store not found" });
    }

    // get ratings of that store
    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [
        {
          model: User,
          attributes: ["name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    // calculate average
    let avg = 0;
    if (ratings.length > 0) {
      avg =
        ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length;
    }

    // format response
    const formatted = ratings.map((r) => ({
      userName: r.User.name,
      userEmail: r.User.email,
      rating: r.value,
      createdAt: r.createdAt,
    }));

    res.json({ average: avg, ratings: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
