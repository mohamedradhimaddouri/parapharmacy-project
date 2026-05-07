const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');

// Cart
router.get('/cart', authenticate, cartController.getCart);
router.post('/cart', authenticate, cartController.addToCart);
router.put('/cart/:id', authenticate, cartController.updateCart);
router.delete('/cart/:id', authenticate, cartController.removeFromCart);
router.delete('/cart', authenticate, cartController.clearCart);

// Wishlist
router.get('/wishlist', authenticate, cartController.getWishlist);
router.post('/wishlist', authenticate, cartController.addToWishlist);
router.delete('/wishlist/:productId', authenticate, cartController.removeFromWishlist);

module.exports = router;
