const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomSymptom = sequelize.define('CustomSymptom', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false }
}, {
  tableName: 'custom_symptoms',
  timestamps: false,
  indexes: [{ unique: true, fields: ['user_id', 'name'] }]
});

module.exports = CustomSymptom;