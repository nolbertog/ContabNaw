const { Router } = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.use(authenticate);

router.get('/kpis', dashboardController.getKPIs);
router.get('/ingresos-mensuales', dashboardController.getIngresosMensuales);
router.get('/estado-clientes', dashboardController.getEstadoClientes);
router.get('/pagos-por-mes', dashboardController.getPagosPorMes);
router.get('/servicios-mas-contratados', dashboardController.getServiciosMasContratados);
router.get('/alertas', dashboardController.getAlertasRecientes);
router.get('/ultimos-pagos', dashboardController.getUltimosPagos);
router.get('/clientes-morosos', dashboardController.getClientesMorosos);

module.exports = router;
