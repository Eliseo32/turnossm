// File: server/src/models/index.js
const User = require('./User');
const Specialty = require('./Specialty');
const Doctor = require('./Doctor');
const Schedule = require('./Schedule');
const Appointment = require('./Appointment');
const HealthCenter = require('./HealthCenter');
const Dependent = require('./Dependent');
const sequelize = require('../config/database');
const Notification = require('./Notification');
const PatientDocument = require('./PatientDocument');

// Relaciones existentes
Specialty.hasMany(Doctor, { foreignKey: 'specialtyId', onDelete: 'SET NULL' });
Doctor.belongsTo(Specialty, { foreignKey: 'specialtyId' });

HealthCenter.hasMany(Doctor, { foreignKey: 'healthCenterId', onDelete: 'SET NULL' });
Doctor.belongsTo(HealthCenter, { foreignKey: 'healthCenterId' });

Doctor.hasMany(Schedule, { foreignKey: 'doctorId', onDelete: 'CASCADE' });
Schedule.belongsTo(Doctor, { foreignKey: 'doctorId' });

User.hasMany(Appointment, { foreignKey: 'patientId', onDelete: 'CASCADE' });
Appointment.belongsTo(User, { as: 'patient', foreignKey: 'patientId' });

Doctor.hasMany(Appointment, { foreignKey: 'doctorId', onDelete: 'CASCADE' });
Appointment.belongsTo(Doctor, { as: 'doctor', foreignKey: 'doctorId' });

User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(PatientDocument, { foreignKey: 'userId', onDelete: 'CASCADE' });
PatientDocument.belongsTo(User, { foreignKey: 'userId' });

// NUEVAS RELACIONES para Perfiles Familiares
User.hasMany(Dependent, { foreignKey: 'userId', onDelete: 'CASCADE' });
Dependent.belongsTo(User, { foreignKey: 'userId' });

Dependent.hasMany(Appointment, { foreignKey: 'dependentId', onDelete: 'CASCADE' });
Appointment.belongsTo(Dependent, { as: 'dependent', foreignKey: 'dependentId' });


const syncDatabase =  async  () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados con la base de datos.');
  } catch (error) {
    console.error('Error al sincronizar los modelos:', error);
  }
};

module.exports = {
  User,
  Specialty,
  Doctor,
  Schedule,
  Appointment,
  HealthCenter,
  Dependent,
  PatientDocument,
  syncDatabase,
  sequelize,
  Notification,
};
