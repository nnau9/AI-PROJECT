// Подписи статусов на разных языках. Русские значения — исходные, из сервисов.
import { AGENCY_STATUS_LABELS } from './agencies.js';
import { SOURCE_STATUS_LABELS, SOURCE_KIND_LABELS, FACT_STATUS_LABELS } from './sources.js';

const KK = {
  agencyStatus: {
    verified: 'Тәуелсіз дереккөздермен расталған',
    sponsor_listed: 'Аталған демеуші BridgeUSA тізімінде бар',
    claims_only: 'Тек агенттіктің мәлімдемелері',
    needs_check: 'Тексеру қажет',
  },
  sourceStatus: {
    ok: 'Тексерілді',
    partial: 'Ішінара тексерілді',
    blocked: 'Тексеру кезінде ашылмады',
    not_reviewed: 'Мазмұны талданбады',
  },
  sourceKind: {
    official: 'Ресми дереккөз',
    agency: 'Ұйымның сайты',
    registry: 'Мемлекеттік тізілім',
    design: 'Дизайн бағдары',
  },
  factStatus: {
    confirmed: 'Расталған',
    partial: 'Ішінара расталған',
    needs_check: 'Тексеру қажет',
    agency_claim: 'Ұйымның мәлімдемесі',
  },
};

const RU = {
  agencyStatus: AGENCY_STATUS_LABELS,
  sourceStatus: SOURCE_STATUS_LABELS,
  sourceKind: SOURCE_KIND_LABELS,
  factStatus: FACT_STATUS_LABELS,
};

/** { agencyStatus, sourceStatus, sourceKind, factStatus } для языка. */
export function getStatusLabels(lang = 'ru') {
  return lang === 'kk' ? KK : RU;
}
