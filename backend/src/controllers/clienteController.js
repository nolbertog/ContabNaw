const { Cliente, Pago, NotaCliente, CredencialCliente, Servicio, HistorialComportamiento } = require('../models');
const { Op } = require('sequelize');

const clienteController = {
  async list(req, res, next) {
    try {
      const { estado, tipo, search, page = 1, limit = 20 } = req.query;
      const where = {};

      if (estado) where.estado = estado;
      if (tipo) where.tipoCliente = tipo;
      if (search) {
        where[Op.or] = [
          { nombreCompleto: { [Op.like]: `%${search}%` } },
          { razonSocial: { [Op.like]: `%${search}%` } },
          { rut: { [Op.like]: `%${search}%` } },
          { correo: { [Op.like]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Cliente.findAndCountAll({
        where,
        include: [{ model: Servicio, attributes: ['idServicio', 'nombre'] }],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['fechaRegistro', 'DESC']],
      });

      res.json({
        clientes: rows,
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
      const cliente = await Cliente.findByPk(req.params.id, {
        include: [
          { model: Servicio, attributes: ['idServicio', 'nombre', 'precioMensual'] },
          { model: CredencialCliente, attributes: ['idCredencial', 'tipoSistema', 'usuario', 'url', 'fechaActualizacion', 'observaciones'] },
          { model: HistorialComportamiento },
        ],
      });

      if (!cliente) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }

      // Obtener último pago
      const ultimoPago = await Pago.findOne({
        where: { idCliente: cliente.idCliente },
        order: [['fechaPago', 'DESC']],
      });

      // Contar pagos morosos
      const pagosPendientes = await Pago.count({
        where: { idCliente: cliente.idCliente, estado: 'pendiente' },
      });

      res.json({
        ...cliente.toJSON(),
        ultimoPago,
        pagosPendientes,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const cliente = await Cliente.create(req.body);
      res.status(201).json(cliente);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const cliente = await Cliente.findByPk(req.params.id);
      if (!cliente) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }
      await cliente.update(req.body);
      res.json(cliente);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const cliente = await Cliente.findByPk(req.params.id);
      if (!cliente) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }
      await cliente.update({ estado: 'inactivo' });
      res.json({ message: 'Cliente desactivado exitosamente' });
    } catch (error) {
      next(error);
    }
  },

  async assignServices(req, res, next) {
    try {
      const { id } = req.params;
      const { serviciosIds } = req.body;

      const cliente = await Cliente.findByPk(id);
      if (!cliente) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }

      await cliente.setServicios(serviciosIds);
      const servicios = await cliente.getServicios();

      res.json(servicios);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = clienteController;
