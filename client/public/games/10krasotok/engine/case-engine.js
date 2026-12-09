import { CHAPTERS, ENDINGS } from '../data/game.js';
import { DEDUCTIONS, EVIDENCE, TIMELINES } from '../data/content.js';
import { events } from './events.js';
import { clearState, saveState } from './save.js';
import { createState } from './state.js';

export class CaseEngine {
  constructor(state) { this.state = state; }

  persist() { saveState(this.state); events.emit('state:changed', this.state); }
  has(id) {
    if (id === 'timelinePast') return this.state.timelinePastComplete;
    if (id === 'timelinePresent') return this.state.timelinePresentComplete;
    return this.state.evidence.includes(id) || this.state.deductions.includes(id);
  }
  evidence(id) { return EVIDENCE.find((item) => item.id === id); }
  start() {
    this.state.started = true;
    this.state.startedAt ||= new Date().toISOString();
    this.persist();
  }
  reset() {
    clearState();
    this.state = createState();
    events.emit('state:changed', this.state);
  }
  setView(view) { this.state.view = view; this.persist(); }
  completeLead(id) {
    if (!this.state.leads.includes(id)) this.state.leads.push(id);
    this.persist();
  }
  discoverEvidence(ids) {
    const added = [];
    ids.forEach((id) => {
      if (!this.state.evidence.includes(id) && this.evidence(id)) {
        this.state.evidence.push(id);
        added.push(this.evidence(id));
      }
    });
    if (added.length) { this.persist(); events.emit('evidence:added', added); }
    return added;
  }
  markVisual(id) {
    if (!this.state.watchedVisuals.includes(id)) this.state.watchedVisuals.push(id);
    this.persist();
  }
  markFinding(id, evidenceId) {
    if (!this.state.visualFindings.includes(id)) this.state.visualFindings.push(id);
    this.discoverEvidence([evidenceId]);
  }
  resolveDeduction(id, selected) {
    const deduction = DEDUCTIONS.find((item) => item.id === id);
    if (!deduction || !deduction.requires.every((req) => this.has(req))) return { ok:false, message:'Сначала найдите все опорные материалы.' };
    if (Number(selected) !== deduction.correct) return { ok:false, message:'Эта версия не объясняет обе опорные улики. Проверьте формулировку.' };
    if (!this.state.deductions.includes(id)) this.state.deductions.push(id);
    this.persist();
    return { ok:true, message:deduction.result };
  }
  chapter() { return CHAPTERS[this.state.chapter - 1]; }
  canAdvance() { return this.chapter().requirements.every((id) => this.has(id)); }
  missingRequirements() { return this.chapter().requirements.filter((id) => !this.has(id)); }
  advance() {
    if (!this.canAdvance() || this.state.chapter >= CHAPTERS.length) return false;
    this.state.chapter += 1;
    this.state.view = 'case';
    this.persist();
    events.emit('chapter:advanced', this.chapter());
    return true;
  }
  moveTimeline(kind, index, delta) {
    const key = kind === 'past' ? 'timelinePast' : 'timelinePresent';
    const next = index + delta;
    if (next < 0 || next >= this.state[key].length) return;
    [this.state[key][index], this.state[key][next]] = [this.state[key][next], this.state[key][index]];
    this.persist();
  }
  validateTimeline(kind) {
    const key = kind === 'past' ? 'timelinePast' : 'timelinePresent';
    const expected = TIMELINES[kind].map((item) => item.id);
    const ok = expected.every((id, index) => this.state[key][index] === id);
    if (ok) {
      this.state[kind === 'past' ? 'timelinePastComplete' : 'timelinePresentComplete'] = true;
      this.persist();
    }
    return ok;
  }
  useHint() { this.state.hints += 1; this.persist(); }
  accusation(payload) {
    const proof = new Set(payload.proof || []);
    const fullModernChain = ['e05','e13','e14','e15'].every((id) => proof.has(id));
    const oldCaseCorrect = payload.oldCase === 'accident-abandonment';
    let key = 'ten';
    if (payload.suspect === 'c06') key = 'eva';
    else if (payload.suspect === 'c09') key = 'inga';
    else if (payload.suspect === 'natalia') key = 'natalia';
    else if (payload.suspect === 'c01' && !oldCaseCorrect) key = 'newOnly';
    else if (payload.suspect === 'c01' && !fullModernChain) key = 'oldOnly';
    else if (payload.suspect === 'c01' && fullModernChain && oldCaseCorrect) {
      const complete = this.state.deductions.length === DEDUCTIONS.length && this.state.evidence.length === EVIDENCE.length && this.state.hints === 0 && this.state.falseAccusations === 0;
      key = complete ? 'perfect' : 'true';
    }
    if (!['perfect','true'].includes(key)) this.state.falseAccusations += 1;
    this.state.ending = { key, ...ENDINGS[key] };
    this.persist();
    return this.state.ending;
  }
}
