const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DailyLog = sequelize.define('DailyLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  cycle_id: { type: DataTypes.INTEGER, allowNull: true },
  log_date: { type: DataTypes.DATEONLY, allowNull: false },
  mood: { type: DataTypes.STRING(30), allowNull: true },
  pain_level: { type: DataTypes.INTEGER, allowNull: true },
  cramp: { type: DataTypes.BOOLEAN, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true }
}, {
  tableName: 'daily_logs',
  timestamps: false,
  indexes: [{ unique: true, fields: ['user_id', 'log_date'] }]
});

module.exports = DailyLog;