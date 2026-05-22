const { Router } = require('express');
const credencialController = require('../controllers/credencialController');
const { authenticate } = require('../middlewares/auth');
const { validateMasterKey } = require('../utils/validateMasterKey');

const router = Router();

router.use(authenticate);

// Actualizar y revelar credencial requieren clave maestra
router.put('/:id', validateMasterKey, credencialController.update);
router.delete('/:id', credencialController.remove);
router.post('/:id/reveal', validateMasterKey, credencialController.revealPassword);

module.exports = router;
