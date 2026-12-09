import { TIMELINES } from '../data/content.js';

const shuffledPast = ['p4','p1','p7','p3','p10','p2','p8','p5','p9','p6'];
const shuffledPresent = ['n4','n1','n8','n3','n6','n2','n10','n5','n9','n7'];

export function createState() {
  return {
    version: 1,
    started: false,
    startedAt: null,
    updatedAt: null,
    chapter: 1,
    view: 'case',
    evidence: [],
    leads: [],
    deductions: [],
    visualFindings: [],
    watchedVisuals: [],
    timelinePast: [...shuffledPast],
    timelinePresent: [...shuffledPresent],
    timelinePastComplete: false,
    timelinePresentComplete: false,
    hints: 0,
    falseAccusations: 0,
    ending: null,
  };
}

export function hydrateState(raw) {
  const clean = createState();
  if (!raw || raw.version !== clean.version) return clean;
  Object.assign(clean, raw);
  const validPast = new Set(TIMELINES.past.map((item) => item.id));
  const validPresent = new Set(TIMELINES.present.map((item) => item.id));
  if (clean.timelinePast.length !== validPast.size || clean.timelinePast.some((id) => !validPast.has(id))) clean.timelinePast = [...shuffledPast];
  if (clean.timelinePresent.length !== validPresent.size || clean.timelinePresent.some((id) => !validPresent.has(id))) clean.timelinePresent = [...shuffledPresent];
  return clean;
}
