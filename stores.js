// backend/routes/stores.js
const express = require("express");
const { Store, Rating, User } = require("../models");
const auth = require("../middleware/auth");
const router = express.Router();

// Admin: add a store
router.post("/", auth("admin"), async (req, res) => {
  try {
    const { name, email, address } = req.body;
    const store = await Store.create({ name, email, address });
    res.status(201).json(store);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Public: list stores with optional search (name/address)
router.get("/", auth(), async (req, res) => {
  try {
    const q = req.query.q || "";
    const stores = await Store.findAll({
      where: req.query.q
        ? {
            // Sequelize Op will be used without installing Op explicitly for brevity:
          }
        : undefined,
    });

    // Basic filter in JS for simplicity (works fine for small dataset)
    const filtered = stores.filter((s) =>
      (s.name + " " + s.address).toLowerCase().includes(q.toLowerCase())
    );

    // Compute overall rating and user's submitted rating (if token provided)
    const result = await Promise.all(
      filtered.map(async (s) => {
        const ratings = await Rating.findAll({ where: { StoreId: s.id } });
        const avg =
          ratings.length === 0
            ? 0
            : Math.round(
                (ratings.reduce((a, r) => a + r.score, 0) / ratings.length) * 10
              ) / 10;
        let userRating = null;
        if (req.user) {
          const ur = await Rating.findOne({
            where: { StoreId: s.id, UserId: req.user.id },
          });
          if (ur) userRating = ur.score;
        }
        return {
          id: s.id,
          name: s.name,
          email: s.email,
          address: s.address,
          averageRating: avg,
          userRating,
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Owner: get ratings for owner store(s) - return users and avg per store
router.get("/owner/my-stores", auth("owner"), async (req, res) => {
  try {
    // simplify: owner is associated to store by email matching user's email (or you may create owner-store relation)
    // Here we'll assume stores have an email that equals owner email
    const owner = req.user;
    const stores = await Store.findAll({ where: { email: owner.email } });
    const data = await Promise.all(
      stores.map(async (s) => {
        const ratings = await Rating.findAll({ where: { StoreId: s.id }, include: [User] });
        const avg =
          ratings.length === 0 ? 0 : ratings.reduce((a, r) => a + r.score, 0) / ratings.length;
        return {
          store: s,
          averageRating: Math.round(avg * 10) / 10,
          ratings: ratings.map((r) => ({
            id: r.id,
            score: r.score,
            user: { id: r.User.id, name: r.User.name, email: r.User.email },
          })),
        };
      })
    );
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
