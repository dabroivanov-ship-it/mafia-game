import { CHAPTERS, CHARACTERS, GAME, KEY_FIGURES, LOCATIONS } from '../data/game.js';
import { DEDUCTIONS, EVIDENCE, LEADS, MIRRORS, TIMELINES, VIDEO_CONFIG, VISUALS } from '../data/content.js';
import { CaseEngine } from '../engine/case-engine.js';
import { events } from '../engine/events.js';
import { loadState } from '../engine/save.js';

const root = document.querySelector('#game-app');
const engine = new CaseEngine(loadState());
let evidenceFilter = 'all';
let timelineKind = 'past';
let viewerTime = 0;
let viewerPlaying = false;
let viewerZoom = false;
let viewerScan = false;
let viewerInterval = null;
let activeVisual = null;
const VIDEO_FRAME_STEP = 1 / VIDEO_CONFIG.fps;

const navItems = [
  ['case','01','Дело'], ['evidence','02','Улики'], ['archive','03','Архив'], ['deductions','04','Дедукции'],
  ['timeline','05','Хронология'], ['people','06','Люди'], ['mirrors','07','Зеркала'],
];

const escapeHtml = (value='') => String(value).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const evidenceById = (id) => EVIDENCE.find((item) => item.id === id);
const deductionById = (id) => DEDUCTIONS.find((item) => item.id === id);
const characterById = (id) => [...CHARACTERS, ...KEY_FIGURES].find((item) => item.id === id);

function progressValue() {
  const chapter = engine.chapter();
  const complete = chapter.requirements.filter((id) => engine.has(id)).length;
  return Math.round((((engine.state.chapter - 1) + complete / chapter.requirements.length) / CHAPTERS.length) * 100);
}

function render() {
  stopViewer();
  if (!engine.state.started) return renderTitle();
  if (engine.state.ending) return renderEnding();
  const chapter = engine.chapter();
  root.innerHTML = `
    <div class="case-shell">
      <aside class="case-sidebar">
        <a class="case-brand" href="index.html"><strong>${GAME.title}</strong><span>${GAME.subtitle}</span></a>
        <nav class="case-nav" aria-label="Разделы дела">
          ${navItems.map(([id,num,label]) => `<button type="button" data-view="${id}" aria-current="${engine.state.view === id ? 'page' : 'false'}"><span>${num}</span><b>${label}</b></button>`).join('')}
        </nav>
        <div class="sidebar-progress">
          <div class="progress-label"><span>Раскрытие</span><b>${progressValue()}%</b></div>
          <div class="progress-track"><i style="width:${progressValue()}%"></i></div>
          <div class="sidebar-tools"><button class="icon-button" type="button" data-reset title="Начать заново" aria-label="Начать заново">↺</button><a class="icon-button" href="index.html" title="Лендинг" aria-label="Вернуться к описанию игры">↗</a></div>
        </div>
      </aside>
      <div class="case-workspace">
        <header class="case-topbar">
          <div class="chapter-marker"><span>Глава ${String(chapter.id).padStart(2,'0')} · ${chapter.time}</span><strong>${chapter.title}</strong></div>
          <div class="case-stats"><span class="stat-pill">Улики <b>${engine.state.evidence.length}</b></span><span class="stat-pill">Выводы <b>${engine.state.deductions.length}/${DEDUCTIONS.length}</b></span><span class="stat-pill">Подсказки <b>${engine.state.hints}</b></span></div>
        </header>
        <main id="game-main">${renderView()}</main>
      </div>
    </div>
    <div class="toast-stack" aria-live="assertive"></div>`;
}

