const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Dashboard & Reports
router.get('/dashboard', authenticate, authorize('admin', 'manager'), adminController.getDashboardStats);
router.get('/reports/financial', authenticate, authorize('admin', 'manager'), adminController.getFinancialReport);

// Users management (admin only)
router.get('/users', authenticate, authorize('admin'), adminController.getUsers);
router.post('/users', authenticate, authorize('admin'), adminController.createUser);
router.put('/users/:id', authenticate, authorize('admin'), adminController.updateUser);
router.delete('/users/:id', authenticate, authorize('admin'), adminController.deleteUser);

// Suppliers
router.get('/suppliers', authenticate, authorize('admin', 'manager'), adminController.getSuppliers);
router.post('/suppliers', authenticate, authorize('admin', 'manager'), adminController.createSupplier);
router.put('/suppliers/:id', authenticate, authorize('admin', 'manager'), adminController.updateSupplier);
router.delete('/suppliers/:id', authenticate, authorize('admin'), adminController.deleteSupplier);

module.exports = router;
