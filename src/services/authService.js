const bcrypt = require('bcryptjs');
const AppError = require('../utils/appError');
const { User, withTransaction } = require('../models');
const tokenService = require('./tokenService');

async function signup({ email, name, password }) {
  const existing = await User.unscoped().findOne({ where: { email } });
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await withTransaction((transaction) =>
    User.create(
      {
        email,
        name,
        passwordHash,
      },
      { transaction }
    )
  );

  return user.toSafeJSON();
}

async function validateUserCredentials({ email, password }) {
  const user = await User.scope('withPassword').findOne({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  return user;
}

async function login({ email, password }) {
  const user = await validateUserCredentials({ email, password });

  const { token, jwtId } = tokenService.generateToken(user);

  return {
    token,
    user: user.toSafeJSON(),
    jwtId,
  };
}

function logout({ jwtId, exp }) {
  if (!jwtId || !exp) {
    throw new AppError('Unable to revoke token', 400);
  }
  tokenService.revokeToken(jwtId, exp);
}

module.exports = {
  signup,
  login,
  logout,
};
