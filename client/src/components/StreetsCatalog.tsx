import { useEffect, useState } from 'react';
import StreetsGame from './StreetsGame';
import { updatePageMeta } from '../seo';
import './StreetsCatalog.css';

interface StreetsCatalogProps {
  onBack?: () => void;
}

export default function StreetsCatalog({ onBack }: StreetsCatalogProps) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    updatePageMeta({
      title: 'Улицы мафии — детективные игры',
      description:
        'Одиночный текстовый детектив в мафиозном квартале: расследуйте убийство казначея, соберите улики и назовите виновного.',
      path: '/streets',
    });
  }, []);

  if (playing) {
    return (
      <div className="streets-page">
        <nav className="info-back">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPlaying(false)}>
            ← Все дела
          </button>
        </nav>
        <StreetsGame />
      </div>
    );
  }

  return (
    <div className="streets-page">
      {onBack && (
        <nav className="info-back">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            ← На главную
          </button>
        </nav>
      )}

      <header className="page-header">
        <h1>Улицы мафии</h1>
        <p className="muted">Детективные игры для одного — прямо в браузере, без регистрации</p>
      </header>

      <div className="streets-grid">
        <article className="streets-card">
          <div className="streets-card__kicker">ОДИНОЧНОЕ РАССЛЕДОВАНИЕ · 16+</div>
          <h2 className="streets-card__title">Улицы мафии</h2>
          <p className="streets-card__subtitle">Двойной выстрел у пятого причала</p>
          <p className="streets-card__desc">
            Дождь смыл следы у причала. Казначей семьи Морено убит двумя выстрелами. Осмотрите место,
            надавите на бармена, загляните в контору — и назовите виновного до приезда прокуратуры.
          </p>
          <div className="streets-card__meta">
            <span>Игроки: 1</span>
            <span>Время: ≈ 20 мин.</span>
            <span>Браузер</span>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setPlaying(true)}>
            Открыть дело
          </button>
        </article>
      </div>
    </div>
  );
}
