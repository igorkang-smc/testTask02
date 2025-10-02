const { ValidationError } = require('sequelize');
const AppError = require('../utils/appError');
const logger = require('../utils/logger');

function mapValidationError(error) {
  if (!error.errors) return undefined;
  return error.errors.map((err) => ({ field: err.path, message: err.message }));
}

module.exports = function errorHandler(err, req, res, next) {
  const isAppError = err instanceof AppError;
  const status = isAppError ? err.statusCode : err.status || 500;
  const response = {
    message: err.message || 'Internal server error',
  };

  if (err.details) {
    response.details = err.details;
  }

  if (err.array) {
    response.details = err.array().map((error) => ({ field: error.path, message: error.msg }));
  }

  if (err instanceof ValidationError) {
    response.details = mapValidationError(err);
  }

  logger.error('Request failed: %s', err.message, {
    status,
    stack: err.stack,
    details: response.details,
    path: req.path,
    method: req.method,
  });

  res.status(status).json(response);
};
