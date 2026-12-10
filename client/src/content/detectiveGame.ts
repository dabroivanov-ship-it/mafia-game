export type DetectiveVerdictTone = 'good' | 'partial' | 'bad';

export interface DetectiveChoice {
  label: string;
  next: string;
  /** Улика, которую даёт выбор. */
  gain?: string;
  /** Улики, без которых выбор недоступен. */
  requires?: string[];
  /** Минимальное число собранных улик, чтобы выбор стал доступен. */
  minClues?: number;
  /** Текст результата действия (показывается перед переходом). */
  result?: string;
}

export interface DetectiveScene {
  id: string;
  title: string;
  paragraphs: string[];
  choices?: DetectiveChoice[];
  verdict?: { tone: DetectiveVerdictTone; label: string };
  /** Изображение-атмосфера вверху сцены. */
  image?: string;
}

export interface DetectiveCaseBrief {
  kicker: string;
  title: string;
  subtitle: string;
  formatLine: string;
  duration: string;
  known: string[];
  awaits: string[];
  prepare: string[];
  prologue: string[];
  /** Обложка дела на стартовом экране. */
  cover?: string;
}

export interface DetectiveGameContent {
  case: DetectiveCaseBrief;
  evidenceLabels: Record<string, string>;
  scenes: DetectiveScene[];
}
