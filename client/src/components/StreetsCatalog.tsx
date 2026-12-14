import { useEffect, useState } from 'react';
import StreetsGame from './StreetsGame';
import { STREETS_CASE, STREETS_EVIDENCE_LABELS, STREETS_SCENES } from '../content/streetsGameContent';
import { GRANIT_CASE, GRANIT_EVIDENCE_LABELS, GRANIT_SCENES } from '../content/granitGameContent';
import { MANIAC_CASE, MANIAC_EVIDENCE_LABELS, MANIAC_SCENES } from '../content/maniacGameContent';
import { CATANI_CASE, CATANI_EVIDENCE_LABELS, CATANI_SCENES } from '../content/cataniGameContent';
import { BLACKVIL_CASE, BLACKVIL_EVIDENCE_LABELS, BLACKVIL_SCENES } from '../content/blackvilGameContent';
import type { DetectiveGameContent } from '../content/detectiveGame';
import { fetchStreetsSettings, type StreetsSettings, type StreetsGameId } from '../api';
import { updatePageMeta } from '../seo';
import './StreetsCatalog.css';

interface GameEntry {
  id: StreetsGameId;
  content: DetectiveGameContent;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  meta: string[];
}

const GAMES: GameEntry[] = [
  {
    id: 'streets',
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
    content: { case: GRANIT_CASE, evidenceLabels: GRANIT_EVIDENCE_LABELS, scenes: GRANIT_SCENES },
    kicker: 'ОДИНОЧНОЕ РАССЛЕДОВАНИЕ · 16+',
    title: 'Гранит: мёртвый штиль',
    subtitle: 'Восемь человек в дрейфующем судне',
    description:
      'Шторм сорвал антенну и сломал винт. Капитан мёртв, среди экипажа — двое предателей. Проверяйте ночью, допрашивайте днём и назовите обоих, пока не поздно.',
    meta: ['Игроки: 1', 'Время: ≈ 40 мин.', 'Браузер'],
  },
  {
    id: 'maniac',
    content: { case: MANIAC_CASE, evidenceLabels: MANIAC_EVIDENCE_LABELS, scenes: MANIAC_SCENES },
    kicker: 'ТЕКСТОВЫЙ ТРИЛЛЕР · 16+',
    title: 'Маньяк',
    subtitle: 'Второй дождь, вторая жертва',
    description:
      'Северный городок в сезон дождей. Все носят жёлтые дождевики, а у реки находят всё новые тела. Один явный подозреваемый — и скрытый слой улик, который ведёт к настоящему убийце.',
    meta: ['Игроки: 1', 'Время: ≈ 45 мин.', 'Браузер'],
  },
  {
    id: 'catani',
    content: { case: CATANI_CASE, evidenceLabels: CATANI_EVIDENCE_LABELS, scenes: CATANI_SCENES },
    kicker: 'КЛАССИЧЕСКИЙ ДЕТЕКТИВ · 16+',
    title: 'Дело комиссара Катани',
    subtitle: 'Счётчик и чёрная книга',
    description:
      'Приморский городок, 1954 год. У пакгауза убит бухгалтер мафиозной семьи. Допросы, метод наблюдения и реконструкция ночи — найдите настоящего убийцу среди шести подозреваемых.',
    meta: ['Игроки: 1', 'Время: ≈ 45 мин.', 'Браузер'],
  },
  {
    id: 'blackvil',
    content: { case: BLACKVIL_CASE, evidenceLabels: BLACKVIL_EVIDENCE_LABELS, scenes: BLACKVIL_SCENES },
    kicker: 'ТЕКСТОВЫЙ ТРИЛЛЕР · 16+',
    title: 'Блэквил: Красная лента',
    subtitle: 'Три смерти за три дня',
    description:
      'Три смерти за три дня, у всех на запястье — красная лента. Шериф твердит о самоубийствах, а в почтовом ящике — конверт с кассетой и правилами чужой игры. Три дня, чтобы назвать имя.',
    meta: ['Игроки: 1', 'Время: ≈ 50 мин.', 'Браузер'],
  },
];

const DEFAULT_SETTINGS: StreetsSettings = {
  enabled: true,
  paidEnabled: false,
  games: { streets: true, granit: true, maniac: true, catani: true, blackvil: true },
  paid: { streets: false, granit: false, maniac: false, catani: false, blackvil: false },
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
        <StreetsGame content={active.content} gameId={active.id} />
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
              <button type="button" className="btn btn-primary" onClick={() => setActiveId(game.id)}>
                Открыть дело
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
