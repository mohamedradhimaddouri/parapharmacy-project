/**
 * Validation Middleware
 * Centralizes input validation using express-validator
 */
const { validationResult } = require('express-validator');

/**
 * Returns validation errors if any are found.
 * Place this AFTER express-validator chain handlers in route definitions.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = { validate };
