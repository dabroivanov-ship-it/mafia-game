import { FormEvent, ReactNode, useState } from 'react';
import ThemePicker from './ThemePicker';
import AdminBotPhrasesEditor from './AdminBotPhrasesEditor';
import AdminSiteBrandingEditor from './AdminSiteBrandingEditor';
import AdminStatsPanel from './AdminStatsPanel';
import AdminSupportPanel from './AdminSupportPanel';
import AdminBackupPanel from './AdminBackupPanel';
import AdminLobbyAnnouncementEditor from './AdminLobbyAnnouncementEditor';
import AdminStreetsSettings from './AdminStreetsSettings';
import AdminCategoryIcon from './AdminCategoryIcon';
import type { ThemeId, SiteBranding, LobbyAnnouncement } from '../types';
import { canOpenSystemView, hasAdminPermission, type AdminPermission } from '../adminPermissions';

export type SystemView =
  | 'hub'
  | 'users'
  | 'banlist'
  | 'game-rooms'
  | 'chat-rooms'
  | 'news'
  | 'blog'
  | 'announcement'
  | 'violations'
  | 'support'
  | 'stats'
  | 'settings'
  | 'telegram'
  | 'metrika'
  | 'deepseek'
  | 'theme'
  | 'phrases'
  | 'backup'
  | 'streets';

type CategoryId = 'users' | 'system' | 'game-settings';
type CategoryTone = 'orange' | 'teal' | 'gold';

interface AdminSystemSectionProps {
  view?: SystemView;
  onViewChange?: (view: SystemView) => void;
  permissions: AdminPermission[];
  usersCount: number;
  banListCount?: number;
  roomsCount?: number;
  gameRoomsCount?: number;
  chatRoomsCount?: number;
  violationsCount: number;
  supportOpenCount?: number;
  newsCount?: number;
  defaultTheme: ThemeId;
  themeSaving: boolean;
  onThemeChange: (id: ThemeId) => void;
  onBrandingChange?: (branding: SiteBranding) => void;
  onAnnouncementChange?: (announcement: LobbyAnnouncement) => void;
  onOpenStatistics?: (userId: number) => void;
  initialSupportTicketId?: number | null;
  onSupportOpenCountChange?: (count: number) => void;
  telegramForm: { botUsername: string; webAppUrl: string };
  telegramSaving: boolean;
  onTelegramFormChange: (patch: Partial<{ botUsername: string; webAppUrl: string }>) => void;
  onSaveTelegram: (e: FormEvent) => void;
  telegramBotLink: string;
  metrikaId: string;
  metrikaDisabled: boolean;
  metrikaSaving: boolean;
  onMetrikaIdChange: (value: string) => void;
  onMetrikaDisabledChange: (disabled: boolean) => void;
  onSaveMetrika: (e: FormEvent) => void;
  deepseekEnabled: boolean;
  deepseekModel: string;
  deepseekBaseUrl: string;
  deepseekApiKey: string;
  deepseekApiKeyPreview: string | null;
  deepseekSaving: boolean;
  deepseekTesting: boolean;
  onDeepseekEnabledChange: (enabled: boolean) => void;
  onDeepseekModelChange: (model: string) => void;
  onDeepseekBaseUrlChange: (baseUrl: string) => void;
  onDeepseekApiKeyChange: (key: string) => void;
  onSaveDeepseek: (e: FormEvent) => void;
  onTestDeepseek: () => void;
  deepseekStatus: string;
  deepseekStatusError: boolean;
  panels: {
    users: ReactNode;
    banlist: ReactNode;
    gameRooms: ReactNode;
    chatRooms: ReactNode;
    news: ReactNode;
    blog: ReactNode;
    violations: ReactNode;
  };
}

const SYSTEM_CATEGORIES: {
  id: CategoryId;
  tone: CategoryTone;
  title: string;
  links: { view: SystemView; label: string }[];
}[] = [
  {
    id: 'users',
    tone: 'orange',
    title: 'Пользователи',
    links: [
      { view: 'users', label: 'Пользователи' },
      { view: 'banlist', label: 'Бан-лист' },
      { view: 'violations', label: 'Журнал модерации' },
      { view: 'support', label: 'Поддержка' },
      { view: 'stats', label: 'Статистика' },
    ],
  },
  {
    id: 'system',
    tone: 'teal',
    title: 'Система',
    links: [
      { view: 'news', label: 'Новости' },
      { view: 'backup', label: 'Резервные копии' },
      { view: 'theme', label: 'Тема сайта' },
      { view: 'settings', label: 'Аналитика и боты' },
    ],
  },
  {
    id: 'game-settings',
    tone: 'gold',
    title: 'Настройки игры',
    links: [
      { view: 'streets', label: 'Улицы мафии' },
      { view: 'phrases', label: 'Фразы ведущего' },
      { view: 'game-rooms', label: 'Комнаты мафии' },
      { view: 'chat-rooms', label: 'Комнаты чата' },
      { view: 'announcement', label: 'Объявление на главной' },
      { view: 'blog', label: 'Блог' },
    ],
  },
];

