const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cycle = sequelize.define('Cycle', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  start_date: { type: DataTypes.DATEONLY, allowNull: false },
  end_date: { type: DataTypes.DATEONLY, allowNull: false },
  flow_intensity: { type: DataTypes.STRING(20), allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true }
}, { tableName: 'cycles', timestamps: false });

module.exports = Cycle;