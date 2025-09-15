const sequelize = require("../config/db");
const User = require("./User");
const Store = require("./Store");
const Rating = require("./Rating");

// Define relationships
User.hasMany(Rating);
Rating.belongsTo(User);

Store.hasMany(Rating);
Rating.belongsTo(Store);

// Sync models with DB
sequelize.sync({ alter: true })
  .then(() => console.log("✅ All models synced with MySQL"))
  .catch(err => console.error("❌ Error syncing models:", err));

module.exports = { User, Store, Rating };
