/**
 * Category Controller - CRUD operations for product categories
 */
const db = require('../config/database');

exports.getCategories = async (req, res) => {
  try {
    const [categories] = await db.query(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
       WHERE c.is_active = TRUE
       GROUP BY c.id
       ORDER BY c.display_order ASC, c.name ASC`
    );
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

exports.getCategory = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories WHERE id = ? OR slug = ?', [req.params.id, req.params.id]);
    if (categories.length === 0) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, category: categories[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch category.' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, parent_id, display_order } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const image = req.file ? req.file.filename : null;

    const [result] = await db.query(
      'INSERT INTO categories (name, slug, description, image, parent_id, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [name, slug, description, image, parent_id || null, display_order || 0]
    );

    res.status(201).json({ success: true, message: 'Category created.', categoryId: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create category.', error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active, display_order } = req.body;
    const updates = [];
    const params = [];

    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (description !== undefined) { updates.push('description = ?'); params.push(description); }
    if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active); }
    if (display_order !== undefined) { updates.push('display_order = ?'); params.push(display_order); }
    if (req.file) { updates.push('image = ?'); params.push(req.file.filename); }

    if (updates.length === 0) return res.status(400).json({ success: false, message: 'No fields to update.' });

    params.push(id);
    await db.query(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ success: true, message: 'Category updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    await db.query('UPDATE categories SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};
