const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NotaCliente = sequelize.define('NotaCliente', {
  idNota: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idCliente: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  fecha: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
  usuarioCreador: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tipoNota: {
    type: DataTypes.ENUM('llamada', 'reunion', 'observacion', 'acuerdo', 'seguimiento', 'otro'),
    defaultValue: 'observacion',
  },
}, {
  tableName: 'notas_clientes',
  timestamps: true,
});

module.exports = NotaCliente;
