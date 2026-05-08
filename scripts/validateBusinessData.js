const config = require('../src/config');
const { loadLocalBusinessData } = require('../src/business/localBusinessProvider');
const { normalizeBusinessData } = require('../src/business/businessDataNormalizer');
const { validateBusinessData } = require('../src/business/businessDataValidator');

async function main() {
  const slug = config.business.slug;
  const rawData = await loadLocalBusinessData(slug);
  const normalized = normalizeBusinessData(rawData);
  const validated = validateBusinessData(normalized);

  console.log(`Validated business: ${slug}`);
  console.log(`Usable profile: ${validated.isUsable ? 'yes' : 'no'}`);
  console.log(`Menu items available: ${validated.menuItems.length}`);
  console.log(`Active FAQs: ${validated.faqs.length}`);
  console.log(`Active promos: ${validated.promos.length}`);

  if (!validated.isUsable) {
    console.error('Business profile must include at least a business name.');
    process.exit(1);
  }

  if (validated.validationWarnings.length > 0) {
    console.warn(`Warnings: ${validated.validationWarnings.length}`);
  }
}

main().catch((error) => {
  console.error(`Validation failed: ${error.message}`);
  process.exit(1);
});
