import db from '../auth/db.js';

db.exec(`
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const STREETS_SETTINGS_KEY = 'streets_settings';

export type StreetsGameId = 'streets' | 'granit' | 'krasotok';

export const STREETS_GAME_IDS: StreetsGameId[] = ['streets', 'granit', 'krasotok'];

export interface StreetsSettings {
  /** Доступ к разделу «Улицы мафии». */
  enabled: boolean;
  /** Платный раздел включён. */
  paidEnabled: boolean;
  /** Включена ли конкретная игра. */
  games: Record<StreetsGameId, boolean>;
  /** Платная ли конкретная игра. */
  paid: Record<StreetsGameId, boolean>;
}

const DEFAULTS: StreetsSettings = {
  enabled: true,
  paidEnabled: false,
  games: { streets: true, granit: true, krasotok: true },
  paid: { streets: false, granit: false, krasotok: false },
};

function normalize(input: Partial<StreetsSettings> | null | undefined): StreetsSettings {
  const games: Partial<Record<StreetsGameId, boolean>> = input?.games ?? {};
  const paid: Partial<Record<StreetsGameId, boolean>> = input?.paid ?? {};
  return {
    enabled: input?.enabled !== false,
    paidEnabled: Boolean(input?.paidEnabled),
    games: {
      streets: games.streets !== false,
      granit: games.granit !== false,
      krasotok: games.krasotok !== false,
    },
    paid: {
      streets: Boolean(paid.streets),
      granit: Boolean(paid.granit),
      krasotok: Boolean(paid.krasotok),
    },
  };
}

export function getStreetsSettings(): StreetsSettings {
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(STREETS_SETTINGS_KEY) as
    | { value: string }
    | undefined;
  if (!row) return { ...DEFAULTS };
  try {
    return normalize(JSON.parse(row.value));
  } catch {
    return { ...DEFAULTS };
  }
}

export function setStreetsSettings(input: Partial<StreetsSettings>): StreetsSettings {
  const next = normalize(input);
  db.prepare(
    `INSERT INTO app_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(STREETS_SETTINGS_KEY, JSON.stringify(next));
  return next;
}
