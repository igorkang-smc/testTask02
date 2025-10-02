const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const AppError = require('../utils/appError');

async function signup(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new AppError('Validation failed', 422, errors.array());
      return next(error);
    }

    const user = await authService.signup(req.body);

    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  signup,
};