function renderTitle() {
  const hasSave = Boolean(engine.state.startedAt);
  root.innerHTML = `
    <main class="title-screen" style="min-height:100svh;position:relative;display:grid;place-items:center;overflow:hidden;text-align:center">
      <img src="assets/images/hero-mirrors.webp" alt="Зал Белого зеркала" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.53">
      <div style="position:absolute;inset:0;background:radial-gradient(circle,rgba(7,11,18,.08),rgba(7,11,18,.9)),linear-gradient(0deg,#070b12,transparent 60%)"></div>
      <div style="position:relative;z-index:2;width:min(92%,760px);padding:40px">
        <p class="eyebrow">Дело Антона Зорина · MIRROR</p>
        <h1 style="margin:0;font:500 clamp(70px,15vw,150px)/.75 var(--serif);letter-spacing:-.06em;text-transform:uppercase"><span style="color:var(--gold-pale);font-style:italic">10</span> красоток</h1>
        <p style="margin:36px auto 28px;max-width:620px;font:500 clamp(23px,3.5vw,35px)/1.2 var(--serif)">Их было одиннадцать. Десять лет назад они договорились забыть одну.</p>
        <button class="button button-primary" type="button" data-start>${hasSave ? 'Продолжить дело' : 'Начать дело'}</button>
        <p style="margin-top:19px;color:var(--muted);font-size:10px">Звук не требуется · автосохранение · 90–120 минут</p>
      </div>
    </main>`;
}

function renderView() {
  switch (engine.state.view) {
    case 'evidence': return renderEvidence();
    case 'archive': return renderArchive();
    case 'deductions': return renderDeductions();
    case 'timeline': return renderTimeline();
    case 'people': return renderPeople();
    case 'mirrors': return renderMirrors();
    default: return renderCase();
  }
}

function viewHeading(kicker, title, text='') {
  return `<div class="view-heading"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1></div>${text ? `<p>${text}</p>` : ''}</div>`;
}

function requirementLabel(id) {
  if (id.startsWith('e')) return engine.has(id) ? evidenceById(id)?.title : 'Улика ещё не найдена';
  if (id.startsWith('d')) return deductionById(id)?.title || 'Дедукция';
  if (id === 'timelinePast') return 'Реконструировать старую ночь';
  if (id === 'timelinePresent') return 'Реконструировать сегодняшнюю ночь';
  return id;
}

function renderCase() {
  const chapter = engine.chapter();
  const leads = LEADS.filter((lead) => lead.chapter === chapter.id);
  const missing = engine.missingRequirements();
  return `<div class="view">
    ${viewHeading(`Дело / ${chapter.time}`, chapter.title, 'Следуйте за фактами. Старые материалы могут получить новый смысл после следующей главы.')}
    <section class="case-banner">
      <img src="${chapter.image}" alt="Сцена главы «${escapeHtml(chapter.title)}»">
      <div><p class="eyebrow">Глава ${String(chapter.id).padStart(2,'0')}</p><h2>${chapter.summary}</h2></div>
    </section>
    <div class="objectives" aria-label="Цели главы">${chapter.requirements.map((id) => `<span class="objective" data-complete="${engine.has(id)}"><i></i>${escapeHtml(requirementLabel(id))}</span>`).join('')}</div>
    <h2 class="section-title">Доступные направления</h2>
    <div class="lead-grid">${leads.map(renderLead).join('')}</div>
    <div class="chapter-gate">
      <p>${engine.canAdvance() ? (chapter.id === 12 ? 'Все цепочки готовы. Сформируйте обвинение на стеклянной площадке.' : 'Цели главы выполнены. Дело может двигаться дальше.') : `Не завершено: ${missing.length}. Исследуйте доступные направления и проверьте доску дедукций.`}</p>
      ${chapter.id < 12 ? `<button class="action-button primary" type="button" data-advance ${engine.canAdvance() ? '' : 'disabled'}>Перейти к главе ${chapter.id + 1}</button>` : `<button class="action-button" type="button" data-hint>Нужен ориентир</button>`}
    </div>
  </div>`;
}

function renderLead(lead) {
  const complete = engine.state.leads.includes(lead.id);
  return `<article class="lead-card" data-complete="${complete}"><span class="lead-type">${escapeHtml(LOCATIONS[lead.location])} · ${escapeHtml(lead.type)}</span><h3>${escapeHtml(lead.title)}</h3><p>${escapeHtml(lead.narrative)}</p><button class="action-button" type="button" data-lead="${lead.id}">${complete && !lead.visual && !lead.timeline && !lead.accusation ? 'Перечитать' : escapeHtml(lead.action)}</button></article>`;
}

