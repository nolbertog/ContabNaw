const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CredencialCliente = sequelize.define('CredencialCliente', {
  idCredencial: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idCliente: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tipoSistema: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Ej: SII, Previred, Bancos, etc.',
  },
  usuario: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  password_encriptada: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING(255),
  },
  fechaActualizacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  observaciones: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'credenciales_clientes',
  timestamps: true,
});

module.exports = CredencialCliente;
