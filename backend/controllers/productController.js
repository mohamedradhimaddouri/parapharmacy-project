/**
 * Product Controller
 * Handles all product-related operations: list, search, CRUD
 */
const db = require('../config/database');
 
exports.getProducts = async (req, res) => {
  try {
    const {
      category, search, min_price, max_price, sort = 'newest',
      featured, in_stock, page = 1, limit = 12
    } = req.query;
 
    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = TRUE
    `;
    const params = [];
 
    if (category) { query += ' AND c.slug = ?'; params.push(category); }
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }
    if (min_price) { query += ' AND p.price >= ?'; params.push(parseFloat(min_price)); }
    if (max_price) { query += ' AND p.price <= ?'; params.push(parseFloat(max_price)); }
    if (featured === 'true') query += ' AND p.is_featured = TRUE';
    if (in_stock === 'true') query += ' AND p.stock_quantity > 0';
 
    const sortOptions = {
      newest: 'p.created_at DESC', oldest: 'p.created_at ASC',
      price_low: 'p.price ASC', price_high: 'p.price DESC',
      name: 'p.name ASC', popular: 'p.sales_count DESC', rating: 'p.average_rating DESC'
    };
    query += ` ORDER BY ${sortOptions[sort] || sortOptions.newest}`;
 
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
 
    const [products] = await db.query(query, params);
 
    let countQuery = 'SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = TRUE';
    const countParams = [];
    if (category) { countQuery += ' AND c.slug = ?'; countParams.push(category); }
    if (search) {
      countQuery += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      const sp = `%${search}%`;
      countParams.push(sp, sp, sp);
    }
    if (min_price) { countQuery += ' AND p.price >= ?'; countParams.push(parseFloat(min_price)); }
    if (max_price) { countQuery += ' AND p.price <= ?'; countParams.push(parseFloat(max_price)); }
    if (featured === 'true') countQuery += ' AND p.is_featured = TRUE';
    if (in_stock === 'true') countQuery += ' AND p.stock_quantity > 0';
 
    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;
 
    res.json({
      success: true, products,
      pagination: {
        total, page: parseInt(page), limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};
 
exports.getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const isNumeric = /^\d+$/.test(id);
 
    const query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug, s.name as supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'} AND p.is_active = TRUE
    `;
 
    const [products] = await db.query(query, [id]);
    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
 
    db.query('UPDATE products SET views = views + 1 WHERE id = ?', [products[0].id]).catch(() => {});
 
    const [reviews] = await db.query(
      `SELECT r.*, u.first_name, u.last_name, u.avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC LIMIT 10`,
      [products[0].id]
    );
 
    const [related] = await db.query(
      `SELECT id, name, slug, price, discount_price, image, average_rating
       FROM products WHERE category_id = ? AND id != ? AND is_active = TRUE LIMIT 4`,
      [products[0].category_id, products[0].id]
    );
 
    res.json({ success: true, product: products[0], reviews, related });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product.' });
  }
};
 
exports.createProduct = async (req, res) => {
  try {
    const {
      name, description, short_description, sku, barcode, category_id, supplier_id,
      price, cost_price, discount_price, stock_quantity, min_stock_alert,
      brand, ingredients, usage_instructions, is_featured
    } = req.body;
 
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const image = req.file ? req.file.filename : null;
 
    const [result] = await db.query(
      `INSERT INTO products (
        name, slug, description, short_description, sku, barcode, category_id, supplier_id,
        price, cost_price, discount_price, stock_quantity, min_stock_alert, brand,
        ingredients, usage_instructions, is_featured, image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, description, short_description, sku, barcode || null,
        category_id || null, supplier_id || null, price, cost_price || 0,
        discount_price || null, stock_quantity || 0, min_stock_alert || 10,
        brand || null, ingredients || null, usage_instructions || null,
        is_featured === 'true' || is_featured === true ? 1 : 0, image
      ]
    );
 
    if (stock_quantity > 0) {
      await db.query(
        `INSERT INTO stock_movements (product_id, movement_type, quantity, previous_stock, new_stock, reason, user_id)
         VALUES (?, 'in', ?, 0, ?, 'Initial stock', ?)`,
        [result.insertId, stock_quantity, stock_quantity, req.user.id]
      );
    }
 
    res.status(201).json({ success: true, message: 'Product created successfully.', productId: result.insertId });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Failed to create product.', error: error.message });
  }
};
 
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
 
    if (req.file) updates.image = req.file.filename;
 
    const allowedFields = [
      'name', 'description', 'short_description', 'price', 'cost_price', 'discount_price',
      'stock_quantity', 'min_stock_alert', 'category_id', 'supplier_id', 'brand',
      'ingredients', 'usage_instructions', 'is_featured', 'is_active', 'image'
    ];
 
    const setClauses = [];
    const params = [];
 
    for (const field of allowedFields) {
      if (updates[field] === undefined) continue;
 
      let value = updates[field];
 
      // Convertir les booléens string → 0/1
      if (field === 'is_featured' || field === 'is_active') {
        value = value === 'true' || value === true || value === 1 ? 1 : 0;
      }
 
      // Convertir les chaînes vides → null
      if (value === '') value = null;
 
      setClauses.push(`${field} = ?`);
      params.push(value);
    }
 
    if (setClauses.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update.' });
    }
 
    params.push(id);
    await db.query(`UPDATE products SET ${setClauses.join(', ')} WHERE id = ?`, params);
 
    res.json({ success: true, message: 'Product updated successfully.' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Failed to update product.', error: error.message });
  }
};
 
exports.deleteProduct = async (req, res) => {
  try {
    await db.query('UPDATE products SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};
 
exports.getFeatured = async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.*, c.name as category_name
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_featured = TRUE AND p.is_active = TRUE
       ORDER BY p.created_at DESC LIMIT 8`
    );
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch featured products.' });
  }
};
 
exports.searchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });
 
    const [products] = await db.query(
      `SELECT id, name, slug, image, price FROM products
       WHERE is_active = TRUE AND name LIKE ? LIMIT 5`,
      [`%${q}%`]
    );
 
    res.json({ success: true, suggestions: products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Search failed.' });
  }
};