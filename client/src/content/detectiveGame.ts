export type DetectiveVerdictTone = 'good' | 'partial' | 'bad';

export interface DetectiveChoiceCondition {
  /** Улики, без которых условие не выполнено. */
  requires?: string[];
  /** Минимум улик из списка, которые должны быть собраны. */
  requiresFrom?: { clues: string[]; min: number };
  /** Минимальное число собранных улик. */
  minClues?: number;
}

export interface DetectiveChoice {
  label: string;
  next: string;
  /** Улика, которую даёт выбор. */
  gain?: string;
  /** Улики, без которых выбор недоступен. */
  requires?: string[];
  /** Минимум улик из списка, которые должны быть собраны. */
  requiresFrom?: { clues: string[]; min: number };
  /** Минимальное число собранных улик, чтобы выбор стал доступен. */
  minClues?: number;
  /** Условные переходы: первый подходящий вариант важнее поля next. */
  nextIf?: Array<{ when: DetectiveChoiceCondition; next: string }>;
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
