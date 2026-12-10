import { useEffect, useRef, useState } from 'react';
import { CaseEngine } from '../game/krasotok/engine';
import { loadState } from '../game/krasotok/save';
import { events } from '../game/krasotok/events';
import { CHAPTERS, CHARACTERS, GAME, KEY_FIGURES } from '../content/krasotok/game';
import {
  DEDUCTIONS,
  EVIDENCE,
  LEADS,
  MIRRORS,
  TIMELINES,
  VISUALS,
} from '../content/krasotok/content';
import './KrasotokGame.css';

const NAV = [
  ['case', 'Дело'],
  ['evidence', 'Улики'],
  ['archive', 'Архив'],
  ['deductions', 'Дедукции'],
  ['timeline', 'Хронология'],
  ['people', 'Люди'],
  ['mirrors', 'Зеркала'],
] as const;

type View = (typeof NAV)[number][0];

interface LeadItem {
  id: string;
  chapter: number;
  location: string;
  type: string;
  action: string;
  title: string;
  narrative: string;
  yields?: string[];
  visual?: string;
  timeline?: 'past' | 'present';
  accusation?: boolean;
  result?: string;
}

interface HotspotItem {
  id: string;
  from: number;
  to: number;
  x: number;
  y: number;
  label: string;
  yields: string;
}

interface VisualItem {
  id: string;
  unlock: number;
  title: string;
  poster: string;
  video?: string;
  duration?: number;
  note?: string;
  hotspots?: HotspotItem[];
}

const assetPath = (path: string) => `/games/10krasotok/${path}`;

