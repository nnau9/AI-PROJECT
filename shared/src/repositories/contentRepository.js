import { createJsonSource } from './jsonSource.js';
import { createApiSource } from './apiSource.js';
import { indexById } from '../services/sources.js';

/**
 * Единая точка доступа к контенту. Страницы зависят только от этих методов,
 * поэтому замена JSON на API не требует переписывать UI.
 *
 * @param {{ apiBaseUrl?: string|null }} [config]
 */
export function createContentRepository(config = {}) {
  const source = config.apiBaseUrl
    ? createApiSource({ baseUrl: config.apiBaseUrl })
    : createJsonSource();

  const cache = new Map();
  const load = (name, lang) => {
    const key = `${lang}:${name}`;
    if (!cache.has(key)) {
      const promise = source.get(name, lang).catch((error) => {
        cache.delete(key);
        throw error;
      });
      cache.set(key, promise);
    }
    return cache.get(key);
  };

  const forLang = (lang = 'ru') => ({
    mode: config.apiBaseUrl ? 'api' : 'json',
    lang,
    getProgram: () => load('program', lang),
    getSteps: () => load('steps', lang),
    getAgencies: () => load('agencies', lang),
    getSponsors: () => load('sponsors', lang),
    getPlans: () => load('plans', lang),
    getImportantNotes: () => load('importantNotes', lang),
    getSources: () => load('sources', lang),
    async getSourceIndex() {
      const data = await load('sources', lang);
      return indexById(data.sources);
    },
    /** Тот же репозиторий с контентом на другом языке ('ru' | 'kk'). */
    forLang,
  });

  return forLang('ru');
}
