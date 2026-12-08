import { useEffect, useState } from 'react';
import AboutGame from './AboutGame';
import Rules from './Rules';
import Roles from './Roles';
import AiAgents from './AiAgents';
import ChatRules from './ChatRules';
import Staff from './Staff';
import PlayerRating from './PlayerRating';
import Faq from './Faq';
import QuizLeaders from './QuizLeaders';
import PrivacyPolicy from './PrivacyPolicy';
import ClanRules from './ClanRules';
import StreetsGame from './StreetsGame';
import {
  type InfoSection,
  infoSectionFromPath,
  pathForInfoSection,
} from '../infoRouting';
import { INFO_PAGE_META, updatePageMeta } from '../seo';
import { ABOUT_GAME_INTRO } from '../content/aboutGameContent';
import { PRIVACY_POLICY_INTRO } from '../content/privacyPolicyContent';
import { CLAN_RULES_INTRO } from '../content/clanRulesContent';
import { ROLES_INTRO } from '../content/rolesContent';
import { AI_AGENTS_INTRO } from '../content/aiAgentsContent';

import type { User } from '../types';

type InfoHubItem = {
  section: Exclude<InfoSection, 'hub'>;
  title: string;
  authOnly?: boolean;
};

const INFO_HUB_ITEMS: InfoHubItem[] = [
  { section: 'about', title: 'Об игре' },
  { section: 'streets', title: 'Улицы мафии' },
  { section: 'roles', title: 'Игровые роли' },
  { section: 'rules', title: 'Правила игры' },
  { section: 'aiAgents', title: 'Игры с AI-агентами' },
  { section: 'faq', title: 'Частые вопросы' },
  { section: 'privacy', title: 'Политика конфиденциальности' },
  { section: 'chatRules', title: 'Правила чата' },
  { section: 'clanRules', title: 'Правила кланов' },
  { section: 'rating', title: 'Рейтинг игроков' },
  { section: 'quizLeaders', title: 'Самые умные' },
  { section: 'team', title: 'Команда', authOnly: true },
];

interface InfoProps {
  initialSection?: InfoSection;
  publicMode?: boolean;
  currentUser?: User | null;
  onWriteMessage?: (userId: number, username: string) => void;
  onOpenStatistics?: (userId: number) => void;
  onOpenClan?: (clanId: number) => void;
}

export default function Info({
  initialSection,
  publicMode = false,
  currentUser = null,
  onWriteMessage,
  onOpenStatistics,
  onOpenClan,
}: InfoProps) {
  const [section, setSection] = useState<InfoSection>(
    initialSection ?? infoSectionFromPath(window.location.pathname)
  );

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    const meta = INFO_PAGE_META[section] ?? INFO_PAGE_META.hub;
    updatePageMeta(meta);
  }, [section]);

  useEffect(() => {
    const onPopState = () => setSection(infoSectionFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (next: InfoSection) => {
    const path = pathForInfoSection(next);
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setSection(next);
  };

  const backNav = (target: InfoSection, label: string) => (
    <nav className="info-back">
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(target)}>
        ← {label}
      </button>
    </nav>
  );

  if (section === 'about') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>История Мафии</h1>
          <p className="muted">{ABOUT_GAME_INTRO}</p>
        </header>
        <AboutGame embedded />
      </div>
    );
  }

  if (section === 'streets') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <StreetsGame />
      </div>
    );
  }

  if (section === 'rules') {
    return (
      <div className="info-page info-page--rules">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Правила игры</h1>
          <p className="muted">Как играть, фазы дня и ночи, победа и очки</p>
        </header>
        <Rules embedded />
      </div>
    );
  }

  if (section === 'roles') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Игровые роли</h1>
          <p className="roles-intro muted">{ROLES_INTRO}</p>
        </header>
        <Roles embedded />
      </div>
    );
  }

  if (section === 'aiAgents') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Игры с AI-агентами</h1>
          <p className="muted">{AI_AGENTS_INTRO}</p>
        </header>
        <AiAgents embedded />
      </div>
    );
  }

  if (section === 'chatRules') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Правила чата</h1>
          <p className="muted">Общение в комнатах и во время игры</p>
        </header>
        <ChatRules embedded />
      </div>
    );
  }

  if (section === 'team') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <Staff embedded />
      </div>
    );
  }

  if (section === 'rating') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Рейтинг игроков</h1>
          <p className="muted">Рейтинг игроков по MMR и репутации · по 15 на странице</p>
        </header>
        <PlayerRating
          embedded
          currentUser={currentUser}
          onWriteMessage={onWriteMessage}
          onOpenStatistics={onOpenStatistics}
          onOpenClan={onOpenClan}
        />
      </div>
    );
  }

  if (section === 'quizLeaders') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Самые умные</h1>
          <p className="muted">Топ-10 по верным ответам в викторине</p>
        </header>
        <QuizLeaders
          embedded
          currentUser={currentUser}
          onWriteMessage={onWriteMessage}
          onOpenStatistics={onOpenStatistics}
          onOpenClan={onOpenClan}
        />
      </div>
    );
  }

  if (section === 'faq') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <Faq />
      </div>
    );
  }

  if (section === 'privacy') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Политика конфиденциальности</h1>
          <p className="muted">{PRIVACY_POLICY_INTRO}</p>
        </header>
        <PrivacyPolicy embedded />
      </div>
    );
  }

  if (section === 'clanRules') {
    return (
      <div className="info-page">
        {backNav('hub', 'Информация')}
        <header className="page-header">
          <h1>Правила кланов</h1>
          <p className="muted">{CLAN_RULES_INTRO}</p>
        </header>
        <ClanRules embedded />
      </div>
    );
  }

  return (
    <div className="info-page">
      {publicMode && (
        <div className="public-info-banner">
          <p>
            Бесплатная онлайн-игра «Мафия» — регистрация, комнаты, чат и роли.{' '}
            <a href="/">Войти и играть →</a>
          </p>
        </div>
      )}

      <header className="page-header">
        <h1>Информация</h1>
        <p className="muted">История, правила, роли, кланы, AI-агенты, чат, рейтинг и команда проекта</p>
      </header>

      <div className="info-hub">
        {INFO_HUB_ITEMS.filter((item) => !item.authOnly || !publicMode).map((item) => (
          <button
            key={item.section}
            type="button"
            className="info-hub-card"
            onClick={() => navigate(item.section)}
          >
            <span className="info-hub-body">
              <strong>{item.title}</strong>
            </span>
            <span className="info-hub-arrow" aria-hidden="true">
              →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export type { InfoSection };