function renderEvidence() {
  const found = EVIDENCE.filter((item) => engine.state.evidence.includes(item.id));
  const types = ['all', ...new Set(found.map((item) => item.type))];
  const shown = evidenceFilter === 'all' ? found : found.filter((item) => item.type === evidenceFilter);
  return `<div class="view">${viewHeading('Блокнот Зорина', 'Улики', 'Наблюдение сообщает, что вы увидели. Факт выдерживает сопоставление. Дедукция объясняет связь.')}
    <div class="filters">${types.map((type) => `<button class="filter-button" type="button" data-filter="${type}" aria-pressed="${evidenceFilter === type}">${type === 'all' ? 'Все материалы' : type}</button>`).join('')}</div>
    ${shown.length ? `<div class="evidence-grid">${shown.map((item) => `<article class="evidence-card"><span class="evidence-type">${escapeHtml(item.type)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p><span class="evidence-level">${escapeHtml(item.level)}</span></article>`).join('')}</div>` : `<div class="empty-state">В этой категории пока ничего нет.</div>`}
  </div>`;
}

function renderArchive() {
  return `<div class="view">${viewHeading('Визуальный архив', 'Стоп-кадр решает', 'Остановите запись в нужном интервале и включите область анализа. Новое знание может изменить смысл уже просмотренного кадра.')}
    <div class="archive-grid">${VISUALS.map((visual) => { const locked = visual.unlock > engine.state.chapter || (visual.id === 'va05' && !engine.state.timelinePastComplete); const count = visual.hotspots.filter((hotspot) => engine.state.visualFindings.includes(hotspot.id)).length; return `<article class="archive-card" data-locked="${locked}" ${locked ? '' : `data-visual="${visual.id}" tabindex="0" role="button"`}><img src="${visual.poster}" alt=""><div><span>${visual.id.toUpperCase()} · ${locked ? 'закрыто' : `${count}/${visual.hotspots.length || '—'} наблюдений`}</span><h3>${escapeHtml(visual.title)}</h3><p>${locked ? `Откроется в главе ${visual.unlock}` : escapeHtml(visual.note)}</p></div></article>`; }).join('')}</div>
  </div>`;
}

function renderPeople() {
  return `<div class="view">${viewHeading('Закрытый круг', 'Люди', 'Публичный образ — только первая версия. Открывайте досье повторно после новых зеркал и показаний.')}
    <h2 class="section-title">Десять участниц</h2>
    <div class="people-grid">${CHARACTERS.map((person) => { const mirror = MIRRORS.find((item) => item.owner === person.id); const exposed = engine.state.chapter >= mirror.chapter; return renderPersonCard(person, exposed ? (person.id === 'c01' && !engine.state.deductions.includes('d08') ? 'архив удалён' : 'секрет открыт') : 'публичный образ'); }).join('')}</div>
    <h2 class="section-title">Ключевые фигуры дела</h2>
    <div class="people-grid people-grid-key">${KEY_FIGURES.map((person) => renderPersonCard(person, person.status)).join('')}</div>
  </div>`;
}

function renderPersonCard(person, status) {
  return `<article class="person-card" role="button" tabindex="0" data-person="${person.id}"><div class="portrait-mark"><img src="${person.portrait}" alt="${escapeHtml(person.name)}" loading="lazy"><span>${person.initials}</span></div><h3>${escapeHtml(person.name)}</h3><p>${escapeHtml(person.role)}</p><span class="status">${escapeHtml(status)}</span></article>`;
}

function mirrorState(mirror) {
  if (engine.state.chapter < mirror.chapter) return 'white';
  if (mirror.id === 'm10' && !engine.state.deductions.includes('d08')) return 'dark';
  if (engine.state.chapter > mirror.chapter || (mirror.id === 'm10' && engine.state.deductions.includes('d08'))) return 'resolved';
  return 'red';
}

function renderMirrors() {
  return `<div class="view">${viewHeading('Зал разоблачений', 'Десять зеркал', 'Зеркала раскрывают тайны прошлого. Они не предсказывают жертв и не задают порядок убийств.')}
    <div class="mirror-grid">${MIRRORS.map((mirror) => { const person = characterById(mirror.owner); const state = mirrorState(mirror); const locked = state === 'white'; return `<article class="mirror-tile" data-state="${state}"><strong>${escapeHtml(person.name)}</strong><span>${state === 'white' ? 'ожидает' : state === 'dark' ? 'пакет удалён' : state === 'red' ? 'архив открыт' : 'осмыслено'}</span>${locked ? '<p>Поверхность пока ничего не показывает.</p>' : `<p>${escapeHtml(mirror.reveal)}</p>`}</article>`; }).join('')}</div>
  </div>`;
}

