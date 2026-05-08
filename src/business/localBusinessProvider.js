const fs = require('fs/promises');
const path = require('path');

async function readJson(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  return JSON.parse(content);
}

async function readText(filePath) {
  return fs.readFile(filePath, 'utf8');
}

async function loadLocalBusinessData(businessSlug) {
  const businessDir = path.join(process.cwd(), 'businesses', businessSlug);

  const [profile, menu, faqsMarkdown, rulesMarkdown] = await Promise.all([
    readJson(path.join(businessDir, 'setup', 'business_profile.json')),
    readJson(path.join(businessDir, 'knowledge', 'menu.json')),
    readText(path.join(businessDir, 'knowledge', 'faqs.md')),
    readText(path.join(businessDir, 'setup', 'bot_rules.md'))
  ]);

  return {
    source: 'local',
    slug: businessSlug,
    profile,
    menu,
    faqsMarkdown,
    rulesMarkdown
  };
}

module.exports = {
  loadLocalBusinessData
};
