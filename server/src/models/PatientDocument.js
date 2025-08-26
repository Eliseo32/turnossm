// File: server/src/models/PatientDocument.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PatientDocument = sequelize.define('PatientDocument', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: { // Nombre del archivo guardado en el servidor
    type: DataTypes.STRING,
    allowNull: false
  },
  originalName: { // Nombre original del archivo del usuario
    type: DataTypes.STRING,
    allowNull: false
  },
  filePath: { // Ruta para acceder al archivo
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  timestamps: true
});

module.exports = PatientDocument;