function renderDeductions() {
  const available = DEDUCTIONS.filter((item) => item.chapter <= engine.state.chapter);
  return `<div class="view">${viewHeading('Доска противоречий', 'Дедукции', 'Вывод открывается только тогда, когда обе опоры уже в блокноте. Неверная версия не отнимает прогресс.')}
    <div class="deduction-grid">${available.map((item) => { const ready = item.requires.every((id) => engine.has(id)); const resolved = engine.state.deductions.includes(item.id); return `<article class="deduction-card" data-locked="${!ready}" data-resolved="${resolved}"><span class="lead-type">${resolved ? 'Доказано' : `Глава ${item.chapter}`}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(resolved ? item.result : item.question)}</p><div class="requirements">${item.requires.map((id) => `<span data-ready="${engine.has(id)}">${escapeHtml(requirementLabel(id))}</span>`).join('')}</div>${resolved ? '' : `<select id="select-${item.id}" ${ready ? '' : 'disabled'} aria-label="Версия для дедукции ${escapeHtml(item.title)}"><option value="">Выберите вывод…</option>${item.options.map((option,index) => `<option value="${index}">${escapeHtml(option)}</option>`).join('')}</select><button class="action-button" type="button" data-deduce="${item.id}" ${ready ? '' : 'disabled'}>Проверить связь</button>`}</article>`; }).join('')}</div>
  </div>`;
}

function renderTimeline() {
  const unlockedPast = engine.state.chapter >= 9;
  const unlockedPresent = engine.state.chapter >= 12;
  if ((!unlockedPast && timelineKind === 'past') || (!unlockedPresent && timelineKind === 'present')) return `<div class="view">${viewHeading('Реконструкция', 'Две ночи')}<div class="empty-state">Хронология откроется, когда появится достаточно точных временных опор.</div></div>`;
  const stateKey = timelineKind === 'past' ? 'timelinePast' : 'timelinePresent';
  const completeKey = timelineKind === 'past' ? 'timelinePastComplete' : 'timelinePresentComplete';
  const source = TIMELINES[timelineKind];
  const ordered = engine.state[stateKey].map((id) => source.find((item) => item.id === id));
  return `<div class="view">${viewHeading('Реконструкция', 'Две ночи', 'Перемещайте события стрелками. Времена станут видны только после правильной сборки.')}
    <div class="timeline-tabs"><button class="filter-button" type="button" data-timeline-kind="past" aria-pressed="${timelineKind === 'past'}" ${unlockedPast ? '' : 'disabled'}>10 лет назад</button><button class="filter-button" type="button" data-timeline-kind="present" aria-pressed="${timelineKind === 'present'}" ${unlockedPresent ? '' : 'disabled'}>Сегодня</button></div>
    <div class="timeline-list">${ordered.map((item,index) => `<article class="timeline-event"><span>${engine.state[completeKey] ? item.time : String(index + 1).padStart(2,'0')}</span><h3>${escapeHtml(item.text)}</h3><div class="timeline-controls"><button type="button" data-move="-1" data-kind="${timelineKind}" data-index="${index}" aria-label="Переместить выше" ${index === 0 || engine.state[completeKey] ? 'disabled' : ''}>↑</button><button type="button" data-move="1" data-kind="${timelineKind}" data-index="${index}" aria-label="Переместить ниже" ${index === ordered.length - 1 || engine.state[completeKey] ? 'disabled' : ''}>↓</button></div></article>`).join('')}</div>
    <div class="timeline-actions"><button class="action-button primary" type="button" data-validate-timeline="${timelineKind}" ${engine.state[completeKey] ? 'disabled' : ''}>${engine.state[completeKey] ? 'Хронология доказана' : 'Проверить порядок'}</button><button class="action-button" type="button" data-timeline-hint="${timelineKind}" ${engine.state[completeKey] ? 'disabled' : ''}>Открыть одну опору</button></div>
  </div>`;
}

