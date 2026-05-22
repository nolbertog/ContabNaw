const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Rol = require('./Rol');
const Cliente = require('./Cliente');
const Servicio = require('./Servicio');
const CredencialCliente = require('./CredencialCliente');
const Pago = require('./Pago');
const NotaCliente = require('./NotaCliente');
const HistorialComportamiento = require('./HistorialComportamiento');
const Notificacion = require('./Notificacion');
const Log = require('./Log');

// Asociaciones Usuario - Rol
Usuario.belongsToMany(Rol, { through: 'usuario_rol', timestamps: false });
Rol.belongsToMany(Usuario, { through: 'usuario_rol', timestamps: false });

// Asociaciones Cliente
Cliente.belongsToMany(Servicio, { through: 'cliente_servicio', timestamps: false });
Servicio.belongsToMany(Cliente, { through: 'cliente_servicio', timestamps: false });

Cliente.hasMany(CredencialCliente, { foreignKey: 'idCliente' });
CredencialCliente.belongsTo(Cliente, { foreignKey: 'idCliente' });

Cliente.hasMany(Pago, { foreignKey: 'idCliente' });
Pago.belongsTo(Cliente, { foreignKey: 'idCliente' });

Cliente.hasMany(NotaCliente, { foreignKey: 'idCliente' });
NotaCliente.belongsTo(Cliente, { foreignKey: 'idCliente' });

Cliente.hasMany(HistorialComportamiento, { foreignKey: 'idCliente' });
HistorialComportamiento.belongsTo(Cliente, { foreignKey: 'idCliente' });

// Notas con usuario creador
NotaCliente.belongsTo(Usuario, { foreignKey: 'usuarioCreador', as: 'creador' });
Usuario.hasMany(NotaCliente, { foreignKey: 'usuarioCreador', as: 'notas' });

// Logs
Log.belongsTo(Usuario, { foreignKey: 'idUsuario' });
Usuario.hasMany(Log, { foreignKey: 'idUsuario' });

module.exports = {
  sequelize,
  Usuario,
  Rol,
  Cliente,
  Servicio,
  CredencialCliente,
  Pago,
  NotaCliente,
  HistorialComportamiento,
  Notificacion,
  Log,
};
