const { Router } = require('express');
const servicioController = require('../controllers/servicioController');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.use(authenticate);

router.get('/', servicioController.list);
router.post('/', servicioController.create);
router.put('/:id', servicioController.update);
router.delete('/:id', servicioController.remove);

module.exports = router;