function renderEnding() {
  const ending = engine.state.ending;
  root.innerHTML = `<main class="ending-screen"><div class="ending-card"><p class="rank">${escapeHtml(ending.rank)}</p><h1>${escapeHtml(ending.title)}</h1><p class="ending-summary">${escapeHtml(ending.text)}</p><div class="ending-stats"><div><b>${engine.state.evidence.length}/${EVIDENCE.length}</b><span>улик</span></div><div><b>${engine.state.deductions.length}/${DEDUCTIONS.length}</b><span>выводов</span></div><div><b>${engine.state.hints}</b><span>подсказок</span></div><div><b>${engine.state.falseAccusations}</b><span>ошибок</span></div></div><blockquote>«Они называли себя десятью потому, что одиннадцатую было удобнее забыть. Но человек не перестаёт существовать только потому, что его вырезали из фотографии».</blockquote><section class="ending-thanks" aria-labelledby="ending-thanks-title"><p class="eyebrow">Дело закрыто</p><h2 id="ending-thanks-title">Спасибо за расследование</h2><p>Спасибо, что прошли игру до конца. Новые детективные игры и истории публикуются в группе Dramtezi во ВКонтакте — подписывайтесь, чтобы не пропустить следующее дело.</p><a class="button button-vk" href="https://vk.ru/dramtezidetectiv" target="_blank" rel="noopener noreferrer">Подписаться во ВКонтакте</a></section><div class="ending-actions"><button class="button button-primary" type="button" data-reset>Новое расследование</button><a class="button button-ghost" href="index.html">На страницу игры</a></div></div></main>`;
}

function openModal(title, body, wide=false) {
  closeModal();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal-backdrop" data-modal-backdrop><section class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${escapeHtml(title)}</h2><button class="icon-button" type="button" data-close-modal aria-label="Закрыть">×</button></header><div class="modal-body">${body}</div></section></div>`);
  document.querySelector('[data-close-modal]')?.focus();
}

function closeModal() { stopViewer(); document.querySelector('[data-modal-backdrop]')?.remove(); }

function openLead(lead) {
  engine.completeLead(lead.id);
  if (lead.visual) return openVisual(lead.visual);
  if (lead.timeline) { timelineKind = lead.timeline; engine.setView('timeline'); render(); return; }
  if (lead.accusation) {
    if (!engine.canAdvance()) return toast('Цепочка не готова','Сначала завершите реконструкцию и финальную дедукцию.');
    return openAccusation();
  }
  const added = engine.discoverEvidence(lead.yields || []);
  openModal(lead.title, `<p class="eyebrow">${escapeHtml(LOCATIONS[lead.location])} · ${escapeHtml(lead.type)}</p><p class="narrative">${escapeHtml(lead.narrative)}</p>${lead.result ? `<div class="found-note">${escapeHtml(lead.result)}</div>` : ''}${added.map((item) => `<p><strong>${escapeHtml(item.title)}</strong><br>${escapeHtml(item.description)}</p>`).join('')}`);
  renderBehindModal();
}

function renderBehindModal() {
  const modal = document.querySelector('[data-modal-backdrop]');
  if (!modal) return render();
  modal.remove();
  render();
  document.body.append(modal);
}

function openPerson(id) {
  const person = characterById(id);
  const mirror = MIRRORS.find((item) => item.owner === id);
  const exposed = mirror ? engine.state.chapter >= mirror.chapter : true;
  const dossier = mirror ? (exposed ? mirror.reveal : 'В блокноте пока только публичная биография. Вернитесь после нового зеркала или противоречия.') : person.public;
  openModal(person.name, `<div class="profile-panel"><img src="${person.portrait}" alt="${escapeHtml(person.name)}"><div><p class="eyebrow">${escapeHtml(person.role)}</p><p class="narrative">${escapeHtml(person.public)}</p><h3 class="section-title">Состояние досье</h3><p>${escapeHtml(dossier)}</p></div></div>`);
}

function openVisual(id) {
  const visual = VISUALS.find((item) => item.id === id);
  if (!visual || visual.unlock > engine.state.chapter || (id === 'va05' && !engine.state.timelinePastComplete)) return;
  activeVisual = visual;
  viewerTime = 0;
  viewerPlaying = false;
  viewerZoom = false;
  viewerScan = false;
  engine.markVisual(id);
  renderVideoModal();
}

