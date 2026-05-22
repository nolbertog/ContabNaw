const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pago = sequelize.define('Pago', {
  idPago: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idCliente: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  monto: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  fechaPago: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  mesCorrespondiente: {
    type: DataTypes.STRING(7),
    comment: 'Formato: YYYY-MM',
  },
  estado: {
    type: DataTypes.ENUM('pagado', 'pendiente', 'parcial', 'anulado'),
    defaultValue: 'pagado',
  },
  metodoPago: {
    type: DataTypes.STRING(50),
    comment: 'Ej: transferencia, efectivo, tarjeta, WebPay',
  },
  comprobante: {
    type: DataTypes.TEXT,
  },
  observaciones: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'pagos',
  timestamps: true,
});

module.exports = Pago;
