const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Log = sequelize.define('Log', {
  idLog: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idUsuario: {
    type: DataTypes.INTEGER,
  },
  accion: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  entidad: {
    type: DataTypes.STRING(50),
  },
  idEntidad: {
    type: DataTypes.INTEGER,
  },
  detalle: {
    type: DataTypes.TEXT,
  },
  direccionIP: {
    type: DataTypes.STRING(45),
  },
}, {
  tableName: 'logs',
  timestamps: true,
});

module.exports = Log;