export default function KrasotokGame() {
  const engineRef = useRef<CaseEngine | null>(null);
  if (!engineRef.current) engineRef.current = new CaseEngine(loadState());
  const engine = engineRef.current;
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const [activeVisual, setActiveVisual] = useState<string | null>(null);
  const [deductionFeedback, setDeductionFeedback] = useState<Record<string, string>>({});
  const [showAccusation, setShowAccusation] = useState(false);
  const [accusationDraft, setAccusationDraft] = useState({ suspect: 'c01', oldCase: 'accident-abandonment' });

  useEffect(() => {
    const off = events.on('state:changed', refresh);
    return () => off();
  }, []);

  const state = engine.state;

  if (!state.started) {
    return (
      <div className="krasotok krasotok--intro">
        <div className="krasotok-intro-kicker">Дело Антона Зорина</div>
        <h1 className="krasotok-intro-title">{GAME.title}</h1>
        <p className="krasotok-intro-subtitle">{GAME.subtitle}</p>
        <p className="muted">Их было одиннадцать. Десять лет назад они договорились забыть одну.</p>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => {
            engine.start();
            refresh();
          }}
        >
          Начать дело
        </button>
      </div>
    );
  }

  if (state.ending) {
    return (
      <div className="krasotok krasotok--ending">
        <div className="krasotok-intro-kicker">Финал · {state.ending.rank}</div>
        <h1 className="krasotok-intro-title">{state.ending.title}</h1>
        <p>{state.ending.text}</p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            engine.reset();
            refresh();
          }}
        >
          Начать заново
        </button>
      </div>
    );
  }

  const chapter = engine.chapter();
  const chapterLeads = (LEADS as unknown as LeadItem[]).filter(
    (lead) => lead.chapter === state.chapter
  );

  return (
    <div className="krasotok">
      <header className="krasotok-head">
        <div>
          <strong>{GAME.title}</strong>
          <span className="muted">
            {' · '}глава {state.chapter} из {CHAPTERS.length}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            engine.reset();
            refresh();
          }}
        >
          Сбросить
        </button>
      </header>

      <nav className="krasotok-nav" aria-label="Разделы расследования">
        {NAV.map(([view, label]) => (
          <button
            key={view}
            type="button"
            className={state.view === view ? 'is-active' : ''}
            onClick={() => {
              engine.setView(view);
              refresh();
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="krasotok-body">
        {showAccusation ? (
          <section className="krasotok-accusation">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowAccusation(false)}
            >
              ← Назад к делу
            </button>
            <h2>Сформировать обвинение</h2>
            <label>
              Кто убил в эту ночь?
              <select
                value={accusationDraft.suspect}
                onChange={(e) =>
                  setAccusationDraft((prev) => ({ ...prev, suspect: e.target.value }))
                }
              >
                <option value="c01">София Орлова</option>
                <option value="c06">Ева Грант</option>
                <option value="c09">Инга Мирская</option>
                <option value="natalia">Наталья Белова</option>
                <option value="other">Другой ответ</option>
              </select>
            </label>
            <label>
              Что случилось с Никой десять лет назад?
              <select
                value={accusationDraft.oldCase}
                onChange={(e) =>
                  setAccusationDraft((prev) => ({ ...prev, oldCase: e.target.value }))
                }
              >
                <option value="accident-abandonment">Несчастный случай — её оставили умирать</option>
                <option value="murder">Её убили</option>
              </select>
            </label>
            <div className="profile-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  engine.accusation({
                    suspect: accusationDraft.suspect,
                    oldCase: accusationDraft.oldCase,
                    proof: state.evidence,
                  });
                  refresh();
                }}
              >
                Обвинить
              </button>
            </div>
          </section>
        ) : (
          <>
            {state.view === 'case' && (
              <section className="krasotok-case">
                <header className="krasotok-chapter">
                  <div className="krasotok-chapter-time">{chapter.time}</div>
                  <h2>{chapter.title}</h2>
                  <p className="muted">{chapter.summary}</p>
                </header>

                <div className="krasotok-leads">
                  {chapterLeads.map((lead) => (
                    <article key={lead.id} className="krasotok-lead">
                      <div className="krasotok-lead-meta">
                        {lead.type} · {lead.location}
                      </div>
                      <h3>{lead.title}</h3>
                      <p className="muted">{lead.narrative}</p>
                      {lead.yields && (
                        <button
                          type="button"
                          className="btn btn-action"
                          onClick={() => {
                            engine.discoverEvidence(lead.yields!);
                            engine.completeLead(lead.id);
                            refresh();
                          }}
                        >
                          {lead.action}
                        </button>
                      )}
                      {lead.visual && (
                        <button
                          type="button"
                          className="btn btn-action"
                          onClick={() => {
                            engine.completeLead(lead.id);
                            setActiveVisual(lead.visual!);
                            engine.setView('archive');
                            refresh();
                          }}
                        >
                          {lead.action}
                        </button>
                      )}
                      {lead.timeline && (
                        <button
                          type="button"
                          className="btn btn-action"
                          onClick={() => {
                            engine.completeLead(lead.id);
                            engine.setView('timeline');
                            refresh();
                          }}
                        >
                          {lead.action}
                        </button>
                      )}
                      {lead.accusation && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setShowAccusation(true)}
                        >
                          {lead.action}
                        </button>
                      )}
                      {state.leads.includes(lead.id) && lead.result && (
                        <p className="krasotok-lead-result">{lead.result}</p>
                      )}
                    </article>
                  ))}
                </div>

                <div className="krasotok-advance">
                  {engine.canAdvance() ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        engine.advance();
                        refresh();
                      }}
                    >
                      Следующая глава →
                    </button>
                  ) : (
                    <p className="muted">Не хватает: {engine.missingRequirements().join(', ')}</p>
                  )}
                </div>
              </section>
            )}

            {state.view === 'evidence' && (
              <section className="krasotok-evidence">
                {state.evidence.length === 0 ? (
                  <p className="muted">Улик пока нет.</p>
                ) : (
                  <ul className="krasotok-evidence-list">
                    {state.evidence.map((id) => {
                      const item = EVIDENCE.find((e) => e.id === id);
                      if (!item) return null;
                      return (
                        <li key={id}>
                          <strong>{item.title}</strong>
                          <span className="krasotok-evidence-tag">{item.type}</span>
                          <p className="muted">{item.description}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            {state.view === 'archive' && (
              <section className="krasotok-archive">
                {activeVisual ? (
                  (() => {
                    const visual = (VISUALS as unknown as VisualItem[]).find(
                      (v) => v.id === activeVisual
                    );
                    if (!visual) return null;
                    return (
                      <div className="krasotok-visual">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setActiveVisual(null)}
                        >
                          ← К архиву
                        </button>
                        <h3>{visual.title}</h3>
                        {visual.video ? (
                          <video
                            className="krasotok-video"
                            src={assetPath(visual.video)}
                            poster={assetPath(visual.poster)}
                            controls
                            onPlay={() => {
                              engine.markVisual(visual.id);
                              refresh();
                            }}
                          />
                        ) : (
                          <img className="krasotok-poster" src={assetPath(visual.poster)} alt="" />
                        )}
                        {visual.note && <p className="muted">{visual.note}</p>}
                        <div className="krasotok-hotspots">
                          {(visual.hotspots ?? []).map((hotspot) => (
                            <button
                              key={hotspot.id}
                              type="button"
                              className="btn btn-action btn-sm"
                              onClick={() => {
                                engine.markFinding(hotspot.id, hotspot.yields);
                                refresh();
                              }}
                            >
                              {hotspot.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <ul className="krasotok-archive-list">
                    {(VISUALS as unknown as VisualItem[]).map((visual) => (
                      <li key={visual.id}>
                        <img src={assetPath(visual.poster)} alt="" />
                        <div>
                          <strong>{visual.title}</strong>
                          <button
                            type="button"
                            className="btn btn-action btn-sm"
                            onClick={() => setActiveVisual(visual.id)}
                          >
                            Открыть
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {state.view === 'deductions' && (
              <section className="krasotok-deductions">
                {DEDUCTIONS.map((deduction) => {
                  const resolved = state.deductions.includes(deduction.id);
                  const ready = deduction.requires.every((id) => engine.has(id));
                  return (
                    <article key={deduction.id} className="krasotok-deduction">
                      <h3>{deduction.title}</h3>
                      <p className="muted">{deduction.question}</p>
                      {!ready ? (
                        <p className="muted">Нужно: {deduction.requires.join(', ')}</p>
                      ) : resolved ? (
                        <p className="krasotok-lead-result">{deduction.result}</p>
                      ) : (
                        <div className="krasotok-options">
                          {deduction.options.map((option, index) => (
                            <button
                              key={option}
                              type="button"
                              className="btn btn-action btn-sm"
                              onClick={() => {
                                const res = engine.resolveDeduction(deduction.id, index);
                                setDeductionFeedback((prev) => ({
                                  ...prev,
                                  [deduction.id]: res.message,
                                }));
                                refresh();
                              }}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                      {deductionFeedback[deduction.id] && !resolved && (
                        <p className="krasotok-deduction-feedback">
                          {deductionFeedback[deduction.id]}
                        </p>
                      )}
                    </article>
                  );
                })}
              </section>
            )}

            {state.view === 'timeline' && (
              <section className="krasotok-timeline">
                {(['past', 'present'] as const).map((kind) => {
                  const ordered = kind === 'past' ? state.timelinePast : state.timelinePresent;
                  const complete = kind === 'past' ? state.timelinePastComplete : state.timelinePresentComplete;
                  const events = TIMELINES[kind];
                  return (
                    <div key={kind} className="krasotok-timeline-group">
                      <h3>{kind === 'past' ? 'Ночь Ники (прошлое)' : 'Сегодняшняя ночь (настоящее)'}</h3>
                      <ol className="krasotok-timeline-list">
                        {ordered.map((id, index) => {
                          const event = events.find((e) => e.id === id);
                          if (!event) return null;
                          return (
                            <li key={id}>
                              <div>
                                <span className="krasotok-timeline-time">{event.time}</span>
                                <span>{event.text}</span>
                              </div>
                              <div className="krasotok-timeline-actions">
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => {
                                    engine.moveTimeline(kind, index, -1);
                                    refresh();
                                  }}
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => {
                                    engine.moveTimeline(kind, index, 1);
                                    refresh();
                                  }}
                                >
                                  ↓
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          engine.validateTimeline(kind);
                          refresh();
                        }}
                      >
                        Проверить
                      </button>
                      {complete && <p className="krasotok-lead-result">Верная последовательность.</p>}
                    </div>
                  );
                })}
              </section>
            )}

            {state.view === 'people' && (
              <section className="krasotok-people">
                <h2>Участницы</h2>
                <div className="krasotok-people-grid">
                  {CHARACTERS.map((person) => (
                    <article key={person.id} className="krasotok-person">
                      <div className="krasotok-person-avatar">{person.initials}</div>
                      <h3>{person.name}</h3>
                      <p className="muted">{person.role}</p>
                      <p>{person.public}</p>
                    </article>
                  ))}
                </div>
                <h2>Ключевые фигуры</h2>
                <div className="krasotok-people-grid">
                  {KEY_FIGURES.map((person) => (
                    <article key={person.id} className="krasotok-person">
                      <div className="krasotok-person-avatar">{person.initials}</div>
                      <h3>{person.name}</h3>
                      <p className="muted">{person.role}</p>
                      <p>{person.public}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {state.view === 'mirrors' && (
              <section className="krasotok-mirrors">
                {MIRRORS.map((mirror) => {
                  const revealed = mirror.chapter <= state.chapter;
                  const owner = CHARACTERS.find((c) => c.id === mirror.owner);
                  return (
                    <article key={mirror.id} className="krasotok-mirror">
                      <h3>{owner ? owner.name : mirror.owner}</h3>
                      {revealed ? <p>{mirror.reveal}</p> : <p className="muted">Зеркало ещё тёмное.</p>}
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
