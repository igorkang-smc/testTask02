const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const AppError = require('../utils/appError');

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new AppError('Validation failed', 422, errors.array()))
    }

    const result = await authService.login(req.body);

    return res.status(200).json({
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError('Authorization header missing', 401);
    }

    const [, token] = authHeader.split(' ');
    const decoded = jwt.decode(token);

    if (!decoded || !decoded.jti || !decoded.exp) {
      throw new AppError('Invalid token payload', 400);
    }

    await authService.logout({ jwtId: decoded.jti, exp: decoded.exp });

    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  logout,
};
