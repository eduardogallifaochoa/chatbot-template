const app = require('./app');
const config = require('./config');
const { logger } = require('./logging/logger');

config.validateRuntimeConfig();

app.listen(config.port, () => {
  logger.info('Server started', {
    port: config.port,
    nodeEnv: config.nodeEnv,
    businessSlug: config.business.slug,
    businessDataSource: config.business.dataSource
  });
});
