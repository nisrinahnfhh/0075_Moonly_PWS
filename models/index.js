const sequelize = require('../config/database');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const Cycle = require('./Cycle');
const CustomSymptom = require('./CustomSymptom');
const DailyLog = require('./DailyLog');
const LogSymptom = require('./LogSymptom');
const Reminder = require('./Reminder');

const own = { foreignKey: { name: 'user_id', allowNull: false }, onDelete: 'CASCADE' };

User.hasMany(RefreshToken, own);
RefreshToken.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Cycle, own);
Cycle.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(CustomSymptom, { foreignKey: { name: 'user_id', allowNull: true }, onDelete: 'CASCADE' });
CustomSymptom.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(DailyLog, own);
DailyLog.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Reminder, own);
Reminder.belongsTo(User, { foreignKey: 'user_id' });

Cycle.hasMany(DailyLog, { foreignKey: 'cycle_id', onDelete: 'SET NULL' });
DailyLog.belongsTo(Cycle, { foreignKey: 'cycle_id' });

DailyLog.belongsToMany(CustomSymptom, {
  through: LogSymptom, foreignKey: 'log_id', otherKey: 'symptom_id', as: 'symptoms'
});
CustomSymptom.belongsToMany(DailyLog, {
  through: LogSymptom, foreignKey: 'symptom_id', otherKey: 'log_id', as: 'logs'
});

let ready;
const initDb = () => ready || (ready = sequelize.sync());

module.exports = {
  sequelize, initDb, User, RefreshToken, Cycle, CustomSymptom, DailyLog, LogSymptom, Reminder
};