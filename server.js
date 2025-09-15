// backend/server.js (ensure this content)
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const sequelize = require("./config/db");
require("./models"); // loads and syncs models

const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const storesRoutes = require("./routes/stores");
const ratingsRoutes = require("./routes/ratings");
const adminRoutes = require("./routes/admin");



const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/stores", storesRoutes);
app.use("/api/ratings", ratingsRoutes);

app.get("/", (req, res) => res.send("🚀 Store Rating API is running..."));

sequelize.sync({ alter: true }).then(() => {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
});
