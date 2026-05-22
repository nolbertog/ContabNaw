const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario, Rol } = require('../models');

const authController = {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
      }

      const usuario = await Usuario.findOne({
        where: { email },
        include: [Rol],
      });

      if (!usuario) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      if (!usuario.activo) {
        return res.status(401).json({ error: 'Usuario inactivo' });
      }

      const passwordValida = await bcrypt.compare(password, usuario.password);
      if (!passwordValida) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { id: usuario.idUsuario, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      res.json({
        token,
        usuario: {
          id: usuario.idUsuario,
          nombre: usuario.nombre,
          email: usuario.email,
          roles: usuario.Rols ? usuario.Rols.map((r) => r.nombre) : [],
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async register(req, res, next) {
    try {
      const { nombre, email, password, telefono } = req.body;

      if (!nombre || !email || !password) {
        return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
      }

      const existe = await Usuario.findOne({ where: { email } });
      if (existe) {
        return res.status(409).json({ error: 'El email ya está registrado' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const usuario = await Usuario.create({
        nombre,
        email,
        password: passwordHash,
        telefono,
      });

      // Asignar rol por defecto "asistente"
      const rolAsistente = await Rol.findOne({ where: { nombre: 'asistente' } });
      if (rolAsistente) {
        await usuario.addRol(rolAsistente);
      }

      res.status(201).json({
        message: 'Usuario creado exitosamente',
        usuario: {
          id: usuario.idUsuario,
          nombre: usuario.nombre,
          email: usuario.email,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async profile(req, res, next) {
    try {
      const usuario = await Usuario.findByPk(req.usuario.idUsuario, {
        attributes: { exclude: ['password'] },
        include: [Rol],
      });

      res.json({
        usuario: {
          ...usuario.toJSON(),
          roles: usuario.Rols ? usuario.Rols.map((r) => r.nombre) : [],
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
