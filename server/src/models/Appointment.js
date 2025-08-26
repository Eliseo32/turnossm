// File: server/src/models/Appointment.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  appointmentDateTime: { type: DataTypes.DATE, allowNull: false },
  status: { 
    type: DataTypes.ENUM('pending_confirmation', 'scheduled', 'completed', 'cancelled'), 
    allowNull: false, 
    defaultValue: 'pending_confirmation' 
  },
  clinicalNotes: { type: DataTypes.TEXT, allowNull: true },
  // CAMPO CLAVE: Para asociar el turno a un dependiente
  dependentId: {
    type: DataTypes.INTEGER,
    allowNull: true, // Es nulo si el turno es para el usuario principal
    references: {
      model: 'Dependents', // Se asegura de que el modelo se llame 'Dependents'
      key: 'id'
    }
  }
}, { timestamps: true });

module.exports = Appointment;
