const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LogSymptom = sequelize.define('LogSymptom', {
  log_id: { type: DataTypes.INTEGER, primaryKey: true },
  symptom_id: { type: DataTypes.INTEGER, primaryKey: true }
}, { tableName: 'log_symptom', timestamps: false });

module.exports = LogSymptom;