const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  birth_date: { type: DataTypes.DATEONLY, allowNull: true },
  avg_cycle_length: { type: DataTypes.INTEGER, allowNull: true },
  avg_period_length: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'users', timestamps: false });

module.exports = User;