const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notificacion = sequelize.define('Notificacion', {
  idNotificacion: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  titulo: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  mensaje: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  tipo: {
    type: DataTypes.ENUM('alerta', 'info', 'vencimiento', 'cobranza', 'sistema'),
    defaultValue: 'info',
  },
  leida: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  idCliente: {
    type: DataTypes.INTEGER,
  },
  fechaAlerta: {
    type: DataTypes.DATEONLY,
  },
}, {
  tableName: 'notificaciones',
  timestamps: true,
});

module.exports = Notificacion;