const VIEW_TITLES: Record<Exclude<SystemView, 'hub'>, string> = {
  users: 'Пользователи',
  banlist: 'Бан-лист',
  'game-rooms': 'Комнаты мафии',
  'chat-rooms': 'Комнаты чата',
  news: 'Новости',
  blog: 'Блог',
  announcement: 'Объявление на главной',
  violations: 'Журнал модерации',
  support: 'Поддержка',
  stats: 'Статистика',
  settings: 'Аналитика и боты',
  telegram: 'Аналитика и боты',
  metrika: 'Аналитика и боты',
  deepseek: 'Аналитика и боты',
  theme: 'Тема сайта',
  phrases: 'Фразы ведущего',
  backup: 'Резервные копии',
  streets: 'Улицы мафии',
};

export default function AdminSystemSection({
  view: controlledView,
  onViewChange,
  usersCount,
  banListCount = 0,
  gameRoomsCount = 0,
  chatRoomsCount = 0,
  violationsCount,
  supportOpenCount = 0,
  defaultTheme,
  themeSaving,
  onThemeChange,
  onBrandingChange,
  onAnnouncementChange,
  onOpenStatistics,
  initialSupportTicketId = null,
  onSupportOpenCountChange,
  telegramForm,
  telegramSaving,
  onTelegramFormChange,
  onSaveTelegram,
  telegramBotLink,
  metrikaId,
  metrikaDisabled,
  metrikaSaving,
  onMetrikaIdChange,
  onMetrikaDisabledChange,
  onSaveMetrika,
  deepseekEnabled,
  deepseekModel,
  deepseekBaseUrl,
  deepseekApiKey,
  deepseekApiKeyPreview,
  deepseekSaving,
  deepseekTesting,
  onDeepseekEnabledChange,
  onDeepseekModelChange,
  onDeepseekBaseUrlChange,
  onDeepseekApiKeyChange,
  onSaveDeepseek,
  onTestDeepseek,
  deepseekStatus,
  deepseekStatusError,
  permissions,
  panels,
}: AdminSystemSectionProps) {
  const [internalView, setInternalView] = useState<SystemView>('hub');
  const view = controlledView ?? internalView;

  const setView = (next: SystemView) => {
    if (onViewChange) onViewChange(next);
    else setInternalView(next);
  };

  const badgeFor = (categoryId: CategoryId, linksCount: number) => {
    if (categoryId === 'users') return usersCount + banListCount + violationsCount + supportOpenCount;
    if (categoryId === 'system') return linksCount;
    return gameRoomsCount + chatRoomsCount;
  };

  const visibleCategories = SYSTEM_CATEGORIES.map((category) => ({
    ...category,
    links: category.links.filter((link) => canOpenSystemView(permissions, link.view)),
  })).filter((category) => category.links.length > 0);

  if (view !== 'hub' && permissions.length === 0) {
    return (
      <section className="admin-section admin-system-section admin-system-detail">
        <div className="admin-system-detail-head">
          <button type="button" className="btn btn-ghost btn-sm admin-back-btn" onClick={() => setView('hub')}>
            ← К разделам
          </button>
          <h3>{VIEW_TITLES[view] || 'Раздел'}</h3>
        </div>
        <p className="muted">Загрузка...</p>
      </section>
    );
  }

  if (view !== 'hub' && !canOpenSystemView(permissions, view)) {
    return (
      <section className="admin-section admin-system-section admin-system-detail">
        <div className="admin-system-detail-head">
          <button type="button" className="btn btn-ghost btn-sm admin-back-btn" onClick={() => setView('hub')}>
            ← К разделам
          </button>
          <h3>Нет доступа</h3>
        </div>
        <p className="muted">У вашей роли нет прав для этого раздела.</p>
      </section>
    );
  }

  if (view !== 'hub') {
    return (
      <section className="admin-section admin-system-section admin-system-detail">
        <div className="admin-system-detail-head">
          <button type="button" className="btn btn-ghost btn-sm admin-back-btn" onClick={() => setView('hub')}>
            ← К разделам
          </button>
          <h3>{VIEW_TITLES[view]}</h3>
        </div>

        {view === 'users' && <div className="admin-system-detail-panel admin-system-wide">{panels.users}</div>}
        {view === 'banlist' && <div className="admin-system-detail-panel admin-system-wide">{panels.banlist}</div>}
        {view === 'game-rooms' && (
          <div className="admin-system-detail-panel admin-system-wide">{panels.gameRooms}</div>
        )}
        {view === 'chat-rooms' && (
          <div className="admin-system-detail-panel admin-system-wide">{panels.chatRooms}</div>
        )}
        {view === 'news' && <div className="admin-system-detail-panel admin-system-wide">{panels.news}</div>}
        {view === 'blog' && <div className="admin-system-detail-panel admin-system-wide">{panels.blog}</div>}
        {view === 'announcement' && (
          <div className="admin-system-detail-panel admin-system-wide">
            <AdminLobbyAnnouncementEditor onAnnouncementChange={onAnnouncementChange} />
          </div>
        )}
        {view === 'streets' && (
          <div className="admin-system-detail-panel admin-system-wide">
            <AdminStreetsSettings />
          </div>
        )}
        {view === 'violations' && (
          <div className="admin-system-detail-panel admin-system-wide">{panels.violations}</div>
        )}
        {view === 'support' && (
          <div className="admin-system-detail-panel admin-system-wide">
            <AdminSupportPanel
              onOpenStatistics={onOpenStatistics}
              onOpenCountChange={onSupportOpenCountChange}
              initialTicketId={initialSupportTicketId}
            />
          </div>
        )}
        {view === 'stats' && (
          <div className="admin-system-detail-panel admin-system-wide">
            <AdminStatsPanel />
          </div>
        )}
        {view === 'backup' && (
          <div className="admin-system-detail-panel admin-system-wide">
            <AdminBackupPanel />
          </div>
        )}
        {(view === 'settings' || view === 'telegram' || view === 'metrika' || view === 'deepseek') && (
          <div className="admin-settings-stack">
            {hasAdminPermission(permissions, 'manage_telegram') && (
              <form
                className="admin-system-detail-panel theme-settings-block admin-theme-block"
                onSubmit={onSaveTelegram}
              >
                <h4>Telegram-бот</h4>
                <p className="theme-settings-hint">
                  Username бота и URL сайта — для Web App. Кнопки «Telegram» и «VK» на странице
                  входа берутся из server/.env: TELEGRAM_OIDC_CLIENT_ID/SECRET и VK_CLIENT_ID/SECRET.
                </p>
                <label>
                  Username бота (без @)
                  <input
                    value={telegramForm.botUsername}
                    onChange={(e) => onTelegramFormChange({ botUsername: e.target.value })}
                    placeholder="my_mafia_bot"
                    maxLength={64}
                    required
                  />
                </label>
                <label>
                  URL сайта для Web App
                  <input
                    value={telegramForm.webAppUrl}
                    onChange={(e) => onTelegramFormChange({ webAppUrl: e.target.value })}
                    placeholder="https://example.com"
                    maxLength={300}
                    required
                  />
                </label>
                <div className="profile-actions">
                  <button type="submit" className="btn btn-primary" disabled={telegramSaving}>
                    {telegramSaving ? 'Сохранение...' : 'Сохранить Telegram'}
                  </button>
                </div>
                {telegramBotLink && (
                  <p className="theme-settings-hint">
                    Ссылка на бота:{' '}
                    <a href={telegramBotLink} target="_blank" rel="noreferrer">
                      {telegramBotLink}
                    </a>
                  </p>
                )}
              </form>
            )}
            {hasAdminPermission(permissions, 'manage_metrika') && (
              <form
                className="admin-system-detail-panel theme-settings-block admin-theme-block"
                onSubmit={onSaveMetrika}
              >
                <h4>Яндекс.Метрика</h4>
                <label className="theme-use-default">
                  <input
                    type="checkbox"
                    checked={metrikaDisabled}
                    onChange={(e) => onMetrikaDisabledChange(e.target.checked)}
                    disabled={metrikaSaving}
                  />
                  <span>Отключить счётчик</span>
                </label>
                <label>
                  Номер счётчика
                  <input
                    value={metrikaId}
                    onChange={(e) => onMetrikaIdChange(e.target.value)}
                    placeholder="109982503"
                    maxLength={12}
                    disabled={metrikaDisabled || metrikaSaving}
                    required={!metrikaDisabled}
                  />
                </label>
                <div className="profile-actions">
                  <button type="submit" className="btn btn-primary" disabled={metrikaSaving}>
                    {metrikaSaving ? 'Сохранение...' : 'Сохранить Метрику'}
                  </button>
                </div>
              </form>
            )}
            {hasAdminPermission(permissions, 'manage_deepseek') && (
              <form
                className="admin-system-detail-panel theme-settings-block admin-theme-block"
                onSubmit={onSaveDeepseek}
              >
                <h4>DeepSeek (ИИ)</h4>
                <p className="theme-settings-hint">
                  API для ботов в игровых комнатах. Официальный DeepSeek: ключ с platform.deepseek.com и URL
                  https://api.deepseek.com. Для стороннего прокси укажите Base URL и Model ID из инструкции к ключу.
                </p>
                <label className="theme-use-default">
                  <input
                    type="checkbox"
                    checked={deepseekEnabled}
                    onChange={(e) => onDeepseekEnabledChange(e.target.checked)}
                    disabled={deepseekSaving}
                  />
                  <span>Включить DeepSeek для ИИ-игроков</span>
                </label>
                <label>
                  Base URL
                  <input
                    value={deepseekBaseUrl}
                    onChange={(e) => onDeepseekBaseUrlChange(e.target.value)}
                    placeholder="https://api.deepseek.com"
                    maxLength={300}
                    disabled={deepseekSaving}
                  />
                </label>
                <label>
                  Модель (Model ID)
                  <input
                    value={deepseekModel}
                    onChange={(e) => onDeepseekModelChange(e.target.value)}
                    placeholder="deepseek-chat"
                    maxLength={64}
                    disabled={deepseekSaving}
                  />
                </label>
                <label>
                  API Key
                  <input
                    type="text"
                    className="input-secret"
                    name="deepseek_api_key"
                    value={deepseekApiKey}
                    onChange={(e) => onDeepseekApiKeyChange(e.target.value)}
                    placeholder={deepseekApiKeyPreview ? `Текущий: ${deepseekApiKeyPreview}` : 'sk-...'}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-form-type="other"
                    disabled={deepseekSaving}
                  />
                </label>
                <div className="profile-actions">
                  <button type="submit" className="btn btn-primary" disabled={deepseekSaving}>
                    {deepseekSaving ? 'Сохранение...' : 'Сохранить DeepSeek'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={deepseekSaving || deepseekTesting}
                    onClick={onTestDeepseek}
                  >
                    {deepseekTesting ? 'Проверка... подождите до 20 сек' : 'Проверить подключение'}
                  </button>
                </div>
                {deepseekStatus && (
                  <p className={deepseekStatusError ? 'auth-error' : 'theme-settings-hint'}>{deepseekStatus}</p>
                )}
              </form>
            )}
          </div>
        )}
        {view === 'theme' && (
          <div className="admin-system-detail-panel theme-settings-block admin-theme-block">
            <h4>Тема оформления сайта</h4>
            <ThemePicker value={defaultTheme} onChange={onThemeChange} disabled={themeSaving} />
            <AdminSiteBrandingEditor onBrandingChange={onBrandingChange} />
          </div>
        )}
        {view === 'phrases' && (
          <div className="admin-system-detail-panel theme-settings-block admin-theme-block">
            <AdminBotPhrasesEditor />
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="admin-section admin-system-section admin-system-hub">
      <div className="admin-dash-grid">
        {visibleCategories.map((category) => (
          <article key={category.id} className={`admin-dash-card admin-dash-card--${category.tone}`}>
            <header className="admin-dash-card-head">
              <span className={`admin-dash-icon admin-dash-icon--${category.tone}`}>
                <AdminCategoryIcon id={category.id} />
              </span>
              <h4>{category.title}</h4>
              <span className={`admin-dash-badge admin-dash-badge--${category.tone}`}>
                {badgeFor(category.id, category.links.length)}
              </span>
            </header>
            <ul className="admin-dash-links">
              {category.links.map((link) => (
                <li key={link.view}>
                  <button type="button" onClick={() => setView(link.view)}>
                    <span className="admin-dash-link-dot" aria-hidden="true" />
                    {link.view === 'support' && supportOpenCount > 0
                      ? `${link.label} (${supportOpenCount})`
                      : link.label}
                  </button>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
