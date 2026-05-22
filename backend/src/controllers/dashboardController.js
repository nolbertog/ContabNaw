const { Cliente, Pago, Servicio, Notificacion } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const sequelize = require('../config/database');

const dashboardController = {
  async getKPIs(req, res, next) {
    try {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const clientesActivos = await Cliente.count({
        where: { estado: { [Op.in]: ['activo', 'moroso'] } },
      });

      const clientesMorosos = await Cliente.count({
        where: { estado: 'moroso' },
      });

      const ingresosMes = await Pago.sum('monto', {
        where: {
          mesCorrespondiente: currentMonth,
          estado: 'pagado',
        },
      });

      const pagosPendientes = await Pago.count({
        where: { estado: 'pendiente' },
      });

      const nuevosClientes = await Cliente.count({
        where: {
          fechaRegistro: {
            [Op.gte]: new Date(now.getFullYear(), now.getMonth(), 1),
          },
        },
      });

      res.json({
        clientesActivos,
        clientesMorosos,
        ingresosMes: ingresosMes || 0,
        pagosPendientes,
        nuevosClientes,
      });
    } catch (error) {
      next(error);
    }
  },

  async getIngresosMensuales(req, res, next) {
    try {
      const ingresos = await Pago.findAll({
        attributes: [
          'mesCorrespondiente',
          [fn('SUM', col('monto')), 'total'],
          [fn('COUNT', col('idPago')), 'cantidad'],
        ],
        where: { estado: 'pagado' },
        group: ['mesCorrespondiente'],
        order: [['mesCorrespondiente', 'ASC']],
        limit: 12,
      });
      res.json(ingresos);
    } catch (error) {
      next(error);
    }
  },

  async getEstadoClientes(req, res, next) {
    try {
      const estados = await Cliente.findAll({
        attributes: ['estado', [fn('COUNT', col('idCliente')), 'cantidad']],
        group: ['estado'],
      });
      res.json(estados);
    } catch (error) {
      next(error);
    }
  },

  async getPagosPorMes(req, res, next) {
    try {
      const pagos = await Pago.findAll({
        attributes: [
          'mesCorrespondiente',
          [fn('COUNT', col('idPago')), 'cantidad'],
          [fn('SUM', col('monto')), 'total'],
        ],
        where: { estado: 'pagado' },
        group: ['mesCorrespondiente'],
        order: [['mesCorrespondiente', 'ASC']],
        limit: 12,
      });
      res.json(pagos);
    } catch (error) {
      next(error);
    }
  },

  async getServiciosMasContratados(req, res, next) {
    try {
      const servicios = await Servicio.findAll({
        attributes: ['idServicio', 'nombre', 'precioMensual'],
        include: [{
          model: Cliente,
          attributes: [],
          through: { attributes: [] },
        }],
      });

      const result = servicios.map((s) => ({
        nombre: s.nombre,
        cantidad: s.Clientes ? s.Clientes.length : 0,
        precio: s.precioMensual,
      })).sort((a, b) => b.cantidad - a.cantidad);

      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getAlertasRecientes(req, res, next) {
    try {
      const alertas = await Notificacion.findAll({
        order: [['createdAt', 'DESC']],
        limit: 10,
      });
      res.json(alertas);
    } catch (error) {
      next(error);
    }
  },

  async getUltimosPagos(req, res, next) {
    try {
      const pagos = await Pago.findAll({
        include: [{ model: Cliente, attributes: ['idCliente', 'nombreCompleto', 'razonSocial', 'rut'] }],
        order: [['fechaPago', 'DESC']],
        limit: 10,
      });
      res.json(pagos);
    } catch (error) {
      next(error);
    }
  },

  async getClientesMorosos(req, res, next) {
    try {
      const clientes = await Cliente.findAll({
        where: { estado: 'moroso' },
        include: [{
          model: Pago,
          where: { estado: 'pendiente' },
          required: false,
        }],
        limit: 10,
      });

      const result = clientes.map((c) => {
        const deuda = c.Pagos
          ? c.Pagos.reduce((sum, p) => sum + parseFloat(p.monto || 0), 0)
          : 0;
        return {
          idCliente: c.idCliente,
          nombre: c.nombreCompleto || c.razonSocial,
          rut: c.rut,
          deuda,
          diasAtraso: c.Pagos && c.Pagos.length > 0
            ? Math.floor((Date.now() - new Date(c.Pagos[0].fechaPago).getTime()) / (1000 * 60 * 60 * 24))
            : 0,
        };
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = dashboardController;
