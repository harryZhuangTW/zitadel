import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/app/utils/language.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { resolveLanguage } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('resolves traditional Chinese region and script tags', () => {
  for (const tag of ['zh-Hant', 'ZH-hant', 'zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant-TW']) {
    assert.equal(resolveLanguage(tag), 'zh-Hant', tag);
  }
});

test('preserves simplified Chinese and other supported languages', () => {
  for (const tag of ['zh', 'zh-CN', 'zh-Hans-TW']) assert.equal(resolveLanguage(tag), 'zh', tag);
  assert.equal(resolveLanguage('de-CH'), 'de');
  assert.equal(resolveLanguage('unknown'), 'en');
  assert.equal(resolveLanguage(undefined, 'fr'), 'fr');
});
