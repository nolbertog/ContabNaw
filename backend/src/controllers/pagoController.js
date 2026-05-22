const { Pago, Cliente } = require('../models');
const { Op } = require('sequelize');

const pagoController = {
  async list(req, res, next) {
    try {
      const { idCliente, estado, mes, page = 1, limit = 20 } = req.query;
      const where = {};

      if (idCliente) where.idCliente = idCliente;
      if (estado) where.estado = estado;
      if (mes) where.mesCorrespondiente = mes;

      const offset = (page - 1) * limit;
      const { count, rows } = await Pago.findAndCountAll({
        where,
        include: [{ model: Cliente, attributes: ['idCliente', 'nombreCompleto', 'razonSocial', 'rut'] }],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['fechaPago', 'DESC']],
      });

      res.json({
        pagos: rows,
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / limit),
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const pago = await Pago.findByPk(req.params.id, {
        include: [{ model: Cliente, attributes: ['idCliente', 'nombreCompleto', 'razonSocial', 'rut'] }],
      });
      if (!pago) {
        return res.status(404).json({ error: 'Pago no encontrado' });
      }
      res.json(pago);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const pago = await Pago.create(req.body);
      const pagoConCliente = await Pago.findByPk(pago.idPago, {
        include: [{ model: Cliente, attributes: ['idCliente', 'nombreCompleto', 'razonSocial', 'rut'] }],
      });
      res.status(201).json(pagoConCliente);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const pago = await Pago.findByPk(req.params.id);
      if (!pago) {
        return res.status(404).json({ error: 'Pago no encontrado' });
      }
      await pago.update(req.body);
      res.json(pago);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const pago = await Pago.findByPk(req.params.id);
      if (!pago) {
        return res.status(404).json({ error: 'Pago no encontrado' });
      }
      await pago.destroy();
      res.json({ message: 'Pago eliminado exitosamente' });
    } catch (error) {
      next(error);
    }
  },

  async getHistorial(req, res, next) {
    try {
      const { idCliente } = req.params;
      const pagos = await Pago.findAll({
        where: { idCliente },
        order: [['fechaPago', 'DESC']],
      });

      const totalPagado = pagos
        .filter((p) => p.estado === 'pagado')
        .reduce((sum, p) => sum + parseFloat(p.monto), 0);

      const deudaPendiente = pagos
        .filter((p) => p.estado === 'pendiente')
        .reduce((sum, p) => sum + parseFloat(p.monto), 0);

      res.json({
        pagos,
        totalPagado,
        deudaPendiente,
        totalPagos: pagos.length,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = pagoController;
