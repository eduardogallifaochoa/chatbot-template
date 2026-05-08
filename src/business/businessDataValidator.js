const { logger } = require('../logging/logger');
const { safeTrim } = require('../utils/safeText');
const { isDateInRange, parseDateOnly } = require('../utils/dateUtils');

function validateBusinessData(data) {
  const warnings = [];

  const menuItems = validateMenuItems(data.menuItems || [], data.slug, warnings);
  const faqs = validateFaqs(data.faqs || [], data.slug, warnings);
  const promos = validatePromos(data.promos || [], data.slug, warnings);

  warnings.forEach((warning) => {
    logger.warn('Business data validation warning', warning);
  });

  return {
    ...data,
    menuItems,
    faqs,
    promos,
    validationWarnings: warnings,
    isUsable: Boolean(data.profile && data.profile.name)
  };
}

function validateMenuItems(items, businessSlug, warnings) {
  return items
    .map((item, index) => {
      if (!safeTrim(item.item)) {
        warnings.push({ businessSlug, rowType: 'menu', row: index + 1, reason: 'missing_item_name' });
        return null;
      }

      if (!item.available) {
        return null;
      }

      const normalizedPrice = normalizePrice(item.price);
      if (safeTrim(item.price) && normalizedPrice === null) {
        warnings.push({
          businessSlug,
          rowType: 'menu',
          row: index + 1,
          item: item.item,
          reason: 'invalid_price_ignored'
        });
      }

      return {
        ...item,
        price: normalizedPrice
      };
    })
    .filter(Boolean);
}

function validateFaqs(faqs, businessSlug, warnings) {
  return faqs
    .map((faq, index) => {
      if (!faq.active) {
        return null;
      }

      if (!safeTrim(faq.question) || !safeTrim(faq.answer)) {
        warnings.push({ businessSlug, rowType: 'faq', row: index + 1, reason: 'missing_question_or_answer' });
        return null;
      }

      return faq;
    })
    .filter(Boolean);
}

function validatePromos(promos, businessSlug, warnings) {
  return promos
    .map((promo, index) => {
      if (!promo.active) {
        return null;
      }

      if (!safeTrim(promo.name) || !safeTrim(promo.description)) {
        warnings.push({ businessSlug, rowType: 'promo', row: index + 1, reason: 'missing_name_or_description' });
        return null;
      }

      if ((promo.startDate && !parseDateOnly(promo.startDate)) || (promo.endDate && !parseDateOnly(promo.endDate))) {
        warnings.push({ businessSlug, rowType: 'promo', row: index + 1, reason: 'invalid_date' });
        return null;
      }

      if (!isDateInRange({ startDate: promo.startDate, endDate: promo.endDate })) {
        return null;
      }

      return promo;
    })
    .filter(Boolean);
}

function normalizePrice(price) {
  const text = safeTrim(price);
  if (!text) {
    return null;
  }

  const cleaned = text.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    return null;
  }

  const numeric = Number.parseFloat(cleaned);
  if (!Number.isFinite(numeric)) {
    return null;
  }
  return numeric;
}

module.exports = {
  validateBusinessData
};
