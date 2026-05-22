const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cliente = sequelize.define('Cliente', {
  idCliente: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  tipoCliente: {
    type: DataTypes.ENUM('natural', 'empresa'),
    allowNull: false,
  },
  nombreCompleto: {
    type: DataTypes.STRING(200),
    comment: 'Nombre completo para persona natural',
  },
  razonSocial: {
    type: DataTypes.STRING(200),
    comment: 'Razón social para empresa',
  },
  rut: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  fechaNacimiento: {
    type: DataTypes.DATEONLY,
  },
  giro: {
    type: DataTypes.STRING(200),
    comment: 'Giro comercial (solo empresa)',
  },
  representanteLegal: {
    type: DataTypes.STRING(200),
    comment: 'Representante legal (solo empresa)',
  },
  telefono: {
    type: DataTypes.STRING(20),
  },
  correo: {
    type: DataTypes.STRING(150),
  },
  direccion: {
    type: DataTypes.TEXT,
  },
  estado: {
    type: DataTypes.ENUM('activo', 'suspendido', 'moroso', 'inactivo'),
    defaultValue: 'activo',
  },
  fechaRegistro: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'clientes',
  timestamps: true,
});

module.exports = Cliente;
