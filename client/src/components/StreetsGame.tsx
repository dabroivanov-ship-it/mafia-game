import { useState } from 'react';
import type { DetectiveChoice, DetectiveGameContent } from '../content/detectiveGame';
import './StreetsGame.css';

const START_SCENE_ID = 'intro';

interface StreetsGameProps {
  content: DetectiveGameContent;
}

export default function StreetsGame({ content }: StreetsGameProps) {
  const [started, setStarted] = useState(false);
  const [sceneId, setSceneId] = useState(START_SCENE_ID);
  const [evidence, setEvidence] = useState<string[]>([]);
  const [result, setResult] = useState<{ text: string; next: string } | null>(null);

  const scene = content.scenes.find((s) => s.id === sceneId);

  const begin = () => {
    setEvidence([]);
    setSceneId(START_SCENE_ID);
    setResult(null);
    setStarted(true);
  };

  const reset = () => {
    setStarted(false);
    setEvidence([]);
    setSceneId(START_SCENE_ID);
    setResult(null);
  };

  const choose = (choice: DetectiveChoice) => {
    const gain = choice.gain;
    if (gain) {
      setEvidence((prev) => (prev.includes(gain) ? prev : [...prev, gain]));
    }
    if (choice.result) {
      setResult({ text: choice.result, next: choice.next });
      return;
    }
    setResult(null);
    setSceneId(choice.next);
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
                const unmet = (choice.requires ?? []).filter((id) => !evidence.includes(id));
                const locked = unmet.length > 0;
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
