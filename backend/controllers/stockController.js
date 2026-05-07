/**
 * Stock Controller
 * Handles inventory management, stock movements, and low-stock alerts
 */
const db = require('../config/database');

/**
 * Get all products with stock info (for stock dashboard)
 */
exports.getStockOverview = async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.id, p.name, p.sku, p.stock_quantity, p.min_stock_alert, p.max_stock,
              p.price, p.cost_price, c.name as category_name, s.name as supplier_name,
              CASE
                WHEN p.stock_quantity = 0 THEN 'out_of_stock'
                WHEN p.stock_quantity <= p.min_stock_alert THEN 'low_stock'
                ELSE 'in_stock'
              END as stock_status
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.is_active = TRUE
       ORDER BY p.stock_quantity ASC`
    );

    const summary = {
      total_products: products.length,
      out_of_stock: products.filter(p => p.stock_status === 'out_of_stock').length,
      low_stock: products.filter(p => p.stock_status === 'low_stock').length,
      total_stock_value: products.reduce((sum, p) => sum + (p.stock_quantity * parseFloat(p.cost_price || 0)), 0)
    };

    res.json({ success: true, products, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stock overview.' });
  }
};

/**
 * Get low stock alerts
 */
exports.getLowStock = async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT id, name, sku, stock_quantity, min_stock_alert, image
       FROM products
       WHERE stock_quantity <= min_stock_alert AND is_active = TRUE
       ORDER BY stock_quantity ASC`
    );
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch low stock items.' });
  }
};

/**
 * Adjust stock for a product (add or remove)
 * POST /api/stock/adjust
 */
exports.adjustStock = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    const { product_id, movement_type, quantity, reason, notes } = req.body;

    const [products] = await connection.query('SELECT stock_quantity FROM products WHERE id = ?', [product_id]);
    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const previous_stock = products[0].stock_quantity;
    let new_stock;

    if (movement_type === 'in' || movement_type === 'return') {
      new_stock = previous_stock + parseInt(quantity);
    } else if (movement_type === 'out' || movement_type === 'damaged') {
      new_stock = previous_stock - parseInt(quantity);
      if (new_stock < 0) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'Insufficient stock for this operation.' });
      }
    } else if (movement_type === 'adjustment') {
      new_stock = parseInt(quantity); // Direct set
    } else {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Invalid movement type.' });
    }

    await connection.query('UPDATE products SET stock_quantity = ? WHERE id = ?', [new_stock, product_id]);

    const movementQty = movement_type === 'adjustment' ? Math.abs(new_stock - previous_stock) : parseInt(quantity);

    await connection.query(
      `INSERT INTO stock_movements (product_id, movement_type, quantity, previous_stock, new_stock, reason, reference_type, user_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'manual', ?, ?)`,
      [product_id, movement_type, movementQty, previous_stock, new_stock, reason || 'Manual adjustment', req.user.id, notes || null]
    );

    await connection.commit();
    res.json({ success: true, message: 'Stock adjusted.', new_stock });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: 'Stock adjustment failed.', error: error.message });
  } finally {
    connection.release();
  }
};

/**
 * Get stock movement history
 */
exports.getStockMovements = async (req, res) => {
  try {
    const { product_id, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT sm.*, p.name as product_name, p.sku, u.first_name, u.last_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN users u ON sm.user_id = u.id
    `;
    const params = [];

    if (product_id) { query += ' WHERE sm.product_id = ?'; params.push(product_id); }
    query += ' ORDER BY sm.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [movements] = await db.query(query, params);
    res.json({ success: true, movements });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stock movements.' });
  }
};
