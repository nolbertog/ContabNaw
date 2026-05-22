const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const clienteRoutes = require('./routes/clientes');
const pagoRoutes = require('./routes/pagos');
const notaRoutes = require('./routes/notas');
const dashboardRoutes = require('./routes/dashboard');
const servicioRoutes = require('./routes/servicios');
const credencialRoutes = require('./routes/credenciales');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/pagos', pagoRoutes);
app.use('/api/notas', notaRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/servicios', servicioRoutes);
app.use('/api/credenciales', credencialRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Sync database and start server
async function start() {
  try {
    await sequelize.sync({ alter: true });
    console.log('Base de datos sincronizada correctamente');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
  }
}

start();

module.exports = app;
