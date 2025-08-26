const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  fullName: { type: DataTypes.STRING, allowNull: false },
  dni: { type: DataTypes.STRING, allowNull: false, unique: true },
  // NUEVO CAMPO: Número de Carnet
  obraSocialNumber: { type: DataTypes.STRING, allowNull: true }, // Permitimos que sea nulo
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING, allowNull: true },
  role: { type: DataTypes.ENUM('patient', 'admin', 'center_admin', 'super_admin'), allowNull: false, defaultValue: 'patient' },
  status: { type: DataTypes.ENUM('pending', 'active'), allowNull: false, defaultValue: 'active' }, // Los usuarios ahora se crean activos
  activationCode: { type: DataTypes.STRING, allowNull: true },
  healthCenterId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'HealthCenters', key: 'id' }
  },
  resetPasswordToken: { type: DataTypes.STRING, allowNull: true },
  resetPasswordExpires: { type: DataTypes.DATE, allowNull: true },
}, {
  timestamps: true,
  hooks: {
    beforeCreate:  async  (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate:  async  (user) => {
        if (user.changed('password') && user.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
        }
    }
  }
});

User.prototype.comparePassword =  async function (password) {
  if (!this.password) return false;
  return await bcrypt.compare(password, this.password);
};

module.exports = User;
