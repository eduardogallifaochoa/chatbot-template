const fs = require('fs/promises');
const path = require('path');

async function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: npm run create:business -- my-business-slug');
    process.exit(1);
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    console.error('Business slug must use lowercase letters, numbers, and hyphens only.');
    process.exit(1);
  }

  const templateDir = path.join(process.cwd(), 'businesses', 'template');
  const targetDir = path.join(process.cwd(), 'businesses', slug);

  try {
    await fs.access(targetDir);
    console.error(`Business already exists: ${targetDir}`);
    process.exit(1);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  await fs.cp(templateDir, targetDir, { recursive: true });
  await renameTemplateFiles(targetDir);

  console.log(`Business created: businesses/${slug}`);
  console.log('Update the copied files, then set BUSINESS_SLUG in .env.');
}

async function renameTemplateFiles(targetDir) {
  const renames = [
    ['business_profile.template.json', 'business_profile.json'],
    ['menu.template.json', 'menu.json'],
    ['faqs.template.md', 'faqs.md'],
    ['business_rules.template.md', 'business_rules.md']
  ];

  await Promise.all(
    renames.map(([from, to]) => fs.rename(path.join(targetDir, from), path.join(targetDir, to)))
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
