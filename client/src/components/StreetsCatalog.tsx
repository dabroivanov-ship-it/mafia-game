import { useEffect, useState } from 'react';
import StreetsGame from './StreetsGame';
import KrasotokGame from './KrasotokGame';
import { STREETS_CASE, STREETS_EVIDENCE_LABELS, STREETS_SCENES } from '../content/streetsGameContent';
import { GRANIT_CASE, GRANIT_EVIDENCE_LABELS, GRANIT_SCENES } from '../content/granitGameContent';
import type { DetectiveGameContent } from '../content/detectiveGame';
import { fetchStreetsSettings, type StreetsSettings, type StreetsGameId } from '../api';
import { updatePageMeta } from '../seo';
import './StreetsCatalog.css';

interface GameEntry {
  id: StreetsGameId;
  kind: 'inline' | 'link' | 'krasotok';
  content?: DetectiveGameContent;
  href?: string;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  meta: string[];
}

const GAMES: GameEntry[] = [
  {
    id: 'streets',
    kind: 'inline',
    content: { case: STREETS_CASE, evidenceLabels: STREETS_EVIDENCE_LABELS, scenes: STREETS_SCENES },
    kicker: 'ОДИНОЧНОЕ РАССЛЕДОВАНИЕ · 16+',
    title: 'Улицы мафии',
    subtitle: 'Двойной выстрел у пятого причала',
    description:
      'Дождь смыл следы у причала. Казначей семьи Морено убит двумя выстрелами. Осмотрите место, надавите на бармена, загляните в контору — и назовите виновного до приезда прокуратуры.',
    meta: ['Игроки: 1', 'Время: ≈ 20 мин.', 'Браузер'],
  },
  {
    id: 'granit',
    kind: 'inline',
    content: { case: GRANIT_CASE, evidenceLabels: GRANIT_EVIDENCE_LABELS, scenes: GRANIT_SCENES },
    kicker: 'ОДИНОЧНОЕ РАССЛЕДОВАНИЕ · 16+',
    title: 'Гранит: мёртвый штиль',
    subtitle: 'Восемь человек в дрейфующем судне',
    description:
      'Шторм сорвал антенну и сломал винт. Капитан мёртв, среди экипажа — двое предателей. Проверяйте ночью, допрашивайте днём и назовите обоих, пока не поздно.',
    meta: ['Игроки: 1', 'Время: ≈ 40 мин.', 'Браузер'],
  },
  {
    id: 'krasotok',
    kind: 'krasotok',
    kicker: 'ДЕТЕКТИВНАЯ ИГРА · 16+',
    title: '10 красоток',
    subtitle: 'Дело об одиннадцатой',
    description:
      'Десять женщин возвращаются на юбилей закрытого приёма. Одна из гостий мертва, а зеркала начинают показывать ночь, которую все старались забыть. Соберите улики, восстановите хронологию и назовите убийцу.',
    meta: ['Игроки: 1', 'Время: 90–120 мин.', 'Браузер'],
  },
];

const DEFAULT_SETTINGS: StreetsSettings = {
  enabled: true,
  paidEnabled: false,
  games: { streets: true, granit: true, krasotok: true },
  paid: { streets: false, granit: false, krasotok: false },
};

interface StreetsCatalogProps {
  onBack?: () => void;
}

export default function StreetsCatalog({ onBack }: StreetsCatalogProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<StreetsSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    updatePageMeta({
      title: 'Улицы мафии — детективные игры',
      description:
        'Одиночные текстовые детективы: расследуйте убийство казначея или саботаж на дрейфующем судне.',
      path: '/streets',
    });
    void fetchStreetsSettings().then(setSettings).catch(() => {});
  }, []);

  const visibleGames = GAMES.filter((game) => settings.games[game.id]);
  const active = GAMES.find((game) => game.id === activeId);

  if (active) {
    return (
      <div className="streets-page">
        <nav className="info-back">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveId(null)}>
            ← Все дела
          </button>
        </nav>
        {active.kind === 'krasotok' ? (
          <KrasotokGame />
        ) : active.kind === 'inline' && active.content ? (
          <StreetsGame content={active.content} />
        ) : null}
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
        <p className="muted">Расследуйте самостоятельно или соберите компанию.</p>
      </header>

      {!settings.enabled ? (
        <p className="muted">Раздел временно отключён.</p>
      ) : (
        <div className="streets-grid">
          {visibleGames.map((game) => (
            <article key={game.id} className="streets-card">
              <div className="streets-card__kicker">{game.kicker}</div>
              {settings.paidEnabled && settings.paid[game.id] && (
                <span className="streets-card__paid">Платная</span>
              )}
              <h2 className="streets-card__title">{game.title}</h2>
              <p className="streets-card__subtitle">{game.subtitle}</p>
              <p className="streets-card__desc">{game.description}</p>
              <div className="streets-card__meta">
                {game.meta.map((meta) => (
                  <span key={meta}>{meta}</span>
                ))}
              </div>
              {game.kind === 'link' ? (
                <a
                  className="btn btn-primary"
                  href={game.href}
                  style={{ display: 'inline-block', textDecoration: 'none' }}
                >
                  Открыть дело
                </a>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => setActiveId(game.id)}>
                  Открыть дело
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
