const { Router } = require('express');
const clienteController = require('../controllers/clienteController');
const notaController = require('../controllers/notaController');
const pagoController = require('../controllers/pagoController');
const credencialController = require('../controllers/credencialController');
const { authenticate } = require('../middlewares/auth');
const { validateMasterKey } = require('../utils/validateMasterKey');

const router = Router();

router.use(authenticate);

router.get('/', clienteController.list);
router.get('/:id', clienteController.getById);
router.post('/', clienteController.create);
router.put('/:id', clienteController.update);
router.delete('/:id', clienteController.remove);

// Asignar servicios
router.post('/:id/servicios', clienteController.assignServices);

// Notas del cliente
router.get('/:idCliente/notas', notaController.listByClient);
router.post('/:idCliente/notas', notaController.create);

// Pagos del cliente (historial)
router.get('/:idCliente/pagos', pagoController.getHistorial);

// Credenciales del cliente (listar no requiere masterKey)
router.get('/:idCliente/credenciales', credencialController.listByClient);
// Crear credencial requiere clave maestra
router.post('/:idCliente/credenciales', validateMasterKey, credencialController.create);

module.exports = router;
