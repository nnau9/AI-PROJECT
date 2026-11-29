import { Link } from 'react-router-dom';
import {
  formatPrice,
  buildFeatureMatrix,
  getOwnFeatures,
  getIncludedPlanNames,
} from '@shared/index.js';
import { useLang } from '../i18n.jsx';
import { useContent } from '../hooks/useResource.js';
import { PageHeader, Notice, LoadingState, ErrorState } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';

const loaders = { plans: (r) => r.getPlans() };

function scrollToFootnote(e) {
  e.preventDefault();
  document.getElementById('footnote-offer')?.scrollIntoView({ block: 'center' });
}

function FeatureText({ feature, footnotes }) {
  const { t } = useLang();
  return (
    <>
      {feature.title}
      {feature.footnote ? (
        <sup><a href="#footnote-offer" aria-label={t('Условия подбора офферов', 'Офферлерді іріктеу шарттары')} onClick={scrollToFootnote}>*</a></sup>
      ) : null}
      {feature.footnote && footnotes[feature.footnote] ? (
        <span className="feature-note">{footnotes[feature.footnote]}</span>
      ) : null}
    </>
  );
}

export default function PlansPage() {
  const { status, data, error, retry } = useContent(loaders);
  const { t, date } = useLang();
  if (status === 'loading') return <div className="container section"><LoadingState /></div>;
  if (status === 'error') return <div className="container section"><ErrorState error={error} onRetry={retry} /></div>;

  const { plans } = data;
  const featureById = Object.fromEntries(plans.features.map((f) => [f.id, f]));
  const matrix = buildFeatureMatrix(plans);

  return (
    <div className="container section">
      <PageHeader
        eyebrow={t('Тарифы NNATO · годовая подписка', 'NNATO тарифтері · жылдық жазылым')}
        title={t('Выберите свой уровень поддержки.', 'Қолдау деңгейіңізді таңдаңыз.')}
        lead={t('Три тарифа на год: от самостоятельного пути по гайду до личного сопровождения.', 'Бір жылға үш тариф: нұсқаулықпен өз бетінше жолдан жеке сүйемелдеуге дейін.')}
        center
      />

      <div className="plan-grid">
        {plans.plans.map((plan) => {
          const own = getOwnFeatures(plan, plans);
          const included = getIncludedPlanNames(plan, plans).reverse();
          return (
            <Reveal as="article" key={plan.id} className={`plan ${plan.highlight ? 'plan--highlight' : ''}`} aria-labelledby={`plan-${plan.id}`}>
              {plan.highlight ? <span className="plan__ribbon">{t('Популярный выбор', 'Танымал таңдау')}</span> : null}
              <h2 id={`plan-${plan.id}`} className="plan__name">{plan.name}</h2>
              <p className="plan__tagline">{plan.tagline}</p>
              <p className="plan__price" aria-label={`${formatPrice(plan.price, plan.currency)} / ${plans.meta.period}`}>
                <span className="plan__amount">{formatPrice(plan.price, plan.currency)}</span>
                <span className="plan__period"> / {plans.meta.period}</span>
              </p>
              <Link to={`/apply?plan=${plan.id}`} className={`btn ${plan.highlight ? 'btn--primary' : 'btn--secondary'} plan__cta`}>
                {t('Оставить заявку', 'Өтінім қалдыру')}
              </Link>
              {included.length ? (
                <p className="plan__includes">
                  {t(`Всё, что входит в ${included.join(' и ')}, плюс:`, `${included.join(' және ')} құрамындағының бәрі, сонымен қатар:`)}
                </p>
              ) : <p className="plan__includes">{t('Входит:', 'Кіреді:')}</p>}
              <ul className="plan__features">
                {own.map((id) => (
                  <li key={id}>
                    <Icon name="check" size={18} />
                    <span><FeatureText feature={featureById[id]} footnotes={plans.footnotes} /></span>
                  </li>
                ))}
              </ul>
            </Reveal>
          );
        })}
      </div>

      <Notice tone="info" title={t('Что важно знать о подписке', 'Жазылым туралы не білу маңызды')}>
        <p>{plans.meta.periodExplanation}</p>
        <p>
          {plans.meta.notIncluded} {t('Ориентиры по расходам на программу — в разделе', 'Бағдарлама шығындарының бағдарлары —')}{' '}
          <Link to="/important">{t('«Важные моменты»', '«Маңызды сәттер»')}</Link>{t('.', ' бөлімінде.')}
        </p>
        <p>{plans.meta.paymentNote}</p>
      </Notice>

      <section className="section-tight" aria-labelledby="matrix">
        <h2 id="matrix" className="display center">{t('Сравнение тарифов.', 'Тарифтерді салыстыру.')}</h2>
        <div className="table-scroll" role="region" aria-labelledby="matrix" tabIndex={0}>
          <table className="table table--matrix">
            <thead>
              <tr>
                <th scope="col">{t('Что входит', 'Не кіреді')}</th>
                {plans.plans.map((p) => <th key={p.id} scope="col">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="row-price">
                <th scope="row">{t('Стоимость за год', 'Жылдық құны')}</th>
                {plans.plans.map((p) => <td key={p.id}><strong>{formatPrice(p.price, p.currency)}</strong></td>)}
              </tr>
              {matrix.map(({ feature, availability }) => (
                <tr key={feature.id}>
                  <th scope="row">{feature.title}{feature.footnote ? '*' : ''}</th>
                  {plans.plans.map((p) => (
                    <td key={p.id}>
                      {availability[p.id] ? (
                        <span className="yes"><Icon name="check" size={18} title={t('Входит', 'Кіреді')} /></span>
                      ) : (
                        <span className="no" aria-label={t('Не входит', 'Кірмейді')}>—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="scroll-hint" aria-hidden="true">{t('← Прокрутите таблицу →', '← Кестені жылжытыңыз →')}</p>
        <p id="footnote-offer" className="footnote">* {plans.footnotes['offer-floor']}</p>
        <p className="footnote">
          {t('Цены', 'Бағалар')}: {plans.meta.priceSource}, {t('в тенге (₸), за 12 месяцев. Актуальны на', 'теңгемен (₸), 12 айға. Өзекті күні:')} {date(plans.meta.priceSetAt)}
        </p>
      </section>
    </div>
  );
}
