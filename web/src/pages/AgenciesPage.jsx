import { useMemo, useState } from 'react';
import {
  filterAgencies,
  getAgencyCities,
  getComparisonRow,
} from '@shared/index.js';
import { useLang } from '../i18n.jsx';
import { useContent } from '../hooks/useResource.js';
import {
  PageHeader,
  Notice,
  LoadingState,
  ErrorState,
  EmptyState,
  ExternalLink,
  AgencyStatusBadge,
  SourceList,
} from '../components/ui.jsx';
import AgencyCard from '../components/AgencyCard.jsx';
import Icon from '../components/Icon.jsx';

const loaders = {
  agencies: (r) => r.getAgencies(),
  sponsors: (r) => r.getSponsors(),
  notes: (r) => r.getImportantNotes(),
  sourceIndex: (r) => r.getSourceIndex(),
};

const initialFilters = { query: '', city: 'all', status: 'all', listedSponsorOnly: false };

const Yes = () => <span className="yes"><Icon name="check" size={16} /> {useLang().t('Да', 'Иә')}</span>;
const No = () => <span className="no">{useLang().t('Нет', 'Жоқ')}</span>;

export default function AgenciesPage() {
  const { status, data, error, retry } = useContent(loaders);
  const { t, labels, date } = useLang();
  const [filters, setFilters] = useState(initialFilters);

  const results = useMemo(
    () => (data ? filterAgencies(data.agencies.agencies, filters, data.sponsors) : []),
    [data, filters],
  );

  if (status === 'loading') return <div className="container section"><LoadingState /></div>;
  if (status === 'error') return <div className="container section"><ErrorState error={error} onRetry={retry} /></div>;

  const { agencies, sponsors, notes, sourceIndex } = data;
  const cities = getAgencyCities(agencies.agencies);
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(initialFilters);

  return (
    <div className="container section">
      <PageHeader
        photo="conversation"
        eyebrow={t('Агентства', 'Агенттіктер')}
        title={t('Агентства. Без рейтингов.', 'Агенттіктер. Рейтингсіз.')}
        lead={t('Это не рейтинг. Мы показываем только то, что удалось найти в источниках, и отмечаем, что подтверждено, а что — заявление самого агентства.', 'Бұл рейтинг емес. Біз дереккөздерден табылған мәліметтерді ғана көрсетеміз және нені расталғанын, нені агенттіктің өзі мәлімдегенін белгілейміз.')}
      />

      <div className="explain-grid">
        <div className="card">
          <h2 className="h4">{t('Американский спонсор J-1', 'J-1 американдық демеушісі')}</h2>
          <p>{t('Организация, назначенная Госдепартаментом США. Выдаёт DS-2019 и отвечает за участника в США. Проверяется по списку BridgeUSA.', 'АҚШ Мемлекеттік департаменті тағайындаған ұйым. DS-2019 береді және АҚШ-та қатысушыға жауап береді. BridgeUSA тізімі бойынша тексеріледі.')}</p>
        </div>
        <div className="card">
          <h2 className="h4">{t('Местное агентство', 'Жергілікті агенттік')}</h2>
          <p>{t('Компания в Казахстане, которая принимает заявки и работает со спонсором. Присутствие спонсора в списке не подтверждает качество агентства.', 'Өтінімдерді қабылдайтын және демеушімен жұмыс істейтін Қазақстандағы компания. Демеушінің тізімде болуы агенттіктің сапасын растамайды.')}</p>
        </div>
        <div className="card">
          <h2 className="h4">{t('Как читать статусы', 'Мәртебелерді қалай оқу керек')}</h2>
          <p>{t('«Названный спонсор есть в списке BridgeUSA» — проверено по официальному списку. «Заявление организации» — со слов агентства, без независимого подтверждения.', '«Аталған демеуші BridgeUSA тізімінде бар» — ресми тізім бойынша тексерілді. «Ұйымның мәлімдемесі» — агенттіктің сөзі бойынша, тәуелсіз растаусыз.')}</p>
        </div>
      </div>

      <Notice tone="warn" title={t('Как мы проверяли', 'Біз қалай тексердік')}>
        {agencies.meta.method} {t('Последняя проверка', 'Соңғы тексеру')}: {date(agencies.meta.verifiedAt)}
      </Notice>

      <form className="filters" role="search" aria-label={t('Фильтры агентств', 'Агенттік сүзгілері')} onSubmit={(e) => e.preventDefault()}>
        <label className="field field--search">
          <span className="visually-hidden">{t('Поиск', 'Іздеу')}</span>
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder={t('Название, город или спонсор', 'Атауы, қаласы немесе демеуші')}
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
          />
        </label>
        <label className="field">
          <span>{t('Город', 'Қала')}</span>
          <select value={filters.city} onChange={(e) => set({ city: e.target.value })}>
            <option value="all">{t('Все города', 'Барлық қалалар')}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="field">
          <span>{t('Статус проверки', 'Тексеру мәртебесі')}</span>
          <select value={filters.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="all">{t('Любой', 'Кез келген')}</option>
            {Object.entries(labels.agencyStatus).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={filters.listedSponsorOnly} onChange={(e) => set({ listedSponsorOnly: e.target.checked })} />
          <span>{t('Только со спонсором из официального списка', 'Тек ресми тізімдегі демеушісі барлар')}</span>
        </label>
        {isFiltered ? (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setFilters(initialFilters)}>{t('Сбросить', 'Тазарту')}</button>
        ) : null}
      </form>

      <p className="results-count" role="status" aria-live="polite">
        {t('Найдено', 'Табылды')}: {results.length} / {agencies.agencies.length}
      </p>

      {results.length === 0 ? (
        <EmptyState title={t('Ничего не найдено', 'Ештеңе табылмады')}>
          <p>{t('Попробуйте изменить фильтры.', 'Сүзгілерді өзгертіп көріңіз.')}</p>
          <button type="button" className="btn btn--secondary" onClick={() => setFilters(initialFilters)}>{t('Сбросить фильтры', 'Сүзгілерді тазарту')}</button>
        </EmptyState>
      ) : (
        <div className="agency-grid">
          {results.map((a) => (
            <AgencyCard key={a.id} agency={a} sponsorsData={sponsors} sourceIndex={sourceIndex} />
          ))}
        </div>
      )}

      <section className="section-tight" aria-labelledby="compare">
        <h2 id="compare">{t('Таблица сравнения', 'Салыстыру кестесі')}</h2>
        <p className="section-lead">{t('«Да» означает, что сведения указаны в источнике, а не что они независимо подтверждены.', '«Иә» мәліметтер дереккөзде көрсетілгенін білдіреді, олардың тәуелсіз расталғанын емес.')}</p>
        <div className="table-scroll" role="region" aria-labelledby="compare" tabIndex={0}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t('Агентство', 'Агенттік')}</th>
                <th scope="col">{t('Города', 'Қалалар')}</th>
                <th scope="col">{t('Сайт и телефон', 'Сайт және телефон')}</th>
                <th scope="col">Email</th>
                <th scope="col">{t('Спонсор назван', 'Демеуші аталған')}</th>
                <th scope="col">{t('Спонсор в списке BridgeUSA', 'Демеуші BridgeUSA тізімінде')}</th>
                <th scope="col">{t('Цена на сайте', 'Сайттағы баға')}</th>
                <th scope="col">{t('Статус', 'Мәртебе')}</th>
              </tr>
            </thead>
            <tbody>
              {results.map((a) => {
                const row = getComparisonRow(a, sponsors);
                return (
                  <tr key={row.id}>
                    <th scope="row">{row.name}</th>
                    <td>{row.cities.length ? row.cities.join(', ') : t('Онлайн', 'Онлайн')}</td>
                    <td>{row.contactsShown ? <Yes /> : <No />}</td>
                    <td>{row.emailShown ? <Yes /> : <No />}</td>
                    <td>{row.sponsorNamed ? <Yes /> : <No />}</td>
                    <td>{row.sponsorInOfficialList ? <Yes /> : <No />}</td>
                    <td>{row.pricePublished ? <Yes /> : <No />}</td>
                    <td><AgencyStatusBadge status={row.verificationStatus} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="scroll-hint" aria-hidden="true">{t('← Прокрутите таблицу →', '← Кестені жылжытыңыз →')}</p>
      </section>

      <section className="section-tight" aria-labelledby="questions">
        <h2 id="questions">{t('Вопросы агентству до подписания договора', 'Шартқа қол қоймас бұрын агенттікке сұрақтар')}</h2>
        <ol className="numbered">
          {notes.agencyQuestions.map((q) => <li key={q}>{q}</li>)}
        </ol>
      </section>

      <section className="section-tight" aria-labelledby="sponsors">
        <h2 id="sponsors">{t('Спонсоры SWT с участниками из Казахстана', 'Қазақстаннан қатысушылары бар SWT демеушілері')}</h2>
        <p className="section-lead">{sponsors.meta.description}</p>
        <ul className="sponsor-list">
          {sponsors.sponsors.map((s) => <li key={s.id}>{s.officialName}</li>)}
        </ul>
        <p>
          <ExternalLink href="https://j1visa.state.gov/participants/how-to-apply/sponsor-search/">{t('Проверить спонсора в BridgeUSA Sponsor Search', 'Демеушіні BridgeUSA Sponsor Search арқылы тексеру')}</ExternalLink>
        </p>
        <SourceList ids={[sponsors.meta.sourceId]} index={sourceIndex} />
      </section>
    </div>
  );
}
