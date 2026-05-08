const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: process.env.DOTENV_CONFIG_PATH || path.join(process.cwd(), '.env'),
  quiet: true
});

function readEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    return fallback;
  }
  return value;
}

function readBoolean(name, fallback = false) {
  const value = readEnv(name);
  if (value === undefined) {
    return fallback;
  }
  return ['true', '1', 'yes', 'y'].includes(String(value).toLowerCase());
}

function readInteger(name, fallback) {
  const value = Number.parseInt(readEnv(name, fallback), 10);
  if (Number.isNaN(value)) {
    return fallback;
  }
  return value;
}

function isMissingSecret(value) {
  return !value || value === 'replace_me';
}

module.exports = {
  readEnv,
  readBoolean,
  readInteger,
  isMissingSecret
};
