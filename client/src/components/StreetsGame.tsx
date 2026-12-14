import { useState } from 'react';
import type { DetectiveChoice, DetectiveChoiceCondition, DetectiveGameContent } from '../content/detectiveGame';
import { recordStreetsPlay } from '../api';
import './StreetsGame.css';

const START_SCENE_ID = 'intro';

interface StreetsGameProps {
  content: DetectiveGameContent;
  gameId?: string;
}

export default function StreetsGame({ content, gameId }: StreetsGameProps) {
  const [started, setStarted] = useState(false);
  const [sceneId, setSceneId] = useState(START_SCENE_ID);
  const [evidence, setEvidence] = useState<string[]>([]);
  const [result, setResult] = useState<{ text: string; next: string } | null>(null);
  const [journal, setJournal] = useState<{ label: string; text: string }[]>([]);
  const [journalOpen, setJournalOpen] = useState(false);

  const scene = content.scenes.find((s) => s.id === sceneId);

  const actionWord = (n: number) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'действие';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'действия';
    return 'действий';
  };

  const begin = () => {
    setEvidence([]);
    setJournal([]);
    setJournalOpen(false);
    setSceneId(START_SCENE_ID);
    setResult(null);
    setStarted(true);
    if (gameId) {
      void recordStreetsPlay(gameId).catch(() => {});
    }
  };

  const reset = () => {
    setStarted(false);
    setEvidence([]);
    setJournal([]);
    setJournalOpen(false);
    setSceneId(START_SCENE_ID);
    setResult(null);
  };

  const meetsCondition = (cond: DetectiveChoiceCondition, clues: string[]) => {
    const missingRequired = (cond.requires ?? []).some((id) => !clues.includes(id));
    const missingFrom =
      cond.requiresFrom != null &&
      cond.requiresFrom.clues.filter((id) => clues.includes(id)).length < cond.requiresFrom.min;
    const missingMin = cond.minClues != null && clues.length < cond.minClues;
    return !missingRequired && !missingFrom && !missingMin;
  };

  const choose = (choice: DetectiveChoice) => {
    const gain = choice.gain;
    if (gain) {
      setEvidence((prev) => (prev.includes(gain) ? prev : [...prev, gain]));
    }
    setJournal((prev) => [...prev, { label: choice.label, text: choice.result ?? '' }]);
    const target =
      choice.nextIf?.find((branch) => meetsCondition(branch.when, evidence))?.next ?? choice.next;
    if (choice.result) {
      setResult({ text: choice.result, next: target });
      return;
    }
    setResult(null);
    setSceneId(target);
  };

  const continueFromResult = () => {
    if (!result) return;
    const next = result.next;
    setResult(null);
    setSceneId(next);
  };

  if (!started) {
    return (
      <div className="streets-case">
        <div className="streets-case__kicker">{content.case.kicker}</div>
        <h1 className="streets-case__title">{content.case.title}</h1>
        <p className="streets-case__subtitle">{content.case.subtitle}</p>

        {content.case.cover && (
          <img className="streets-case__cover" src={content.case.cover} alt="" />
        )}

        <div className="streets-case__meta">
          <span>{content.case.formatLine}</span>
          <span>{content.case.duration}</span>
        </div>

        <section className="streets-case__block">
          <h2>Что известно до начала</h2>
          {content.case.known.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </section>

        <section className="streets-case__block">
          <h2>Что вас ждёт</h2>
          <ul>
            {content.case.awaits.map((p) => (
              <li key={p.slice(0, 32)}>{p}</li>
            ))}
          </ul>
        </section>

        <section className="streets-case__block">
          <h2>Как подготовиться</h2>
          <ul>
            {content.case.prepare.map((p) => (
              <li key={p.slice(0, 32)}>{p}</li>
            ))}
          </ul>
        </section>

        <section className="streets-case__block">
          <h2>Завязка</h2>
          {content.case.prologue.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </section>

        <button type="button" className="btn btn-primary btn-lg" onClick={begin}>
          Открыть дело →
        </button>
      </div>
    );
  }

  if (!scene) return null;

  return (
    <div className="streets-scene">
      <header className="streets-scene__head">
        <h1 className="streets-scene__title">{scene.title}</h1>
        <div className="streets-evidence" aria-label="Собранные улики">
          {evidence.length === 0 ? (
            <span className="streets-evidence__empty">Улик пока нет</span>
          ) : (
            evidence.map((id) => (
              <span key={id} className="streets-chip">
                {content.evidenceLabels[id] ?? id}
              </span>
            ))
          )}
        </div>
      </header>

      {scene.image && <img className="streets-scene__image" src={scene.image} alt="" />}

      {journal.length > 0 && (
        <section className="streets-journal">
          <button
            type="button"
            className="streets-journal__toggle"
            onClick={() => setJournalOpen((open) => !open)}
            aria-expanded={journalOpen}
          >
            <span>
              Журнал расследования · {journal.length} {actionWord(journal.length)}
            </span>
            <span aria-hidden="true">{journalOpen ? '▾' : '▸'}</span>
          </button>
          {journalOpen && (
            <ol className="streets-journal__list">
              {journal.map((entry, index) => (
                <li key={index} className="streets-journal__item">
                  <div className="streets-journal__label">{entry.label}</div>
                  {entry.text && <div className="streets-journal__text">{entry.text}</div>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <div className="streets-scene__body">
        {scene.paragraphs.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
      </div>

      {scene.verdict && (
        <div className={`streets-verdict streets-verdict--${scene.verdict.tone}`}>
          {scene.verdict.label}
        </div>
      )}

      {result ? (
        <div className="streets-choices">
          <div className="streets-result">{result.text}</div>
          <button type="button" className="btn btn-primary" onClick={continueFromResult}>
            Продолжить →
          </button>
        </div>
      ) : (
        <>
          {scene.choices && (
            <div className="streets-choices">
              {scene.choices.map((choice) => {
                const locked = !meetsCondition(choice, evidence);
                return (
                  <button
                    key={choice.label}
                    type="button"
                    className="btn streets-choice"
                    disabled={locked}
                    onClick={() => choose(choice)}
                  >
                    <span>{choice.label}</span>
                    {locked && <span className="streets-choice__hint">Нужно больше улик</span>}
                  </button>
                );
              })}
            </div>
          )}

          {scene.verdict ? (
            <div className="streets-actions">
              <button type="button" className="btn btn-ghost" onClick={reset}>
                ← К делу
              </button>
              <button type="button" className="btn btn-primary" onClick={begin}>
                Начать заново
              </button>
            </div>
          ) : (
            <div className="streets-reset">
              <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
                Сбросить дело
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
