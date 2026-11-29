// Языки сайта и перевод контента.
//
// Исходный контент — на русском (shared/data/*.json). Переводы лежат рядом, в
// shared/data/i18n/<язык>/<коллекция>.json, в виде плоской карты «путь → текст»:
//   { "steps.0.title": "Бағдарламаны таңдау", "steps.0.checklist.1": "…" }
// Путь — ключи и индексы массивов через точку. Числа, ссылки, id и даты в переводы
// не входят и всегда берутся из исходного файла, поэтому разойтись не могут.
// Тест shared/tests/i18n.test.js проверяет, что у каждой русской строки есть перевод.

export const LANGUAGES = [
  { id: 'ru', label: 'Рус', name: 'Русский', locale: 'ru-RU' },
  { id: 'kk', label: 'Қаз', name: 'Қазақша', locale: 'kk-KZ' },
];
export const DEFAULT_LANG = 'ru';
export const isLang = (lang) => LANGUAGES.some((l) => l.id === lang);
export const localeOf = (lang) => LANGUAGES.find((l) => l.id === lang)?.locale ?? 'ru-RU';

const CYRILLIC = /[А-Яа-яЁё]/;

/** Все строки с кириллицей: { путь: текст }. По ним строится и проверяется перевод. */
export function collectTexts(node, prefix = '', acc = {}) {
  if (typeof node === 'string') {
    if (CYRILLIC.test(node)) acc[prefix] = node;
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => collectTexts(item, prefix ? `${prefix}.${i}` : String(i), acc));
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) collectTexts(value, prefix ? `${prefix}.${key}` : key, acc);
  }
  return acc;
}

/** Копия data, в которой строки заменены переводами из карты. Непереведённое остаётся как есть. */
export function applyTranslations(data, map) {
  if (!map) return data;
  const walk = (node, prefix) => {
    if (typeof node === 'string') return Object.prototype.hasOwnProperty.call(map, prefix) ? map[prefix] : node;
    if (Array.isArray(node)) return node.map((item, i) => walk(item, prefix ? `${prefix}.${i}` : String(i)));
    if (node && typeof node === 'object') {
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, prefix ? `${prefix}.${k}` : k)]));
    }
    return node;
  };
  return walk(data, '');
}

/** Выбор подписи по языку: pick({ ru: '…', kk: '…' }, 'kk'). */
export function pick(variants, lang) {
  return variants?.[lang] ?? variants?.[DEFAULT_LANG];
}
