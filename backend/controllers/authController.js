/**
 * Authentication Controller
 * Handles user registration, login, password reset, and profile management
 */
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const db = require('../config/database');
const { generateToken } = require('../config/jwt');

/**
 * Register a new user
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { first_name, last_name, email, password, phone, address, city } = req.body;

    // Check if email already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // Hash password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const [result] = await db.query(
      `INSERT INTO users (first_name, last_name, email, password, phone, address, city, verification_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, email, hashedPassword, phone || null, address || null, city || null, verificationToken]
    );

    const user = {
      id: result.insertId,
      first_name,
      last_name,
      email,
      role: 'client'
    };

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Registration failed.', error: error.message });
  }
};

/**
 * Login an existing user
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await db.query(
      'SELECT id, first_name, last_name, email, password, role, is_active, avatar FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken(user);
    delete user.password;

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed.', error: error.message });
  }
};

/**
 * Get current logged-in user profile
 * GET /api/auth/me
 */
exports.getMe = async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, first_name, last_name, email, phone, address, city, postal_code,
              role, avatar, preferred_language, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Could not fetch profile.' });
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, phone, address, city, postal_code, preferred_language } = req.body;
    const avatar = req.file ? req.file.filename : null;

    // Build dynamic SET clause to optionally include avatar
    let query = `UPDATE users SET first_name=?, last_name=?, phone=?, address=?, city=?, postal_code=?, preferred_language=?`;
    const params = [first_name, last_name, phone, address, city, postal_code, preferred_language || 'fr'];

    if (avatar) {
      query += `, avatar=?`;
      params.push(avatar);
    }

    query += ` WHERE id=?`;
    params.push(req.user.id);

    await db.query(query, params);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      avatar: avatar || undefined
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Profile update failed.' });
  }
};

/**
 * Change password
 * PUT /api/auth/password
 */
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    const [users] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(current_password, users[0].password);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Password change failed.' });
  }
};
