const config = require('../config');
const { logger } = require('../logging/logger');
const { normalizeBusinessData } = require('./businessDataNormalizer');
const { validateBusinessData } = require('./businessDataValidator');
const { loadLocalBusinessData } = require('./localBusinessProvider');
const { loadGoogleSheetsBusinessData } = require('./googleSheetsBusinessProvider');

async function loadBusinessData() {
  const businessSlug = config.business.slug;
  let rawData;

  try {
    if (config.business.dataSource === 'google_sheets') {
      rawData = await loadGoogleSheetsBusinessData(businessSlug);
    } else {
      rawData = await loadLocalBusinessData(businessSlug);
    }
  } catch (error) {
    if (config.business.dataSource === 'google_sheets') {
      logger.warn('Google Sheets failed, trying local fallback data', {
        businessSlug,
        error: error.message
      });
      rawData = await loadLocalBusinessData(businessSlug);
      rawData.source = 'local_fallback';
    } else {
      throw error;
    }
  }

  const normalized = normalizeBusinessData(rawData);
  const validated = validateBusinessData(normalized);

  logger.info('Business data loaded', {
    businessSlug,
    source: validated.source,
    menuItems: validated.menuItems.length,
    faqs: validated.faqs.length,
    promos: validated.promos.length
  });

  return validated;
}

module.exports = {
  loadBusinessData
};
