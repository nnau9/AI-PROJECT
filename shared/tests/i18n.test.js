// Запуск: npm test (из папки shared)
// Проверяет, что у каждой русской строки контента есть казахский перевод и в переводах нет лишних путей.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { collectTexts, applyTranslations } from '../src/services/i18n.js';
import { validateLead } from '../src/services/leads.js';
import { getStatusLabels } from '../src/services/labels.js';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const load = (path) => JSON.parse(readFileSync(join(dataDir, path), 'utf8'));
const FILES = ['program', 'steps', 'agencies', 'sponsors', 'plans', 'important-notes', 'sources'];

for (const file of FILES) {
  test(`kk: перевод ${file}.json полный и без лишних ключей`, () => {
    const ru = collectTexts(load(`${file}.json`));
    const kk = load(`i18n/kk/${file}.json`);
    const missing = Object.keys(ru).filter((p) => !(p in kk));
    const extra = Object.keys(kk).filter((p) => !(p in ru));
    assert.deepEqual(missing, [], `нет перевода: ${missing.join(', ')}`);
    assert.deepEqual(extra, [], `лишние пути: ${extra.join(', ')}`);
    for (const [p, text] of Object.entries(kk)) assert.ok(typeof text === 'string' && text.trim(), `пустой перевод: ${p}`);
  });
}

test('applyTranslations меняет только строки и не трогает числа и ссылки', () => {
  const plans = load('plans.json');
  const kk = applyTranslations(plans, load('i18n/kk/plans.json'));
  assert.equal(kk.meta.period, 'жыл');
  assert.deepEqual(kk.plans.map((p) => p.price), plans.plans.map((p) => p.price));
  assert.deepEqual(kk.plans.map((p) => p.id), plans.plans.map((p) => p.id));
  assert.equal(plans.meta.period, 'год', 'исходные данные не изменились');
});

test('контакты: у адвоката отдельный номер телефона', () => {
  const lawyer = load('program.json').contacts.items.find((c) => c.id === 'lawyer');
  assert.ok(lawyer, 'нет контакта адвоката');
  assert.match(lawyer.href, /^tel:\+\d{10,15}$/);
});

test('валидация заявки и подписи статусов на казахском', () => {
  assert.match(validateLead({}, 'kk').name, /Атыңызды/);
  assert.match(validateLead({}).name, /Укажите имя/);
  const ru = getStatusLabels('ru');
  const kk = getStatusLabels('kk');
  for (const group of Object.keys(ru)) assert.deepEqual(Object.keys(kk[group]).sort(), Object.keys(ru[group]).sort(), group);
});
