const { Sequelize } = require('sequelize');
const config = require('./env');
const logger = require('../utils/logger');

const storage = process.env.SQLITE_STORAGE || ':memory:';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.isTest ? ':memory:' : storage,
  logging: config.isDevelopment ? (msg) => logger.debug(msg) : false,
});

async function initializeDatabase(syncOptions = {}) {
  try {
    await sequelize.authenticate();
    await sequelize.sync(syncOptions);
    logger.info('Database connection established and models synchronized');
  } catch (error) {
    logger.error('Unable to initialize database: %s', error.message, { error });
    throw error;
  }
}

module.exports = {
  sequelize,
  initializeDatabase,
};
