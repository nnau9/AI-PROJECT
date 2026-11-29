import { useId, useState } from 'react';
import { getListedSponsors, SOCIAL_LABELS, formatMoney } from '@shared/index.js';
import { useLang } from '../i18n.jsx';
import { AgencyStatusBadge, ClaimTag, ExternalLink, SourceList, ValueOrPending, Badge } from './ui.jsx';
import Icon from './Icon.jsx';

function Row({ label, children }) {
  return (
    <div className="kv">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function PriceItem({ p }) {
  const { t, date } = useLang();
  return (
    <li className="price-item">
      <div className="price-item__head">
        <strong className="price-item__amount">{formatMoney(p.amount, p.currency, p.prefix)}</strong>
        <span>{p.label}</span>
        {p.stale ? <Badge tone="warn">{t('Прошлый сезон', 'Өткен маусым')}</Badge> : null}
        {p.closed ? <Badge tone="neutral">{t('Набор закрыт', 'Қабылдау жабық')}</Badge> : null}
        {p.estimate ? <Badge tone="info">{t('Примерно', 'Шамамен')}</Badge> : null}
      </div>
      <dl className="price-item__meta">
        <div><dt>{t('Валюта', 'Валюта')}</dt><dd>{p.currency}</dd></div>
        {p.season ? <div><dt>{t('Сезон', 'Маусым')}</dt><dd>{p.season}</dd></div> : null}
        {p.included?.length ? <div><dt>{t('Включено', 'Кіреді')}</dt><dd>{p.included.join('; ')}</dd></div> : null}
        {p.notIncluded?.length ? <div><dt>{t('Не включено', 'Кірмейді')}</dt><dd>{p.notIncluded.join('; ')}</dd></div> : null}
        <div><dt>{t('Проверено', 'Тексерілді')}</dt><dd>{date(p.asOf)}</dd></div>
      </dl>
      {p.note ? <p className="kv__sub muted">{p.note}</p> : null}
      <p className="kv__sub muted">{t('Цена агентства на программу, не подписка NNATO. Не публичная оферта — сверяйте с договором.', 'Агенттіктің бағдарламаға бағасы, NNATO жазылымы емес. Жария оферта емес — шартпен салыстырыңыз.')}</p>
    </li>
  );
}

export default function AgencyCard({ agency, sponsorsData, sourceIndex }) {
  const { t, date } = useLang();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const listed = getListedSponsors(agency, sponsorsData);
  const { contacts, usSponsor } = agency;

  return (
    <article className="agency card" aria-labelledby={`${agency.id}-name`}>
      <header className="agency__head">
        <h3 id={`${agency.id}-name`}>{agency.name}</h3>
        <AgencyStatusBadge status={agency.verificationStatus} />
      </header>
      <p className="agency__desc">{agency.description} <ClaimTag /></p>

      <dl className="kv-list">
        {agency.cities.length ? <Row label={t('Города', 'Қалалар')}>{agency.cities.join(', ')}</Row> : null}
        <Row label={t('Спонсор J-1 (США)', 'J-1 демеушісі (АҚШ)')}>
          {usSponsor?.claimedNames?.length ? (
            <>
              {usSponsor.claimedNames.join(', ')} <ClaimTag />
              {listed.length > 0 ? (
                <span className="kv__sub">
                  <Icon name="check" size={14} /> {t('Есть в официальном списке BridgeUSA для SWT с Казахстаном:', 'Қазақстаннан SWT бойынша BridgeUSA ресми тізімінде бар:')}{' '}
                  {listed.map((s) => s.officialName).join('; ')}{' '}
                  {usSponsor.officialRecordUrl ? <ExternalLink href={usSponsor.officialRecordUrl}>{t('Запись BridgeUSA', 'BridgeUSA жазбасы')}</ExternalLink> : null}
                </span>
              ) : null}
            </>
          ) : (
            <span className="pending">{t('Спросите у агентства письменно', 'Агенттіктен жазбаша сұраңыз')}</span>
          )}
          {usSponsor?.relationNote ? <span className="kv__sub muted">{usSponsor.relationNote}</span> : null}
        </Row>
      </dl>

      <div className="contacts" aria-label={`${t('Контакты', 'Байланыстар')} ${agency.name}`}>
        {contacts.website ? (
          <ExternalLink href={contacts.website} className="chip"><Icon name="globe" size={16} /> {hostOf(contacts.website)}</ExternalLink>
        ) : null}
        {contacts.phones.map((p) => (
          <a key={p.href} href={p.href} className="chip"><Icon name="phone" size={16} /> {p.value}{p.label ? <span className="muted"> · {p.label}</span> : null}</a>
        ))}
        {contacts.emails.map((e) => (
          <a key={e} href={`mailto:${e}`} className="chip"><Icon name="mail" size={16} /> {e}</a>
        ))}
        {contacts.social.map((s) => (
          <ExternalLink key={s.url} href={s.url} className="chip"><Icon name="chat" size={16} /> {SOCIAL_LABELS[s.type] ?? s.type}</ExternalLink>
        ))}
      </div>
      <p className="fine">{t('Контакты сверены с сайтом агентства', 'Байланыстар агенттік сайтымен салыстырылды')}: {date(contacts.checkedAt ?? agency.lastVerifiedAt)}</p>

      <button type="button" className="btn btn--ghost btn--small agency__more" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((v) => !v)}>
        {open ? t('Скрыть подробности', 'Толығырақты жасыру') : t('Офисы, услуги, цены', 'Кеңселер, қызметтер, бағалар')}
        <Icon name="chevron" size={16} className={open ? 'rot' : ''} />
      </button>

      {open && (
        <div id={detailsId} className="agency__details">
          {agency.offices.length > 0 ? (
            <section>
              <h4>{t('Офисы', 'Кеңселер')}</h4>
              <ul className="plain">
                {agency.offices.map((o) => (
                  <li key={`${o.city}-${o.address}`}>
                    <strong>{o.city}:</strong> <ValueOrPending value={o.address} pending={t('адрес уточняйте по телефону', 'мекенжайды телефон арқылы нақтылаңыз')} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h4>{t('Заявленные услуги', 'Мәлімделген қызметтер')} <ClaimTag /></h4>
            <ul className="plain bullets">
              {agency.services.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </section>

          <section>
            <h4>{t('Цены на программу', 'Бағдарлама бағалары')}</h4>
            {agency.publishedPrices.length === 0 ? (
              <p className="pending">{t('Уточняйте у агентства', 'Агенттіктен нақтылаңыз')}</p>
            ) : (
              <ul className="plain">
                {agency.publishedPrices.map((p) => <PriceItem key={p.label} p={p} />)}
              </ul>
            )}
          </section>

          <section>
            <h4>{t('Заявления организации', 'Ұйымның мәлімдемелері')}</h4>
            <ul className="plain bullets">
              {agency.claims.map((c) => <li key={c.text}>{c.text}</li>)}
            </ul>
          </section>

          {agency.openQuestions?.length ? (
            <section>
              <h4>{t('Что уточнить у агентства', 'Агенттіктен нені нақтылау керек')}</h4>
              <ul className="plain bullets">
                {agency.openQuestions.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      <footer className="agency__foot">
        <span className="muted">{t('Проверено', 'Тексерілді')}: {date(agency.lastVerifiedAt)}</span>
        <SourceList ids={agency.sources} index={sourceIndex} />
      </footer>
    </article>
  );
}