function renderVideoModal() {
  const visual = activeVisual;
  const findings = visual.hotspots.filter((spot) => engine.state.visualFindings.includes(spot.id));
  const isVideo = Boolean(visual.video);
  const media = isVideo
    ? `<video id="evidence-video" width="${VIDEO_CONFIG.width}" height="${VIDEO_CONFIG.height}" poster="${visual.poster}" muted playsinline preload="metadata"><source src="${visual.video}" type="video/mp4"></video>`
    : `<img src="${visual.poster}" alt="${escapeHtml(visual.title)}" width="${VIDEO_CONFIG.width}" height="${VIDEO_CONFIG.height}">`;
  const controls = isVideo
    ? `<div class="video-controls"><button class="action-button" type="button" data-video-play>${viewerPlaying ? 'Пауза' : 'Воспроизвести'}</button><input type="range" data-video-range min="0" max="${visual.duration}" step="${VIDEO_FRAME_STEP}" value="${viewerTime}" aria-label="Таймлайн видео"><span class="timecode" data-timecode>${viewerTime.toFixed(2)} / ${visual.duration}.00</span></div><div class="video-buttons"><button type="button" data-frame="-${VIDEO_FRAME_STEP}">− 1 кадр</button><button type="button" data-frame="${VIDEO_FRAME_STEP}">+ 1 кадр</button><button type="button" data-scan>${viewerScan ? 'Область анализа включена' : 'Показать область анализа'}</button><button type="button" data-zoom>${viewerZoom ? 'Сбросить зум' : 'Увеличить'}</button></div>`
    : `<div class="static-visual-controls"><p>${escapeHtml(visual.note)}</p><div class="video-buttons">${visual.hotspots.length ? `<button type="button" data-scan>${viewerScan ? 'Область анализа включена' : 'Показать область анализа'}</button>` : ''}<button type="button" data-zoom>${viewerZoom ? 'Сбросить зум' : 'Увеличить'}</button></div></div>`;
  const emptyFinding = visual.hotspots.length
    ? (isVideo ? 'Наблюдений пока нет. Поставьте запись на паузу в значимом интервале.' : 'Наблюдений пока нет. Включите область анализа и исследуйте отмеченную деталь.')
    : 'Реконструкция добавлена в визуальный архив. Дополнительных скрытых областей здесь нет.';
  openModal(visual.title, `<p class="eyebrow">${visual.id.toUpperCase()} · ${isVideo ? 'видео' : 'стоп-кадр'}</p><div class="video-stage" data-video-stage data-zoom="${viewerZoom}">${media}<div data-hotspots></div></div>${controls}<div class="video-findings">${findings.length ? findings.map((spot) => `<div>Найдено: ${escapeHtml(spot.label)}</div>`).join('') : `<div>${emptyFinding}</div>`}</div>`, true);
  activeVisual = visual;
  updateVideoUI();
}

function updateVideoUI() {
  if (!activeVisual) return;
  const range = document.querySelector('[data-video-range]');
  const timecode = document.querySelector('[data-timecode]');
  const stage = document.querySelector('[data-video-stage]');
  const play = document.querySelector('[data-video-play]');
  if (range) range.value = viewerTime;
  if (timecode) timecode.textContent = `${viewerTime.toFixed(2)} / ${activeVisual.duration}.00`;
  if (stage) stage.dataset.zoom = String(viewerZoom);
  if (play) play.textContent = viewerPlaying ? 'Пауза' : 'Воспроизвести';
  const hotspotRoot = document.querySelector('[data-hotspots]');
  if (hotspotRoot) {
    const spots = activeVisual.hotspots.filter((spot) => viewerScan && !viewerPlaying && (!activeVisual.video || (viewerTime >= spot.from && viewerTime <= spot.to)) && !engine.state.visualFindings.includes(spot.id));
    hotspotRoot.innerHTML = spots.map((spot) => `<button class="hotspot" type="button" data-hotspot="${spot.id}" style="left:calc(${spot.x}% - 24px);top:calc(${spot.y}% - 24px)" aria-label="Исследовать отмеченную область: ${escapeHtml(spot.label)}"></button>`).join('');
  }
}

