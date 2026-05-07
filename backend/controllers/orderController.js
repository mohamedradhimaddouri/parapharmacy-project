/**
 * Order Controller
 * Handles order creation, listing, status changes, and stock decrement
 */
const db = require('../config/database');

/**
 * Create a new order from cart items
 * POST /api/orders
 */
exports.createOrder = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const {
      items, shipping_address, shipping_city, shipping_postal_code,
      shipping_phone, payment_method, notes, promo_code
    } = req.body;

    if (!items || items.length === 0) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty.' });
    }

    // Verify product availability and calculate total
    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const [products] = await connection.query(
        'SELECT id, name, sku, price, discount_price, stock_quantity FROM products WHERE id = ? AND is_active = TRUE',
        [item.product_id]
      );

      if (products.length === 0) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: `Product ID ${item.product_id} not found.` });
      }

      const product = products[0];
      if (product.stock_quantity < item.quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`
        });
      }

      const unitPrice = parseFloat(product.discount_price || product.price);
      const itemSubtotal = unitPrice * item.quantity;
      subtotal += itemSubtotal;

      verifiedItems.push({
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        quantity: item.quantity,
        unit_price: unitPrice,
        subtotal: itemSubtotal,
        previous_stock: product.stock_quantity
      });
    }

    // Apply promo code if provided
    let discount_amount = 0;
    if (promo_code) {
      const [promos] = await connection.query(
        `SELECT * FROM promotions WHERE code = ? AND is_active = TRUE
         AND (expires_at IS NULL OR expires_at >= CURDATE())
         AND (starts_at IS NULL OR starts_at <= CURDATE())`,
        [promo_code]
      );

      if (promos.length > 0) {
        const promo = promos[0];
        if (subtotal >= promo.min_purchase) {
          discount_amount = promo.discount_type === 'percentage'
            ? subtotal * (promo.discount_value / 100)
            : promo.discount_value;
          if (promo.max_discount) discount_amount = Math.min(discount_amount, promo.max_discount);

          await connection.query('UPDATE promotions SET usage_count = usage_count + 1 WHERE id = ?', [promo.id]);
        }
      }
    }

    const tax_amount = (subtotal - discount_amount) * 0.19; // 19% VAT (Tunisia)
    const shipping_cost = subtotal >= 100 ? 0 : 7; // Free shipping above 100 TND
    const total_amount = subtotal - discount_amount + tax_amount + shipping_cost;

    const order_number = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

    // Insert order
    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        order_number, user_id, total_amount, subtotal, tax_amount, shipping_cost, discount_amount,
        payment_method, shipping_address, shipping_city, shipping_postal_code, shipping_phone, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order_number, req.user.id, total_amount, subtotal, tax_amount, shipping_cost, discount_amount,
        payment_method || 'cash_on_delivery', shipping_address, shipping_city,
        shipping_postal_code, shipping_phone, notes || null
      ]
    );

    const orderId = orderResult.insertId;

    // Insert order items, decrement stock, log stock movements
    for (const item of verifiedItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.product_name, item.product_sku, item.quantity, item.unit_price, item.subtotal]
      );

      const newStock = item.previous_stock - item.quantity;
      await connection.query(
        'UPDATE products SET stock_quantity = ?, sales_count = sales_count + ? WHERE id = ?',
        [newStock, item.quantity, item.product_id]
      );

      await connection.query(
        `INSERT INTO stock_movements (product_id, movement_type, quantity, previous_stock, new_stock, reason, reference_type, reference_id, user_id)
         VALUES (?, 'out', ?, ?, ?, 'Order placed', 'order', ?, ?)`,
        [item.product_id, item.quantity, item.previous_stock, newStock, orderId, req.user.id]
      );
    }

    // Clear user's cart
    await connection.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);

    // Create notification for user
    await connection.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, ?, ?, 'order', ?)`,
      [req.user.id, 'Order Placed Successfully', `Your order #${order_number} has been placed.`, `/orders/${orderId}`]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: { id: orderId, order_number, total_amount, status: 'pending' }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Failed to create order.', error: error.message });
  } finally {
    connection.release();
  }
};

/**
 * Get current user's orders
 * GET /api/orders/my-orders
 */
exports.getMyOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*,
              (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

/**
 * Get order details
 * GET /api/orders/:id
 */
exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    let query = `
      SELECT o.*, u.first_name, u.last_name, u.email, u.phone
      FROM orders o JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `;
    const params = [id];

    // Clients can only view their own orders
    if (req.user.role === 'client') {
      query += ' AND o.user_id = ?';
      params.push(req.user.id);
    }

    const [orders] = await db.query(query, params);
    if (orders.length === 0) return res.status(404).json({ success: false, message: 'Order not found.' });

    const [items] = await db.query(
      `SELECT oi.*, p.image, p.slug FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
      [id]
    );

    res.json({ success: true, order: orders[0], items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch order.' });
  }
};

/**
 * Get all orders (admin/manager)
 * GET /api/orders
 */
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT o.*, u.first_name, u.last_name, u.email,
             (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o JOIN users u ON o.user_id = u.id
    `;
    const params = [];

    if (status) { query += ' WHERE o.status = ?'; params.push(status); }
    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [orders] = await db.query(query, params);
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

/**
 * Update order status (admin/manager)
 * PUT /api/orders/:id/status
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status } = req.body;

    const updates = [];
    const params = [];

    if (status) { updates.push('status = ?'); params.push(status); }
    if (payment_status) { updates.push('payment_status = ?'); params.push(payment_status); }
    if (status === 'preparing' && req.user.role === 'manager') {
      updates.push('prepared_by = ?');
      params.push(req.user.id);
    }

    if (updates.length === 0) return res.status(400).json({ success: false, message: 'No updates provided.' });

    params.push(id);
    await db.query(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`, params);

    // Notify customer of status change
    const [orders] = await db.query('SELECT user_id, order_number FROM orders WHERE id = ?', [id]);
    if (orders.length > 0) {
      await db.query(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, ?, ?, 'order', ?)`,
        [orders[0].user_id, 'Order Update', `Your order #${orders[0].order_number} is now ${status}.`, `/orders/${id}`]
      );
    }

    res.json({ success: true, message: 'Order status updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order.' });
  }
};
