/**
 * Cart & Wishlist Controller
 * Manages user shopping cart and wishlist
 */
const db = require('../config/database');

// ============= CART =============

exports.getCart = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT c.id, c.quantity, p.id as product_id, p.name, p.slug, p.price, p.discount_price,
              p.image, p.stock_quantity
       FROM cart c JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ? AND p.is_active = TRUE`,
      [req.user.id]
    );

    const total = items.reduce((sum, item) => {
      const price = parseFloat(item.discount_price || item.price);
      return sum + price * item.quantity;
    }, 0);

    res.json({ success: true, items, total: total.toFixed(2), count: items.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch cart.' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    // Check stock
    const [products] = await db.query('SELECT stock_quantity FROM products WHERE id = ? AND is_active = TRUE', [product_id]);
    if (products.length === 0) return res.status(404).json({ success: false, message: 'Product not found.' });
    if (products[0].stock_quantity < quantity) {
      return res.status(400).json({ success: false, message: 'Insufficient stock.' });
    }

    // Use ON DUPLICATE KEY UPDATE for cleaner upsert
    await db.query(
      `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [req.user.id, product_id, quantity]
    );

    res.json({ success: true, message: 'Added to cart.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add to cart.' });
  }
};

exports.updateCart = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [id, req.user.id]);
    } else {
      await db.query('UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, id, req.user.id]);
    }

    res.json({ success: true, message: 'Cart updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update cart.' });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Removed from cart.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove item.' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    await db.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to clear cart.' });
  }
};

// ============= WISHLIST =============

exports.getWishlist = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT w.id, p.id as product_id, p.name, p.slug, p.price, p.discount_price,
              p.image, p.stock_quantity, p.average_rating
       FROM wishlist w JOIN products p ON w.product_id = p.id
       WHERE w.user_id = ? AND p.is_active = TRUE
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch wishlist.' });
  }
};

exports.addToWishlist = async (req, res) => {
  try {
    const { product_id } = req.body;
    await db.query(
      'INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)',
      [req.user.id, product_id]
    );
    res.json({ success: true, message: 'Added to wishlist.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add to wishlist.' });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    await db.query('DELETE FROM wishlist WHERE product_id = ? AND user_id = ?', [req.params.productId, req.user.id]);
    res.json({ success: true, message: 'Removed from wishlist.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove from wishlist.' });
  }
};
