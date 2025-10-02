const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');
const { initializeDatabase } = require('./models');

async function start() {
  try {
    await initializeDatabase();
    const server = app.listen(config.port, () => {
      logger.info(`Server listening on port ${config.port}`);
    });

    return server;
  } catch (error) {
    logger.error('Failed to start server: %s', error.message, { error });
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = { start };
