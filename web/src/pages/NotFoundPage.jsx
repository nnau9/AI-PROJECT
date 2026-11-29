import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui.jsx';
import { useLang } from '../i18n.jsx';

export default function NotFoundPage() {
  const { t } = useLang();
  return (
    <div className="container section narrow">
      <EmptyState title={t('Страница не найдена', 'Бет табылмады')} as="h1">
        <p>{t('Возможно, ссылка устарела.', 'Сілтеме ескірген болуы мүмкін.')}</p>
        <Link to="/" className="btn btn--primary">{t('На главную', 'Басты бетке')}</Link>
      </EmptyState>
    </div>
  );
}
