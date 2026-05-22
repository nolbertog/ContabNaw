const { CredencialCliente } = require('../models');
const { encrypt, decrypt } = require('../utils/encrypt');

const credencialController = {
  async listByClient(req, res, next) {
    try {
      const { idCliente } = req.params;
      const credenciales = await CredencialCliente.findAll({
        where: { idCliente },
        attributes: { exclude: ['password_encriptada'] },
        order: [['tipoSistema', 'ASC']],
      });
      res.json(credenciales);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { password, ...data } = req.body;
      // encrypt recibe la masterKey validada por el middleware
      const credencial = await CredencialCliente.create({
        ...data,
        password_encriptada: encrypt(password || '', req.masterKey),
      });

      const { password_encriptada, ...result } = credencial.toJSON();
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async revealPassword(req, res, next) {
    try {
      const credencial = await CredencialCliente.findByPk(req.params.id);
      if (!credencial) {
        return res.status(404).json({ error: 'Credencial no encontrada' });
      }

      res.json({
        idCredencial: credencial.idCredencial,
        password: decrypt(credencial.password_encriptada, req.masterKey),
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const credencial = await CredencialCliente.findByPk(req.params.id);
      if (!credencial) {
        return res.status(404).json({ error: 'Credencial no encontrada' });
      }

      const updateData = { ...req.body };
      if (updateData.password) {
        updateData.password_encriptada = encrypt(updateData.password, req.masterKey);
        delete updateData.password;
      }
      updateData.fechaActualizacion = new Date();

      await credencial.update(updateData);
      const { password_encriptada, ...result } = credencial.toJSON();
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const credencial = await CredencialCliente.findByPk(req.params.id);
      if (!credencial) {
        return res.status(404).json({ error: 'Credencial no encontrada' });
      }
      await credencial.destroy();
      res.json({ message: 'Credencial eliminada' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = credencialController;
