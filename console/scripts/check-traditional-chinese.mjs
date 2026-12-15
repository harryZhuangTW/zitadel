import { readFile } from 'node:fs/promises';

const readCatalog = async (locale) =>
  JSON.parse(await readFile(new URL(`../src/assets/i18n/${locale}.json`, import.meta.url), 'utf8'));

const [english, traditionalChinese] = await Promise.all([readCatalog('en'), readCatalog('zh-Hant')]);
const failures = [];

function placeholders(value) {
  return [...value.matchAll(/\{\{\s*[^{}]+?\s*\}\}/g)].map(([match]) => match.replace(/\s+/g, '')).sort();
}

function check(source, translated, path = '') {
  for (const [key, value] of Object.entries(source)) {
    const messagePath = path ? `${path}.${key}` : key;
    if (!Object.hasOwn(translated, key)) {
      failures.push(`${messagePath}: missing translation`);
      continue;
    }
    const target = translated[key];
    if (typeof value === 'string') {
      if (typeof target !== 'string') {
        failures.push(`${messagePath}: expected a string`);
      } else if (JSON.stringify(placeholders(value)) !== JSON.stringify(placeholders(target))) {
        failures.push(`${messagePath}: interpolation variables differ`);
      }
    } else if (value && typeof value === 'object' && target && typeof target === 'object') {
      check(value, target, messagePath);
    } else {
      failures.push(`${messagePath}: incompatible translation structure`);
    }
  }
}

check(english, traditionalChinese);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Traditional Chinese console messages and interpolation variables match English.');
}
