const { Servicio } = require('../models');

const servicioController = {
  async list(req, res, next) {
    try {
      const servicios = await Servicio.findAll({
        order: [['nombre', 'ASC']],
      });
      res.json(servicios);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const servicio = await Servicio.create(req.body);
      res.status(201).json(servicio);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const servicio = await Servicio.findByPk(req.params.id);
      if (!servicio) {
        return res.status(404).json({ error: 'Servicio no encontrado' });
      }
      await servicio.update(req.body);
      res.json(servicio);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const servicio = await Servicio.findByPk(req.params.id);
      if (!servicio) {
        return res.status(404).json({ error: 'Servicio no encontrado' });
      }
      await servicio.destroy();
      res.json({ message: 'Servicio eliminado' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = servicioController;
