/**
 * Product Routes
 */
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', productController.getProducts);
router.get('/featured/list', productController.getFeatured);
router.get('/search/suggestions', productController.searchSuggestions);
router.get('/:id', productController.getProduct);

// Admin/Manager routes
router.post('/', authenticate, authorize('admin', 'manager'), upload.single('image'), productController.createProduct);
router.put('/:id', authenticate, authorize('admin', 'manager'), upload.single('image'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);

module.exports = router;
