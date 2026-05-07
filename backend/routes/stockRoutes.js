const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/overview', authenticate, authorize('admin', 'manager'), stockController.getStockOverview);
router.get('/low', authenticate, authorize('admin', 'manager'), stockController.getLowStock);
router.get('/movements', authenticate, authorize('admin', 'manager'), stockController.getStockMovements);
router.post('/adjust', authenticate, authorize('admin', 'manager'), stockController.adjustStock);

module.exports = router;
