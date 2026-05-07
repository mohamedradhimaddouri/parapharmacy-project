/**
 * Reviews and Notifications Controller
 */
const db = require('../config/database');

// ============= REVIEWS =============

exports.createReview = async (req, res) => {
  try {
    const { product_id, rating, title, comment } = req.body;

    // Check if user purchased this product
    const [purchases] = await db.query(
      `SELECT 1 FROM order_items oi JOIN orders o ON oi.order_id = o.id
       WHERE oi.product_id = ? AND o.user_id = ? AND o.status = 'delivered' LIMIT 1`,
      [product_id, req.user.id]
    );

    const is_verified_purchase = purchases.length > 0;

    await db.query(
      `INSERT INTO reviews (product_id, user_id, rating, title, comment, is_verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title),
                               comment = VALUES(comment), created_at = NOW()`,
      [product_id, req.user.id, rating, title, comment, is_verified_purchase]
    );

    // Refresh product rating aggregate
    await db.query(
      `UPDATE products SET
         average_rating = (SELECT AVG(rating) FROM reviews WHERE product_id = ? AND is_approved = TRUE),
         review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ? AND is_approved = TRUE)
       WHERE id = ?`,
      [product_id, product_id, product_id]
    );

    res.status(201).json({ success: true, message: 'Review submitted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.first_name, u.last_name, u.avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC`,
      [req.params.productId]
    );
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    await db.query('DELETE FROM reviews WHERE id = ? AND (user_id = ? OR ? = "admin")',
      [req.params.id, req.user.id, req.user.role]);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete review.' });
  }
};

// ============= NOTIFICATIONS =============

exports.getNotifications = async (req, res) => {
  try {
    const [notifications] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );

    const [[unread]] = await db.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [req.user.id]
    );

    res.json({ success: true, notifications, unread_count: unread.count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await db.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notifications.' });
  }
};
