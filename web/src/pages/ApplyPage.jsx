import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { validateLead, PLAN_IDS, formatPlanPrice } from '@shared/index.js';
import { useContent } from '../hooks/useResource.js';
import { leadRepository } from '../services.js';
import { PageHeader, Notice, LoadingState, ErrorState } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { useLang } from '../i18n.jsx';

const loaders = { plans: (r) => r.getPlans() };

const FIELD_ORDER = ['planId', 'name', 'contact', 'city', 'message', 'consent'];

export default function ApplyPage() {
  const { status, data, error, retry } = useContent(loaders);
  const { t, lang } = useLang();
  const [params] = useSearchParams();
  const initialPlan = PLAN_IDS.includes(params.get('plan')) ? params.get('plan') : '';
  const [form, setForm] = useState({ planId: initialPlan, name: '', contact: '', city: '', message: '', consent: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitState, setSubmitState] = useState({ status: 'idle', error: null, stub: false });
  const formRef = useRef(null);

  if (status === 'loading') return <div className="container section"><LoadingState /></div>;
  if (status === 'error') return <div className="container section"><ErrorState error={error} onRetry={retry} /></div>;

  const { plans } = data;

  const update = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) setErrors(validateLead(next, lang));
  };
  const blur = (field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateLead(form, lang));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateLead(form, lang);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
    const firstInvalid = FIELD_ORDER.find((f) => nextErrors[f]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setSubmitState({ status: 'sending', error: null, stub: false });
    try {
      const result = await leadRepository.submit(form);
      setSubmitState({ status: 'success', error: null, stub: result.stub });
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err.fieldErrors) setErrors(err.fieldErrors);
      setSubmitState({ status: 'error', error: err, stub: false });
    }
  };

  if (submitState.status === 'success') {
    const plan = plans.plans.find((p) => p.id === form.planId);
    return (
      <div className="container section narrow">
        <div className="success card" role="status" aria-live="polite">
          <span className="success__icon"><Icon name="check" size={32} /></span>
          <h1>{t('Заявка заполнена', 'Өтінім толтырылды')}</h1>
          <p>{t('Тариф', 'Тариф')}: <strong>{plan?.name}</strong> · {plan ? formatPlanPrice(plan, plans.meta.period) : null}</p>
          {submitState.stub ? (
            <Notice tone="warn" title={t('Онлайн-отправка пока не подключена', 'Онлайн жіберу әзірге қосылмаған')}>
              {t(
                'Эта заявка не сохранена. Чтобы мы точно получили ваш вопрос, свяжитесь с нами по контактам внизу страницы.',
                'Бұл өтінім сақталмады. Сұрағыңыз бізге міндетті түрде жетуі үшін беттің төменгі жағындағы байланыстар арқылы хабарласыңыз.',
              )}
            </Notice>
          ) : (
            <p>{t('Мы свяжемся с вами по указанному контакту.', 'Біз көрсетілген байланыс арқылы сізбен хабарласамыз.')}</p>
          )}
          <div className="row-actions">
            <Link to="/steps" className="btn btn--secondary">{t('Пока изучить шаги', 'Әзірге қадамдарды зерттеу')}</Link>
            <button type="button" className="btn btn--ghost" onClick={() => { setSubmitState({ status: 'idle', error: null, stub: false }); setForm({ ...form, message: '', consent: false }); }}>
              {t('Заполнить ещё раз', 'Қайта толтыру')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const fieldError = (f) => (touched[f] && errors[f] ? errors[f] : null);
  const describedBy = (f, hint) => [hint ? `${f}-hint` : null, fieldError(f) ? `${f}-error` : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="container section narrow">
      <PageHeader
        eyebrow={t('Заявка', 'Өтінім')}
        title={t('Оставить заявку', 'Өтінім қалдыру')}
        lead={t('Только данные для первичной связи. Мы не просим паспорт, документы или оплату.', 'Тек алғашқы байланысқа арналған деректер. Біз паспорт, құжаттар немесе төлем сұрамаймыз.')}
      />

      <form ref={formRef} className="form card" noValidate onSubmit={onSubmit}>
        <fieldset className="field-group">
          <legend>{t('Тариф', 'Тариф')} <span aria-hidden="true">*</span></legend>
          <div className="segmented" role="radiogroup">
            {plans.plans.map((p) => (
              <label key={p.id} className={`segmented__opt ${form.planId === p.id ? 'is-active' : ''}`}>
                <input type="radio" name="planId" value={p.id} checked={form.planId === p.id} onChange={() => { update('planId', p.id); setTouched((t) => ({ ...t, planId: true })); }} aria-describedby={describedBy('planId')} />
                <span className="segmented__name">{p.name}</span>
                <span className="segmented__price">{formatPlanPrice(p, plans.meta.period)}</span>
              </label>
            ))}
          </div>
          {fieldError('planId') ? <p className="field-error" id="planId-error">{errors.planId}</p> : null}
        </fieldset>

        <label className="field">
          <span>{t('Имя', 'Аты')} <span aria-hidden="true">*</span></span>
          <input name="name" autoComplete="given-name" value={form.name} onChange={(e) => update('name', e.target.value)} onBlur={() => blur('name')} aria-invalid={Boolean(fieldError('name'))} aria-describedby={describedBy('name')} required maxLength={80} />
          {fieldError('name') ? <span className="field-error" id="name-error">{errors.name}</span> : null}
        </label>

        <label className="field">
          <span>{t('Телефон или email', 'Телефон немесе email')} <span aria-hidden="true">*</span></span>
          <input name="contact" autoComplete="tel" inputMode="text" value={form.contact} onChange={(e) => update('contact', e.target.value)} onBlur={() => blur('contact')} aria-invalid={Boolean(fieldError('contact'))} aria-describedby={describedBy('contact', true)} required />
          <span className="field-hint" id="contact-hint">{t('Например, +7 701 234 56 78 или name@mail.kz', 'Мысалы, +7 701 234 56 78 немесе name@mail.kz')}</span>
          {fieldError('contact') ? <span className="field-error" id="contact-error">{errors.contact}</span> : null}
        </label>

        <label className="field">
          <span>{t('Город', 'Қала')}</span>
          <input name="city" autoComplete="address-level2" value={form.city} onChange={(e) => update('city', e.target.value)} onBlur={() => blur('city')} aria-invalid={Boolean(fieldError('city'))} aria-describedby={describedBy('city')} maxLength={60} />
          {fieldError('city') ? <span className="field-error" id="city-error">{errors.city}</span> : null}
        </label>

        <label className="field">
          <span>{t('Комментарий', 'Түсініктеме')}</span>
          <textarea name="message" rows={4} value={form.message} onChange={(e) => update('message', e.target.value)} onBlur={() => blur('message')} aria-invalid={Boolean(fieldError('message'))} aria-describedby={describedBy('message', true)} maxLength={1000} />
          <span className="field-hint" id="message-hint">{t('Курс, вуз, удобное время для связи. Не указывайте паспортные данные.', 'Курс, ЖОО, байланысуға ыңғайлы уақыт. Паспорт деректерін көрсетпеңіз.')}</span>
          {fieldError('message') ? <span className="field-error" id="message-error">{errors.message}</span> : null}
        </label>

        <label className="checkbox">
          <input type="checkbox" name="consent" checked={form.consent} onChange={(e) => { update('consent', e.target.checked); setTouched((t) => ({ ...t, consent: true })); }} aria-invalid={Boolean(fieldError('consent'))} aria-describedby={describedBy('consent', true)} />
          <span>
            {t('Я согласен(на) на обработку персональных данных для обратной связи.', 'Кері байланыс үшін дербес деректерімді өңдеуге келісемін.')} <span aria-hidden="true">*</span>
            <span className="field-hint" id="consent-hint">
              {t(
                'Данные используются только чтобы связаться с вами по заявке и не передаются третьим лицам.',
                'Деректер тек өтінім бойынша сізбен байланысу үшін пайдаланылады және үшінші тұлғаларға берілмейді.',
              )}
            </span>
          </span>
        </label>
        {fieldError('consent') ? <p className="field-error" id="consent-error">{errors.consent}</p> : null}

        {submitState.status === 'error' ? (
          <p className="field-error" role="alert">{submitState.error?.message}</p>
        ) : null}

        <button type="submit" className="btn btn--primary btn--block" disabled={submitState.status === 'sending'}>
          {submitState.status === 'sending' ? t('Отправляем…', 'Жіберілуде…') : t('Оставить заявку', 'Өтінім қалдыру')}
        </button>
        <p className="fine">{t('Оплата на сайте не принимается. Условия подписки NNATO фиксируются в договоре-оферте.', 'Сайтта төлем қабылданбайды. NNATO жазылымының шарттары шарт-офертада бекітіледі.')}</p>
      </form>
    </div>
  );
}
