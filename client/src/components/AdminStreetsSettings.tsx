import { FormEvent, useEffect, useState } from 'react';
import {
  fetchAdminStreetsSettings,
  updateAdminStreetsSettings,
  type StreetsSettings,
  type StreetsGameId,
} from '../api';

const GAME_LABELS: Record<StreetsGameId, string> = {
  streets: 'Улицы мафии',
  granit: 'Гранит: мёртвый штиль',
  maniac: 'Маньяк',
  catani: 'Дело комиссара Катани',
  blackvil: 'Блэквил: Красная лента',
};

const GAME_IDS: StreetsGameId[] = ['streets', 'granit', 'maniac', 'catani', 'blackvil'];

export default function AdminStreetsSettings() {
  const [settings, setSettings] = useState<StreetsSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    void fetchAdminStreetsSettings()
      .then(setSettings)
      .catch(() => setStatus('Не удалось загрузить настройки'));
  }, []);

  const patch = (patch: Partial<StreetsSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const patchGame = (id: StreetsGameId, patch: { games?: boolean; paid?: boolean }) => {
    setSettings((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        games: patch.games !== undefined ? { ...prev.games, [id]: patch.games } : prev.games,
        paid: patch.paid !== undefined ? { ...prev.paid, [id]: patch.paid } : prev.paid,
      };
    });
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setStatus('');
    try {
      const next = await updateAdminStreetsSettings(settings);
      setSettings(next);
      setStatus('Сохранено');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <p className="muted">Загрузка настроек…</p>;

  return (
    <form
      className="admin-system-detail-panel theme-settings-block admin-theme-block"
      onSubmit={save}
    >
      <h4>Улицы мафии</h4>
      <p className="theme-settings-hint">
        Доступ к разделу детективов, включение отдельных игр и платный раздел.
      </p>

      <label className="theme-use-default">
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={(e) => patch({ enabled: e.target.checked })}
          disabled={saving}
        />
        <span>Раздел включён</span>
      </label>

      <label className="theme-use-default">
        <input
          type="checkbox"
          checked={settings.paidEnabled}
          onChange={(e) => patch({ paidEnabled: e.target.checked })}
          disabled={saving}
        />
        <span>Платный раздел включён</span>
      </label>

      {GAME_IDS.map((id) => (
        <div key={id} className="admin-streets-game">
          <strong>{GAME_LABELS[id]}</strong>
          <label className="theme-use-default">
            <input
              type="checkbox"
              checked={settings.games[id]}
              onChange={(e) => patchGame(id, { games: e.target.checked })}
              disabled={saving}
            />
            <span>Игра включена</span>
          </label>
          <label className="theme-use-default">
            <input
              type="checkbox"
              checked={settings.paid[id]}
              onChange={(e) => patchGame(id, { paid: e.target.checked })}
              disabled={saving}
            />
            <span>Платная</span>
          </label>
        </div>
      ))}

      <div className="profile-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Сохранение...' : 'Сохранить'}
        </button>
      </div>
      {status && <p className="theme-settings-hint">{status}</p>}
    </form>
  );
}