function toggleViewer() {
  if (!activeVisual?.video) return;
  viewerPlaying = !viewerPlaying;
  viewerScan = false;
  const video = document.querySelector('#evidence-video');
  if (viewerPlaying) {
    video?.play().catch(() => {});
    viewerInterval = window.setInterval(() => {
      viewerTime += .08;
      if (viewerTime >= activeVisual.duration) { viewerTime = 0; viewerPlaying = false; stopViewer(false); }
      updateVideoUI();
    }, 80);
  } else { video?.pause(); stopViewer(false); }
  updateVideoUI();
}

function stopViewer(clear=true) {
  if (viewerInterval) window.clearInterval(viewerInterval);
  viewerInterval = null;
  if (clear) { viewerPlaying = false; activeVisual = null; }
}

function seekViewer(deltaOrValue, absolute=false) {
  if (!activeVisual?.video) return;
  viewerPlaying = false;
  stopViewer(false);
  viewerTime = Math.max(0, Math.min(activeVisual.duration, absolute ? Number(deltaOrValue) : viewerTime + Number(deltaOrValue)));
  const video = document.querySelector('#evidence-video');
  if (video && Number.isFinite(video.duration)) video.currentTime = viewerTime;
  updateVideoUI();
}

function findHotspot(id) {
  if (!activeVisual) return;
  const spot = activeVisual.hotspots.find((item) => item.id === id);
  if (!spot) return;
  engine.markFinding(spot.id, spot.yields);
  toast('Наблюдение добавлено', spot.label);
  renderVideoModal();
}

function openAccusation() {
  const suspects = [...CHARACTERS.map((person) => `<option value="${person.id}">${escapeHtml(person.name)}</option>`), '<option value="natalia">Наталья Белова</option>'].join('');
  const proofOptions = ['e05','e13','e14','e15','e18'].map((id) => { const item = evidenceById(id); return `<label style="display:flex;grid-template-columns:auto 1fr;align-items:start;gap:10px"><input type="checkbox" name="proof" value="${id}"><span><strong style="color:var(--ivory)">${escapeHtml(item.title)}</strong><br>${escapeHtml(item.description)}</span></label>`; }).join('');
  openModal('Финальное обвинение', `<form class="accusation-form" data-accusation><label>Кого вы обвиняете?<select name="suspect" required><option value="">Выберите человека…</option>${suspects}</select></label><label>Как точнее всего описать старую смерть Ники?<select name="oldCase" required><option value="">Выберите вывод…</option><option value="planned">Заранее спланированное убийство на площадке</option><option value="accident-abandonment">Трагический срыв ограждения и сознательный отказ вызвать помощь</option><option value="unrelated">Случайность, не связанная с группой</option></select></label><fieldset style="border:0;padding:0;margin:0;display:grid;gap:9px"><legend style="margin-bottom:11px;color:var(--muted);font-size:10px">Выберите полную современную цепочку (четыре опоры)</legend>${proofOptions}</fieldset><button class="action-button primary" type="submit">Предъявить обвинение</button></form>`, true);
}

function toast(title, message) {
  let stack = document.querySelector('.toast-stack');
  if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; document.body.append(stack); }
  const item = document.createElement('div');
  item.className = 'toast';
  item.innerHTML = `<strong>${escapeHtml(title)}</strong>${escapeHtml(message)}`;
  stack.append(item);
  window.setTimeout(() => item.remove(), 3800);
}

function hintForCurrentChapter() {
  const missing = engine.missingRequirements()[0];
  if (!missing) return 'Все требования выполнены.';
  if (missing === 'timelinePast' || missing === 'timelinePresent') return 'Откройте «Хронологию» и сравнивайте события по уже найденным временам.';
  if (missing.startsWith('d')) return `Откройте «Дедукции»: готова или почти готова карточка «${deductionById(missing).title}».`;
  const lead = LEADS.find((item) => item.chapter === engine.state.chapter && ((item.yields || []).includes(missing) || (item.visual && VISUALS.find((v) => v.id === item.visual)?.hotspots.some((spot) => spot.yields === missing))));
  return lead ? `Проверьте направление «${lead.title}» в ${LOCATIONS[lead.location].toLowerCase()}.` : 'Пересмотрите найденные материалы и сопоставьте их на доске дедукций.';
}

