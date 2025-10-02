const morgan = require('morgan');
const logger = require('../utils/logger');

const stream = {
  write: (message) => logger.http ? logger.http(message.trim()) : logger.info(message.trim()),
};

const skip = () => false;

module.exports = morgan('combined', { stream, skip });
