const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const { Usuario, Rol, Servicio } = require('./models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Base de datos recreada');

    // Crear roles
    const roles = await Rol.bulkCreate([
      { nombre: 'administrador', descripcion: 'Acceso completo al sistema' },
      { nombre: 'contador', descripcion: 'Acceso a módulos contables y financieros' },
      { nombre: 'asistente', descripcion: 'Acceso básico a clientes y notas' },
      { nombre: 'solo_lectura', descripcion: 'Solo puede ver información' },
    ]);
    console.log('Roles creados:', roles.length);

    // Crear usuario admin
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    const admin = await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@contabnaw.com',
      password: passwordHash,
      telefono: '+56 9 1234 5678',
      activo: true,
    });

    await admin.addRol(roles[0]);
    console.log('Usuario admin creado: admin@contabnaw.com / admin123');

    // Crear servicios por defecto
    const servicios = await Servicio.bulkCreate([
      { nombre: 'Contabilidad mensual', descripcion: 'Registro contable mensual completo', precioMensual: 80000 },
      { nombre: 'Declaración IVA', descripcion: 'Declaración mensual de IVA', precioMensual: 25000 },
      { nombre: 'Remuneraciones', descripcion: 'Cálculo y gestión de remuneraciones', precioMensual: 50000 },
      { nombre: 'Carpeta tributaria', descripcion: 'Preparación de carpeta tributaria anual', precioMensual: 0 },
      { nombre: 'Constitución empresa', descripcion: 'Constitución de empresa en el SII', precioMensual: 0 },
      { nombre: 'Facturación electrónica', descripcion: 'Emisión y gestión de facturas electrónicas', precioMensual: 35000 },
    ]);
    console.log('Servicios creados:', servicios.length);

    console.log('\n=== Seed completado exitosamente ===');
    console.log('Email: admin@contabnaw.com');
    console.log('Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
}

seed();
