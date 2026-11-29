// Публичный API общего слоя. И web, и mobile импортируют только отсюда.
export { createContentRepository } from './repositories/contentRepository.js';
export { createLeadRepository } from './repositories/leadRepository.js';
export { createAssistantRepository, loadAssistantContent } from './repositories/assistantRepository.js';
export { ASSISTANT_GREETING, ASSISTANT_SUGGESTIONS } from './services/assistant.js';
export * from './services/sources.js';
export * from './services/agencies.js';
export * from './services/plans.js';
export * from './services/leads.js';
export * from './services/steps.js';
export * from './services/format.js';
export * from './services/i18n.js';
export { getStatusLabels } from './services/labels.js';
