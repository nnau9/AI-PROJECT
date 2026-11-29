import { useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Wordmark } from './Brand.jsx';
import { AssistantProvider, AssistantTrigger } from './assistant/Assistant.jsx';
import { useContent } from '../hooks/useResource.js';
import { useLang, LangSwitch } from '../i18n.jsx';

const NAV_ITEMS = [
  { to: '/', label: ['Главная', 'Басты бет'], short: ['Главная', 'Басты'], icon: 'home', end: true },
  { to: '/steps', label: ['Как поехать', 'Қалай бару'], short: ['Шаги', 'Қадамдар'], icon: 'steps' },
  { to: '/agencies', label: ['Агентства', 'Агенттіктер'], short: ['Агентства', 'Агенттік'], icon: 'agencies' },
  { to: '/important', label: ['Важные моменты', 'Маңызды сәттер'], short: ['Важно', 'Маңызды'], icon: 'alert' },
  { to: '/plans', label: ['Тарифы', 'Тарифтер'], short: ['Тарифы', 'Тарифтер'], icon: 'plans' },
];

const contactLoaders = { program: (r) => r.getProgram() };

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash]);
  return null;
}

/** Контакты NNATO в подвале: команда (форма заявки) и отдельный номер адвоката. */
function FooterContacts() {
  const { data } = useContent(contactLoaders);
  const { t } = useLang();
  const contacts = data?.program?.contacts;
  if (!contacts) return null;
  return (
    <div className="footer-body footer-contacts">
      <p className="label">{contacts.title}</p>
      <ul className="footer-contacts__list">
        {contacts.items.map((c) => (
          <li key={c.id} className="footer-contact">
            <span className="footer-contact__title">{c.title}</span>
            {c.to ? (
              <Link to={c.to} className="footer-contact__value"><Icon name="mail" size={16} /> {c.value}</Link>
            ) : (
              <a href={c.href} className="footer-contact__value" aria-label={`${c.title}: ${t('позвонить', 'қоңырау шалу')} ${c.value}`}>
                <Icon name="phone" size={16} /> {c.value}
              </a>
            )}
            {c.note ? <span className="footer-contact__note">{c.note}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Layout({ children }) {
  const { t } = useLang();
  const L = (pair) => t(pair[0], pair[1]);
  return (
    <AssistantProvider>
      <ScrollManager />
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        {t('Перейти к содержимому', 'Мазмұнға өту')}
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label={t('NNATO — на главную', 'NNATO — басты бетке')}>
            <Wordmark />
          </Link>
          <span className="header-status" aria-hidden="true">{t('SWT USA · J-1 · Казахстан', 'SWT USA · J-1 · Қазақстан')}</span>
          <nav aria-label={t('Основная навигация', 'Негізгі навигация')} className="top-nav">
            <ul>
              {NAV_ITEMS.slice(1).map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end}>{L(item.label)}</NavLink>
                </li>
              ))}
              <li>
                <AssistantTrigger variant="nav" />
              </li>
            </ul>
          </nav>
          <AssistantTrigger variant="solo" />
          <LangSwitch className="header-lang" />
          <Link to="/apply" className="btn btn--primary btn--small header-cta">
            {t('Заявка', 'Өтінім')}
          </Link>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <Wordmark />
            <nav aria-label={t('Разделы сайта', 'Сайт бөлімдері')} className="footer-nav">
              {NAV_ITEMS.map((item) => <Link key={item.to} to={item.to}>{L(item.label)}</Link>)}
              <Link to="/apply">{t('Заявка', 'Өтінім')}</Link>
              <Link to="/sources">{t('Источники', 'Дереккөздер')}</Link>
            </nav>
          </div>
          <FooterContacts />
          <div className="footer-body">
            <p className="label">{t('Правовая информация', 'Құқықтық ақпарат')}</p>
            <div>
              <p>
                {t(
                  'NNATO — независимый информационный и консультационный сервис. NNATO не является американским спонсором J-1, визовым посредником или агентством по трудоустройству, не связан с Госдепартаментом США и не гарантирует участие в программе, работу, доход или визу.',
                  'NNATO — тәуелсіз ақпараттық және кеңес беру сервисі. NNATO J-1 американдық демеушісі, визалық делдал немесе жұмысқа орналастыру агенттігі емес, АҚШ Мемлекеттік департаментімен байланысты емес және бағдарламаға қатысуға, жұмысқа, табысқа немесе визаға кепілдік бермейді.',
                )}
              </p>
              <p>
                {t(
                  'Шаги, требования и расходы на сайте — общая информация, а не индивидуальная юридическая или визовая инструкция. Решение о визе принимает консульский сотрудник. Условия зависят от спонсора и сезона — сверяйтесь с ',
                  'Сайттағы қадамдар, талаптар мен шығындар — жеке заңгерлік немесе визалық нұсқаулық емес, жалпы ақпарат. Виза туралы шешімді консулдық қызметкер қабылдайды. Шарттар демеушіге және маусымға байланысты — ',
                )}
                <Link to="/sources">{t('первоисточниками', 'бастапқы дереккөздермен')}</Link>
                {t('.', ' салыстырыңыз.')}
              </p>
              <p className="footer-legal">© {new Date().getFullYear()} NNATO</p>
            </div>
          </div>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label={t('Навигация по разделам', 'Бөлімдер бойынша навигация')}>
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="bottom-nav__item">
            <Icon name={item.icon} size={22} />
            <span>{L(item.short)}</span>
          </NavLink>
        ))}
      </nav>
    </AssistantProvider>
  );
}
