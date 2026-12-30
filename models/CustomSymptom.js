const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomSymptom = sequelize.define('CustomSymptom', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
  tableName: 'custom_symptoms',
  timestamps: false,
  indexes: [{ unique: true, fields: ['user_id', 'name'] }]
});

module.exports = CustomSymptom;