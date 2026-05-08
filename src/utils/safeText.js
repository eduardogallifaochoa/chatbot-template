function safeTrim(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function truncateText(value, maxLength = 160) {
  const text = safeTrim(value);
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3)}...`;
}

function stripAccents(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizeForSearch(value) {
  return stripAccents(value).toLowerCase();
}

function parseList(value) {
  if (Array.isArray(value)) {
    return value.map(safeTrim).filter(Boolean);
  }
  return String(value || '')
    .split(',')
    .map(safeTrim)
    .filter(Boolean);
}

function parseYesNo(value, defaultValue = false) {
  if (typeof value === 'boolean') {
    return value;
  }
  const normalized = normalizeForSearch(value);
  if (['yes', 'si', 'sí', 'true', '1', 'available', 'activo', 'active'].includes(normalized)) {
    return true;
  }
  if (['no', 'false', '0', 'unavailable', 'inactivo', 'inactive'].includes(normalized)) {
    return false;
  }
  return defaultValue;
}

module.exports = {
  safeTrim,
  truncateText,
  stripAccents,
  normalizeForSearch,
  parseList,
  parseYesNo
};
