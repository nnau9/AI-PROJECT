export const PLAN_IDS = ['lite', 'classic', 'all-in'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Телефон: 10–15 цифр после удаления пробелов, скобок, дефисов и «+». */
export function isValidPhone(value) {
  const digits = String(value).replace(/[\s()+-]/g, '');
  return /^\d{10,15}$/.test(digits);
}

export function isValidEmail(value) {
  return EMAIL_RE.test(String(value).trim());
}

/**
 * Клиентская валидация заявки. Возвращает объект { поле: сообщение }.
 * @param {Partial<import('../types.js').LeadInput>} input
 */
const MESSAGES = {
  ru: {
    nameShort: 'Укажите имя — минимум 2 символа.',
    nameLong: 'Имя слишком длинное.',
    contactEmpty: 'Укажите телефон или email для связи.',
    contactInvalid: 'Похоже, это не телефон и не email. Пример: +7 700 000 00 00',
    cityLong: 'Слишком длинное название города.',
    plan: 'Выберите тариф.',
    messageLong: 'Сообщение длиннее 1000 символов.',
    consent: 'Нужно согласие на обработку данных.',
  },
  kk: {
    nameShort: 'Атыңызды жазыңыз — кемінде 2 таңба.',
    nameLong: 'Аты тым ұзын.',
    contactEmpty: 'Байланыс үшін телефон немесе email жазыңыз.',
    contactInvalid: 'Бұл телефон да, email да емес сияқты. Мысалы: +7 700 000 00 00',
    cityLong: 'Қала атауы тым ұзын.',
    plan: 'Тарифті таңдаңыз.',
    messageLong: 'Хабарлама 1000 таңбадан ұзын.',
    consent: 'Деректерді өңдеуге келісім қажет.',
  },
};

export function validateLead(input = {}, lang = 'ru') {
  const errors = {};
  const m = MESSAGES[lang] ?? MESSAGES.ru;
  const name = (input.name ?? '').trim();
  const contact = (input.contact ?? '').trim();

  if (name.length < 2) errors.name = m.nameShort;
  else if (name.length > 80) errors.name = m.nameLong;

  if (!contact) errors.contact = m.contactEmpty;
  else if (!isValidPhone(contact) && !isValidEmail(contact)) {
    errors.contact = m.contactInvalid;
  }

  if ((input.city ?? '').trim().length > 60) errors.city = m.cityLong;

  if (!PLAN_IDS.includes(input.planId)) errors.planId = m.plan;

  if ((input.message ?? '').length > 1000) errors.message = m.messageLong;

  if (input.consent !== true) errors.consent = m.consent;

  return errors;
}

export function normalizeLead(input) {
  return {
    name: input.name.trim(),
    contact: input.contact.trim(),
    city: (input.city ?? '').trim(),
    planId: input.planId,
    message: (input.message ?? '').trim(),
    consent: true,
  };
}
