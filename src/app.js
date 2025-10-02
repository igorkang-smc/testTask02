const express = require('express');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const passport = require('./config/passport');
const config = require('./config/env');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(requestLogger);
app.use(passport.initialize());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', env: config.env });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (req, res) => {
  res.json(swaggerSpec);
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
