const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

// Reviews
router.post('/reviews', authenticate, reviewController.createReview);
router.get('/reviews/product/:productId', reviewController.getProductReviews);
router.delete('/reviews/:id', authenticate, reviewController.deleteReview);

// Notifications
router.get('/notifications', authenticate, reviewController.getNotifications);
router.put('/notifications/:id/read', authenticate, reviewController.markAsRead);
router.put('/notifications/read-all', authenticate, reviewController.markAllAsRead);

module.exports = router;
