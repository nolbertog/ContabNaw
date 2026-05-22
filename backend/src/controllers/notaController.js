const { NotaCliente, Cliente, Usuario } = require('../models');

const notaController = {
  async listByClient(req, res, next) {
    try {
      const { idCliente } = req.params;
      const notas = await NotaCliente.findAll({
        where: { idCliente },
        include: [{ model: Usuario, as: 'creador', attributes: ['idUsuario', 'nombre'] }],
        order: [['fecha', 'DESC']],
      });
      res.json(notas);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { idCliente } = req.params;
      const { descripcion, tipoNota } = req.body;

      // Verify client exists
      const cliente = await Cliente.findByPk(idCliente);
      if (!cliente) {
        return res.status(404).json({ error: 'Cliente no encontrado' });
      }

      const nota = await NotaCliente.create({
        idCliente,
        descripcion,
        tipoNota: tipoNota || 'observacion',
        usuarioCreador: req.usuario.idUsuario,
      });

      const notaConCreador = await NotaCliente.findByPk(nota.idNota, {
        include: [{ model: Usuario, as: 'creador', attributes: ['idUsuario', 'nombre'] }],
      });

      res.status(201).json(notaConCreador);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const nota = await NotaCliente.findByPk(req.params.id);
      if (!nota) {
        return res.status(404).json({ error: 'Nota no encontrada' });
      }
      await nota.update(req.body);
      res.json(nota);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const nota = await NotaCliente.findByPk(req.params.id);
      if (!nota) {
        return res.status(404).json({ error: 'Nota no encontrada' });
      }
      await nota.destroy();
      res.json({ message: 'Nota eliminada exitosamente' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = notaController;
