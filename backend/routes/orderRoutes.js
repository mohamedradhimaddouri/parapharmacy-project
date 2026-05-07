const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, orderController.createOrder);
router.get('/my-orders', authenticate, orderController.getMyOrders);
router.get('/', authenticate, authorize('admin', 'manager'), orderController.getAllOrders);
router.get('/:id', authenticate, orderController.getOrder);
router.put('/:id/status', authenticate, authorize('admin', 'manager'), orderController.updateOrderStatus);

module.exports = router;
