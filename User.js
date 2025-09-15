const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { len: [10, 60] }  // 20–60 characters
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    validate: { isEmail: true }
  },
  address: {
    type: DataTypes.STRING(400),
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
     // 8–16 characters
  },
  role: {
    type: DataTypes.ENUM("admin", "user", "owner"),
    defaultValue: "user"
  }
});

module.exports = User;
