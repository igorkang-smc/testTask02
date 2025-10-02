const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const config = require('../config/env');

const revokedTokens = new Map();

function cleanupRevokedTokens() {
  const now = Date.now();
  for (const [jti, expiresAt] of revokedTokens.entries()) {
    if (expiresAt <= now) {
      revokedTokens.delete(jti);
    }
  }
}

function generateToken(user) {
  cleanupRevokedTokens();
  const jwtId = crypto.randomUUID();
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
  };

  const token = jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    jwtid: jwtId,
  });

  return { token, jwtId };
}

function revokeToken(jwtId, expiresAtUnixSeconds) {
  const expiresAt = expiresAtUnixSeconds * 1000;
  revokedTokens.set(jwtId, expiresAt);
}

function isTokenRevoked(jwtId) {
  cleanupRevokedTokens();
  return revokedTokens.has(jwtId);
}

module.exports = {
  generateToken,
  revokeToken,
  isTokenRevoked,
};
