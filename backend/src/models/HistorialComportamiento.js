const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HistorialComportamiento = sequelize.define('HistorialComportamiento', {
  idComportamiento: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idCliente: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tipo: {
    type: DataTypes.STRING(100),
    comment: 'Ej: pago_atrasado, no_responde, puntual, conflictivo',
  },
  descripcion: {
    type: DataTypes.TEXT,
  },
  fecha: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'historial_comportamiento',
  timestamps: true,
});

module.exports = HistorialComportamiento;
