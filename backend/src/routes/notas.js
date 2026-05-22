const { Router } = require('express');
const notaController = require('../controllers/notaController');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.use(authenticate);

router.put('/:id', notaController.update);
router.delete('/:id', notaController.remove);

module.exports = router;
