process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';

jest.setTimeout(15000);

const { sequelize } = require('../src/models');

afterAll(async () => {
  await sequelize.close();
});
