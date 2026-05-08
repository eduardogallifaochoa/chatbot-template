const config = require('../config');
const { logger } = require('../logging/logger');
const { getSheetValues } = require('../google/googleSheetsClient');
const { safeTrim } = require('../utils/safeText');

let cachedData = null;
let cachedAt = 0;

const SHEET_RANGES = {
  businessInfo: 'Business_Info!A:B',
  menu: 'Menu!A:F',
  faqs: 'FAQs!A:C',
  promos: 'Promos!A:E',
  rules: 'Rules!A:B'
};

async function loadGoogleSheetsBusinessData(businessSlug) {
  const now = Date.now();
  const cacheMs = config.google.cacheSeconds * 1000;

  if (cachedData && now - cachedAt < cacheMs) {
    logger.info('Google Sheets business data cache hit', {
      businessSlug,
      cacheAgeSeconds: Math.round((now - cachedAt) / 1000)
    });
    return cachedData;
  }

  logger.info('Google Sheets business data cache miss, refreshing', {
    businessSlug
  });

  const [businessInfoRows, menuRows, faqRows, promoRows, ruleRows] = await Promise.all([
    getSheetValues(SHEET_RANGES.businessInfo),
    getSheetValues(SHEET_RANGES.menu),
    getSheetValues(SHEET_RANGES.faqs),
    getSheetValues(SHEET_RANGES.promos),
    getSheetValues(SHEET_RANGES.rules)
  ]);

  cachedData = {
    source: 'google_sheets',
    slug: businessSlug,
    profile: parseBusinessInfo(businessInfoRows),
    menu: {
      items: rowsToObjects(menuRows)
    },
    faqs: rowsToObjects(faqRows),
    promos: rowsToObjects(promoRows),
    rules: rowsToObjects(ruleRows)
  };
  cachedAt = now;

  logger.info('Google Sheets business data refreshed', {
    businessSlug,
    menuRows: cachedData.menu.items.length,
    faqRows: cachedData.faqs.length,
    promoRows: cachedData.promos.length,
    ruleRows: cachedData.rules.length
  });

  return cachedData;
}

function rowsToObjects(rows) {
  if (!rows || rows.length < 2) {
    return [];
  }

  const headers = rows[0].map(normalizeHeader);
  return rows.slice(1).map((row) => {
    const item = {};
    headers.forEach((header, index) => {
      item[header] = safeTrim(row[index]);
    });
    return item;
  });
}

function parseBusinessInfo(rows) {
  const info = {};
  rows.slice(1).forEach((row) => {
    const field = normalizeHeader(row[0]);
    const value = safeTrim(row[1]);
    if (field) {
      info[field] = value;
    }
  });
  return info;
}

function normalizeHeader(value) {
  return safeTrim(value).replace(/\s+/g, '');
}

module.exports = {
  loadGoogleSheetsBusinessData
};