root.addEventListener('click', (event) => {
  const target = event.target.closest('button, [role="button"]');
  if (!target) return;
  if (target.matches('[data-start]')) { engine.start(); render(); }
  else if (target.matches('[data-view]')) { engine.setView(target.dataset.view); render(); }
  else if (target.matches('[data-reset]')) { if (window.confirm('Удалить сохранение и начать дело заново?')) { engine.reset(); render(); } }
  else if (target.matches('[data-lead]')) openLead(LEADS.find((lead) => lead.id === target.dataset.lead));
  else if (target.matches('[data-advance]')) { if (engine.advance()) { render(); toast('Новая глава', engine.chapter().title); } }
  else if (target.matches('[data-filter]')) { evidenceFilter = target.dataset.filter; render(); }
  else if (target.matches('[data-visual]')) openVisual(target.dataset.visual);
  else if (target.matches('[data-person]')) openPerson(target.dataset.person);
  else if (target.matches('[data-deduce]')) {
    const id = target.dataset.deduce;
    const selected = document.querySelector(`#select-${id}`)?.value;
    const result = engine.resolveDeduction(id, selected);
    toast(result.ok ? 'Дедукция доказана' : 'Связь не выдерживает проверку', result.message);
    if (result.ok) render();
  }
  else if (target.matches('[data-timeline-kind]')) { timelineKind = target.dataset.timelineKind; render(); }
  else if (target.matches('[data-move]')) { engine.moveTimeline(target.dataset.kind, Number(target.dataset.index), Number(target.dataset.move)); render(); }
  else if (target.matches('[data-validate-timeline]')) { const ok = engine.validateTimeline(target.dataset.validateTimeline); toast(ok ? 'Хронология восстановлена' : 'Порядок не сходится', ok ? 'Все временные опоры согласованы.' : 'По крайней мере одно событие стоит не на своём месте.'); render(); }
  else if (target.matches('[data-timeline-hint]')) { engine.useHint(); const kind = target.dataset.timelineHint; const source = TIMELINES[kind]; const key = kind === 'past' ? 'timelinePast' : 'timelinePresent'; const firstWrong = engine.state[key].findIndex((id,index) => id !== source[index].id); toast('Открыта временная опора', firstWrong >= 0 ? `На позиции ${firstWrong + 1} должно быть событие: «${source[firstWrong].text}».` : 'Порядок уже верный — осталось проверить.'); }
  else if (target.matches('[data-hint]')) { engine.useHint(); toast('Ориентир Зорина', hintForCurrentChapter()); }
});

document.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.matches('[data-close-modal]')) closeModal();
  else if (target.matches('[data-video-play]')) toggleViewer();
  else if (target.matches('[data-frame]')) seekViewer(target.dataset.frame);
  else if (target.matches('[data-scan]') && activeVisual) { viewerPlaying = false; stopViewer(false); viewerScan = true; updateVideoUI(); const found = activeVisual.hotspots.some((spot) => (!activeVisual.video || (viewerTime >= spot.from && viewerTime <= spot.to)) && !engine.state.visualFindings.includes(spot.id)); if (!found) toast('Кадр чист', activeVisual.video ? 'В этом интервале новых наблюдений нет.' : 'Новых наблюдений в этом стоп-кадре нет.'); }
  else if (target.matches('[data-zoom]')) { viewerZoom = !viewerZoom; updateVideoUI(); }
  else if (target.matches('[data-hotspot]')) findHotspot(target.dataset.hotspot);
});

const handleVideoRange = (event) => { if (event.target.matches('[data-video-range]')) seekViewer(event.target.value, true); };
document.addEventListener('input', handleVideoRange);
document.addEventListener('change', handleVideoRange);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-visual], [data-person]')) { event.preventDefault(); event.target.click(); }
});
document.addEventListener('click', (event) => { if (event.target.matches('[data-modal-backdrop]')) closeModal(); });
document.addEventListener('submit', (event) => {
  if (!event.target.matches('[data-accusation]')) return;
  event.preventDefault();
  const form = new FormData(event.target);
  const ending = engine.accusation({ suspect: form.get('suspect'), oldCase: form.get('oldCase'), proof: form.getAll('proof') });
  closeModal();
  render();
  toast('Дело закрыто', ending.title);
});

events.on('evidence:added', (items) => { if (items.length) toast('Новая улика', items.map((item) => item.title).join(' · ')); });

render();
