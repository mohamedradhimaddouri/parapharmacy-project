/**
 * Admin Controller
 * User management, supplier management, dashboard analytics
 */
const bcrypt = require('bcrypt');
const db = require('../config/database');

// ============= USERS =============

exports.getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT id, first_name, last_name, email, phone, city, role, is_active, created_at,
             (SELECT COUNT(*) FROM orders WHERE user_id = users.id) as order_count
      FROM users WHERE 1=1
    `;
    const params = [];

    if (role) { query += ' AND role = ?'; params.push(role); }
    if (search) {
      query += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
      const sp = `%${search}%`;
      params.push(sp, sp, sp);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [users] = await db.query(query, params);
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { first_name, last_name, email, password, phone, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (first_name, last_name, email, password, phone, role, email_verified)
       VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
      [first_name, last_name, email, hashedPassword, phone || null, role || 'client']
    );

    res.status(201).json({ success: true, message: 'User created.', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email already exists.' });
    }
    res.status(500).json({ success: false, message: 'Failed to create user.' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, role, is_active } = req.body;

    await db.query(
      `UPDATE users SET first_name=?, last_name=?, email=?, phone=?, role=?, is_active=? WHERE id=?`,
      [first_name, last_name, email, phone, role, is_active, id]
    );

    res.json({ success: true, message: 'User updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }
    await db.query('UPDATE users SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deactivated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
};

// ============= SUPPLIERS =============

exports.getSuppliers = async (req, res) => {
  try {
    const [suppliers] = await db.query(
      `SELECT s.*, COUNT(p.id) as product_count
       FROM suppliers s LEFT JOIN products p ON p.supplier_id = s.id
       WHERE s.is_active = TRUE GROUP BY s.id ORDER BY s.name`
    );
    res.json({ success: true, suppliers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch suppliers.' });
  }
};

exports.createSupplier = async (req, res) => {
  try {
    const { name, contact_person, email, phone, address, city, country, tax_id, notes } = req.body;
    const [result] = await db.query(
      `INSERT INTO suppliers (name, contact_person, email, phone, address, city, country, tax_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, contact_person, email, phone, address, city, country || 'Tunisia', tax_id, notes]
    );
    res.status(201).json({ success: true, message: 'Supplier created.', supplierId: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create supplier.' });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, contact_person, email, phone, address, city, country, notes, is_active } = req.body;

    await db.query(
      `UPDATE suppliers SET name=?, contact_person=?, email=?, phone=?, address=?, city=?, country=?, notes=?, is_active=?
       WHERE id=?`,
      [name, contact_person, email, phone, address, city, country, notes, is_active, id]
    );

    res.json({ success: true, message: 'Supplier updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update supplier.' });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    await db.query('UPDATE suppliers SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Supplier removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete supplier.' });
  }
};

// ============= DASHBOARD ANALYTICS =============

exports.getDashboardStats = async (req, res) => {
  try {
    // Aggregate counts
    const [[userCount]] = await db.query("SELECT COUNT(*) as count FROM users WHERE role = 'client' AND is_active = TRUE");
    const [[productCount]] = await db.query('SELECT COUNT(*) as count FROM products WHERE is_active = TRUE');
    const [[orderCount]] = await db.query('SELECT COUNT(*) as count FROM orders');
    const [[pendingOrders]] = await db.query("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'");

    // Revenue stats
    const [[totalRevenue]] = await db.query(
      "SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status NOT IN ('cancelled', 'refunded')"
    );
    const [[monthlyRevenue]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as total FROM orders
       WHERE status NOT IN ('cancelled', 'refunded')
       AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
    );
    const [[todayRevenue]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as total FROM orders
       WHERE status NOT IN ('cancelled', 'refunded') AND DATE(created_at) = CURDATE()`
    );

    // Sales by month (last 6 months)
    const [salesByMonth] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') as month,
              COUNT(*) as orders,
              COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       AND status NOT IN ('cancelled', 'refunded')
       GROUP BY month ORDER BY month`
    );

    // Top selling products
    const [topProducts] = await db.query(
      `SELECT p.id, p.name, p.image, p.price, SUM(oi.quantity) as total_sold
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       JOIN orders o ON oi.order_id = o.id
       WHERE o.status NOT IN ('cancelled', 'refunded')
       GROUP BY p.id ORDER BY total_sold DESC LIMIT 5`
    );

    // Recent orders
    const [recentOrders] = await db.query(
      `SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at,
              CONCAT(u.first_name, ' ', u.last_name) as customer_name
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );

    // Low stock alert count
    const [[lowStock]] = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE stock_quantity <= min_stock_alert AND is_active = TRUE'
    );

    res.json({
      success: true,
      stats: {
        users: userCount.count,
        products: productCount.count,
        orders: orderCount.count,
        pending_orders: pendingOrders.count,
        total_revenue: parseFloat(totalRevenue.total),
        monthly_revenue: parseFloat(monthlyRevenue.total),
        today_revenue: parseFloat(todayRevenue.total),
        low_stock_count: lowStock.count
      },
      sales_by_month: salesByMonth,
      top_products: topProducts,
      recent_orders: recentOrders
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
};

// ============= FINANCIAL REPORTS =============

exports.getFinancialReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const startDate = start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = end_date || new Date().toISOString().split('T')[0];

    // Revenue
    const [[revenue]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as revenue, COALESCE(SUM(tax_amount), 0) as tax,
              COUNT(*) as orders_count
       FROM orders
       WHERE DATE(created_at) BETWEEN ? AND ?
       AND status NOT IN ('cancelled', 'refunded')`,
      [startDate, endDate]
    );

    // Cost of goods sold
    const [[cogs]] = await db.query(
      `SELECT COALESCE(SUM(oi.quantity * p.cost_price), 0) as cogs
       FROM order_items oi JOIN products p ON oi.product_id = p.id
       JOIN orders o ON oi.order_id = o.id
       WHERE DATE(o.created_at) BETWEEN ? AND ?
       AND o.status NOT IN ('cancelled', 'refunded')`,
      [startDate, endDate]
    );

    // Expenses
    const [[expenses]] = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE expense_date BETWEEN ? AND ?`,
      [startDate, endDate]
    );

    const grossProfit = parseFloat(revenue.revenue) - parseFloat(cogs.cogs);
    const netProfit = grossProfit - parseFloat(expenses.total);

    res.json({
      success: true,
      report: {
        period: { start_date: startDate, end_date: endDate },
        revenue: parseFloat(revenue.revenue),
        cogs: parseFloat(cogs.cogs),
        gross_profit: grossProfit,
        expenses: parseFloat(expenses.total),
        net_profit: netProfit,
        tax_collected: parseFloat(revenue.tax),
        orders_count: revenue.orders_count
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate report.' });
  }
};
