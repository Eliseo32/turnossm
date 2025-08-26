const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HealthCenter = sequelize.define('HealthCenter', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.STRING, allowNull: false },
}, { timestamps: true });

module.exports = HealthCenter;