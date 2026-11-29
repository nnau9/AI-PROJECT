// Источник контента из локальных JSON-модулей (версия 1).
// Чтобы перейти на API, используйте apiSource.js с тем же набором методов.
import program from '../../data/program.json';
import steps from '../../data/steps.json';
import agencies from '../../data/agencies.json';
import sponsors from '../../data/sponsors.json';
import plans from '../../data/plans.json';
import importantNotes from '../../data/important-notes.json';
import sources from '../../data/sources.json';
import { applyTranslations } from '../services/i18n.js';

// Переводы: плоские карты «путь → текст» (см. services/i18n.js).
import kkProgram from '../../data/i18n/kk/program.json';
import kkSteps from '../../data/i18n/kk/steps.json';
import kkAgencies from '../../data/i18n/kk/agencies.json';
import kkSponsors from '../../data/i18n/kk/sponsors.json';
import kkPlans from '../../data/i18n/kk/plans.json';
import kkImportantNotes from '../../data/i18n/kk/important-notes.json';
import kkSources from '../../data/i18n/kk/sources.json';

const collections = { program, steps, agencies, sponsors, plans, importantNotes, sources };

const translations = {
  kk: {
    program: kkProgram,
    steps: kkSteps,
    agencies: kkAgencies,
    sponsors: kkSponsors,
    plans: kkPlans,
    importantNotes: kkImportantNotes,
    sources: kkSources,
  },
};

export const COLLECTION_NAMES = Object.keys(collections);

export function createJsonSource() {
  return {
    async get(name, lang = 'ru') {
      const data = collections[name];
      if (!data) throw new Error(`Неизвестная коллекция контента: ${name}`);
      const translated = applyTranslations(data, translations[lang]?.[name]);
      // Копия, чтобы UI не мог случайно изменить исходные данные.
      return JSON.parse(JSON.stringify(translated));
    },
  };
}
