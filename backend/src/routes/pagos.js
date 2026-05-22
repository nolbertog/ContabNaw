const { Router } = require('express');
const pagoController = require('../controllers/pagoController');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.use(authenticate);

router.get('/', pagoController.list);
router.get('/:id', pagoController.getById);
router.post('/', pagoController.create);
router.put('/:id', pagoController.update);
router.delete('/:id', pagoController.remove);

module.exports = router;
