import { movementInstruction, cleanNames } from "./coach-core.mjs";

// Position data. `angle` is measured from the batter, clockwise, with 0 = straight behind (keeper)
// and 180 = straight down the pitch (bowler), for a right-handed batter. Clock-face cues are
// worked out from the same numbers that place each marker, so the words always match the map.
// The list runs clockwise from the keeper, so the guide, the position index and keyboard travel
// all walk around the field in the same order the coach summary reads out. Angles follow a
// standard field (close catchers are drawn a little further out than scale so their dots don't overlap;
// angles, and so the spoken clock cues, are unchanged): slips and leg slip sit tight to the keeper, fine leg is fine of square leg,
// silly point and short leg sit in front of square, and the bowler marker sits on the far stumps.
const positions = [
  { id: 'wk', name: 'Wicket-Keeper', label: 'Keeper', labelSide: 'above', angle: 0, dist: 58, zone: 'close', side: 'Behind', desc: 'Stands behind the stumps with gloves on. Takes the ball after it passes the batter, and catches edges.', tactics: 'The main catching position for edges. Also finishes run-outs at the keeper’s end.' },
  { id: 'leg-slip', name: 'Leg Slip', labelSide: 'leg', angle: 15, dist: 74, zone: 'close', side: 'Leg', desc: 'Next to the keeper on the leg side, mirroring first slip. Catches glances and paddle shots that deflect fine.', tactics: 'Used most against spin bowlers and for leg-side deflections.' },
  { id: 'fine-leg', name: 'Fine Leg', angle: 30, dist: 195, zone: 'outfield', side: 'Leg', desc: 'Deep on the boundary behind square on the leg side, fine of square leg. Stops glances and hooks reaching the rope.', tactics: 'Covers the fine leg boundary; a busy spot for top-edged hooks.' },
  { id: 'square-leg', name: 'Square Leg', angle: 90, dist: 120, zone: 'infield', side: 'Leg', desc: 'Square of the batter on the leg side, level with the crease. Stops sweeps, pulls and glances off the hips.', tactics: 'Saves singles and catches square shots hit in the air.' },
  { id: 'deep-square-leg', name: 'Deep Square Leg', angle: 90, dist: 200, zone: 'outfield', side: 'Leg', desc: 'On the leg-side boundary, square of the batter. Catches top-edged hooks and sweeps.', tactics: 'Boundary cover for the square leg region.' },
  { id: 'short-leg', name: 'Short Leg', angle: 110, dist: 35, zone: 'close', side: 'Leg', desc: 'Very close to the batter on the leg side, in front of square, wearing a helmet. Catches bat-pad deflections.', tactics: 'Close catching against spin and short bowling; needs fast reflexes.' },
  { id: 'mid-wicket', name: 'Mid-Wicket', angle: 125, dist: 120, zone: 'infield', side: 'Leg', desc: 'In front of square on the leg side, between square leg and mid-on. Stops pulls, flicks and on-drives.', tactics: 'A busy run-saving spot; cuts off the pull shot.' },
  { id: 'deep-mid-wicket', name: 'Deep Mid-Wicket', angle: 125, dist: 200, zone: 'outfield', side: 'Leg', desc: 'Deep on the leg-side boundary where pull shots and slog sweeps land.', tactics: 'A common boundary catching zone in short-format cricket.' },
  { id: 'mid-on', name: 'Mid-On', angle: 165, dist: 120, zone: 'infield', side: 'Leg', desc: 'In front of the wicket on the leg side, wide of the bowler. Stops straight on-drives.', tactics: 'Saves straight singles and backs up run-outs at the bowler’s end.' },
  { id: 'long-on', name: 'Long-On', angle: 165, dist: 200, zone: 'outfield', side: 'Leg', desc: 'Straight down the ground on the leg-side boundary. Catches lofted straight hits.', tactics: 'Boundary cover for big straight shots to the leg side.' },
  { id: 'bowler', name: 'Bowler', angle: 180, dist: 85, zone: 'infield', side: 'Straight', desc: 'Bowls from the far stumps, then fields straight returns in the follow-through.', tactics: 'Takes caught-and-bowled chances and backs up the stumps for run-outs.' },
  { id: 'mid-off', name: 'Mid-Off', angle: 195, dist: 120, zone: 'infield', side: 'Off', desc: 'In front of the wicket on the off side, wide of the bowler. Stops straight drives.', tactics: 'Saves straight singles and backs up run-outs at the bowler’s end.' },
  { id: 'long-off', name: 'Long-Off', angle: 195, dist: 200, zone: 'outfield', side: 'Off', desc: 'Straight down the ground on the off-side boundary. Catches lofted straight hits over the bowler.', tactics: 'Boundary cover for big straight shots to the off side.' },
  { id: 'extra-cover', name: 'Extra Cover', labelSide: 'above', labelNudge: 8, angle: 215, dist: 120, zone: 'infield', side: 'Off', desc: 'In front of square on the off side, between cover and mid-off. Cuts off firm drives.', tactics: 'Plugs the gap between cover and mid-off.' },
  { id: 'cover', name: 'Cover', angle: 235, dist: 120, zone: 'infield', side: 'Off', desc: 'In front of square on the off side, between extra cover and point. Fields drives through the covers.', tactics: 'Stops the cover drive and creates run-out chances.' },
  { id: 'deep-cover', name: 'Deep Cover', angle: 235, dist: 200, zone: 'outfield', side: 'Off', desc: 'Deep on the boundary in the covers. Stops lofted drives reaching the rope.', tactics: 'Boundary sweeper for the cover region.' },
  { id: 'silly-point', name: 'Silly Point', angle: 250, dist: 35, zone: 'close', side: 'Off', desc: 'Very close to the batter on the off side, in front of square, wearing a helmet. Catches bat-pad deflections.', tactics: 'Close catching against spin bowling; needs fast reflexes.' },
  { id: 'point', name: 'Point', angle: 270, dist: 120, zone: 'infield', side: 'Off', desc: 'Square of the batter on the off side, level with the crease. Stops square cuts and back-foot punches.', tactics: 'Usually a sharp fielder; saves quick singles.' },
  { id: 'deep-point', name: 'Deep Point', angle: 270, dist: 200, zone: 'outfield', side: 'Off', desc: 'On the off-side boundary, square of the batter. Stops square cuts reaching the rope.', tactics: 'Boundary cover for the point region.' },
  { id: 'gully', name: 'Gully', labelSide: 'off', angle: 298, dist: 80, zone: 'close', side: 'Off', desc: 'Behind square on the off side, between the slips and point. Catches deflections from cuts and defensive shots.', tactics: 'Catches airborne edges that fly between slips and point.' },
  { id: 'third-man', name: 'Third Man', angle: 315, dist: 195, zone: 'outfield', side: 'Off', desc: 'Deep on the boundary behind square on the off side, behind the slips and gully. Stops edges and guided shots reaching the rope.', tactics: 'Saves boundaries from fine edges and late cuts.' },
  { id: 'slip2', name: '2nd Slip', labelSide: 'off', angle: 328, dist: 80, zone: 'close', side: 'Off', desc: 'Next to first slip, a little wider from the keeper. Catches thicker edges.', tactics: 'Attacking catching position, used most with a new ball.' },
  { id: 'slip1', name: '1st Slip', labelNudge: -8, angle: 342, dist: 68, zone: 'close', side: 'Off', desc: 'Next to the keeper on the off side, first in the slip cordon. Catches fine edges off the bat.', tactics: 'Catches fast edges nicked off the outside edge.' }
];

// Coach's field: keeper and bowler are always in; the coach places up to 9 more.
const FIXED_IDS = ['wk', 'bowler'];
const MAX_FIELDERS = 9;
const presets = {
  'new-ball': { name: 'New-ball attack', ids: ['slip1', 'slip2', 'gully', 'point', 'cover', 'mid-off', 'mid-on', 'square-leg', 'fine-leg'] },
  'spin': { name: 'Spin attack', ids: ['slip1', 'silly-point', 'short-leg', 'point', 'cover', 'mid-off', 'mid-on', 'mid-wicket', 'deep-square-leg'] },
  'one-day': { name: 'Defensive one-day', ids: ['point', 'cover', 'mid-off', 'mid-on', 'mid-wicket', 'third-man', 'deep-cover', 'deep-mid-wicket', 'fine-leg'] },
  'boundary': { name: 'Boundary riders', ids: ['point', 'third-man', 'deep-point', 'deep-cover', 'long-off', 'long-on', 'deep-mid-wicket', 'deep-square-leg', 'fine-leg'] }
};
const SAVED_KEY = 'cflt-saved-fields';
const SHORTCUT_KEY = 'cflt-shortcuts';

const state = {
  selected: 0, mode: 'guide', speech: false, rightHanded: true, filter: 'all',
  quizIndex: 0, quizAnswered: false, score: 0, quizPool: [], quizLabel: 'all positions',
  field: new Set(), fieldName: '', onlyMyField: false, shortcuts: true,
  custom: {}, quizFromField: false, zoom: false, names: Object.create(null), change: null, undo: null, playerView: false
};

const $ = (selector) => document.querySelector(selector);
const els = {
  markersGroup: $('#markers-group'), list: $('#position-list'), title: $('#position-title'), description: $('#position-description'), cue: $('#position-cue'), number: $('#position-number'), progress: $('#progress-label'), live: $('#live-region'),
  speechToggle: $('#speech-toggle'), speechLabel: $('#speech-toggle .icon-button__state'), speakButton: $('#speak-button'), speakLabel: $('#speak-label'), previous: $('#previous-button'), next: $('#next-button'),
  tabs: { guide: $('#guide-tab'), quiz: $('#quiz-tab'), coach: $('#coach-tab') }, panels: { guide: $('#guide-panel'), quiz: $('#quiz-panel'), coach: $('#coach-builder') },
  quizNumber: $('#quiz-number'), quizQuestion: $('#quiz-question'), quizScope: $('#quiz-scope'), quizOptions: $('#quiz-options'), quizFeedback: $('#quiz-feedback'), quizSpeak: $('#quiz-speak-button'), nextQuiz: $('#next-quiz-button'), restartQuiz: $('#restart-quiz-button'),
  coachStatus: $('#coach-status-label'), handButton: $('#toggle-hand'), contrastButton: $('#toggle-contrast'), zoneFilter: $('#zone-filter'), orientationChip: $('#orientation-chip'), offLabel: $('#svg-off-label'), legLabel: $('#svg-leg-label'), positionCount: $('#position-count'), listHint: $('#position-list-hint'),
  fieldNameInput: $('#field-name'), presetSelect: $('#field-preset'), fieldCount: $('#field-count'), fieldSummary: $('#field-summary'), onlyMine: $('#only-my-field'),
  hearField: $('#hear-field'), quizField: $('#quiz-field'), saveField: $('#save-field'), shareField: $('#share-field'), downloadField: $('#download-field'), clearField: $('#clear-field'),
  shareOutput: $('#share-output'), shareLink: $('#share-link'), savedList: $('#saved-fields'), shortcutToggle: $('#shortcut-toggle'),
  svg: $('#cricket-svg'), zoomButton: $('#toggle-zoom'), moveSelect: $('#move-select'), moveStatus: $('#move-status'), moveReset: $('#move-reset')
};

// ---------- Geometry and spoken cues ----------
const byId = (id) => positions.findIndex((position) => position.id === id);
// A coach can move a fielder in their own field. Moves only apply to the coach's field
// (coach view, and a quiz started from that field); the guide always shows standard spots.
function customOf(position) {
  if (isFixed(position) || !state.field.has(position.id)) return null;
  if (state.mode !== 'coach' && !(state.mode === 'quiz' && state.quizFromField)) return null;
  return state.custom[position.id] || null;
}
function angleOf(position) { return customOf(position)?.angle ?? position.angle; }
function distOf(position) { return customOf(position)?.dist ?? position.dist; }
function zoneOf(position) { const c = customOf(position); if (!c) return position.zone; return c.dist <= 100 ? 'close' : c.dist <= 150 ? 'infield' : 'outfield'; }
function sideOf(position) {
  const c = customOf(position); if (!c) return position.side;
  const a = c.angle; if (a < 8 || a > 352) return 'Behind'; if (Math.abs(a - 180) < 8) return 'Straight';
  return a < 180 ? 'Leg' : 'Off';
}
function nameOf(position) {
  const custom = customOf(position);
  if (!custom) return position.name;
  const standard = positions.find(p => p.angle === custom.angle && p.dist === custom.dist && !isFixed(p));
  return standard ? standard.name : `Custom position (from ${position.name})`;
}
function toScreen(angle) { let a = (angle + 180) % 360; if (!state.rightHanded) a = (360 - a) % 360; return a; }
function fromScreen(screen) { let a = ((screen % 360) + 360) % 360; if (!state.rightHanded) a = (360 - a) % 360; return Math.round((a - 180 + 360) % 360); }
function screenAngle(position) { return toScreen(angleOf(position)); }
function getCoordinates(position) { const radians = screenAngle(position) * Math.PI / 180; const dist = distOf(position); return { x: dist * Math.sin(radians), y: -dist * Math.cos(radians) }; }
function clockText(position) {
  const rounded = Math.round((screenAngle(position) / 30) * 2) / 2;
  let hour = Math.floor(rounded) % 12; if (hour === 0) hour = 12;
  return rounded % 1 ? `half past ${hour}` : `${hour} o’clock`;
}
// A position's side never changes with handedness: point is always on the off side. Only where it sits on the map mirrors.
function sideText(position) { const side = sideOf(position); return side === 'Straight' || side === 'Behind' ? side : `${side} side`; }
function depthText(position) { const zone = zoneOf(position); return zone === 'close' ? 'Short depth, close catching' : zone === 'infield' ? 'Mid depth, inside the inner circle' : 'Deep depth, near the boundary'; }
function positionText(index) { const position = positions[index]; return `${position.name}. ${clockText(position)}, ${sideText(position).toLowerCase()}. ${depthText(position)}. ${position.desc} ${position.tactics}`; }
function batterText() { return `${state.rightHanded ? 'right' : 'left'}-handed batter`; }

// ---------- Coach communication ----------
function playerName(position) { return state.names[position.id] || position.name; }
function snapshotPosition(position) {
  const angle = screenAngle(position), dist = distOf(position);
  const standard = positions.find(p => toScreen(p.angle) === angle && p.dist === dist);
  return { angle, dist, depth: depthText(position).toLowerCase(), position: standard?.name || '' };
}
function snapshotField() { return { ids: [...state.field], name: state.fieldName, custom: structuredClone(state.custom), names: { ...state.names }, rightHanded: state.rightHanded }; }
function beginFieldEdit() { state.undo = snapshotField(); state.change = null; $('#coach-note').value = ''; $('#instruction-copy').hidden = true; }
function recordMovement(position, before) {
  const after = snapshotPosition(position);
  if (before.angle === after.angle && before.dist === after.dist) return;
  state.change = { id: position.id, before, after };
}
function changeInstruction() {
  if (!state.change) return '';
  return movementInstruction(playerName(positions[byId(state.change.id)]), state.change.before, state.change.after, $('#coach-note').value);
}
function renderCommunication() {
  const picker = $('#assignment-position'); const previous = picker.value;
  const assigned = clockwiseFromKeeper(fieldIndices()).map(i => positions[i]);
  picker.replaceChildren(...assigned.map(p => new Option(p.name, p.id)));
  if (assigned.some(p => p.id === previous)) picker.value = previous;
  $('#assignment-name').value = state.names[picker.value] || '';
  $('#change-text').textContent = changeInstruction() || 'Move a fielder to generate an instruction.';
  $('#hear-change').disabled = $('#copy-change').disabled = !state.change;
  $('#undo-field').disabled = !state.undo;
  $('#move-to-position-button').disabled = !state.field.size;
}
function drawChange() {
  const old = $('#movement-overlay'); if (old) old.remove();
  if (state.mode !== 'coach' || !state.change || state.playerView) return;
  const point = p => ({ x:p.dist*Math.sin(p.angle*Math.PI/180), y:-p.dist*Math.cos(p.angle*Math.PI/180) });
  const a = point(state.change.before), b = point(state.change.after);
  const g = createSvgElement('g', { id:'movement-overlay', 'aria-hidden':'true', 'pointer-events':'none' });
  g.append(createSvgElement('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#facc15','stroke-width':3,'stroke-dasharray':'5 3'}),createSvgElement('circle',{cx:a.x,cy:a.y,r:9,fill:'none',stroke:'#fff','stroke-width':2,'stroke-dasharray':'3 3'}));
  els.markersGroup.prepend(g);
}
function setPlayerView(on) {
  state.playerView = on;
  if (on) { state.filter = 'all'; els.zoneFilter.value = 'all'; }
  els.handButton.disabled = on;
  $('#player-view-toggle').setAttribute('aria-pressed', String(on));
  $('#player-view-toggle').textContent = on ? 'Return to Coach’s box' : 'Open player view';
  $('#coach-builder').classList.toggle('player-view', on);
  renderCoach(); renderField();
  announce(on ? 'Player view. Explore or hear your team’s field. Editing is hidden.' : 'Coach’s box. Field editing enabled.');
}
function moveToNamedPosition() {
  const p = positions[byId(els.moveSelect.value)], target = positions[byId($('#move-to-position').value)];
  if (!p || !target || isFixed(p) || isFixed(target)) { say('Choose a fielder and a target position.'); return; }
  if (fieldIndices().some(i => positions[i].id !== p.id && angleOf(positions[i]) === target.angle && distOf(positions[i]) === target.dist)) { say('Another player is already at that position. Use the directional controls to move nearby.'); return; }
  const before = snapshotPosition(p);
  if (before.angle === toScreen(target.angle) && before.dist === target.dist) { say('That player is already there.'); return; }
  beginFieldEdit(); state.custom[p.id] = { angle:target.angle, dist:target.dist }; recordMovement(p,before);
  els.presetSelect.value = ''; renderCoach(); renderField(); say(changeInstruction());
}
function restoreField() {
  if (!state.undo) return;
  const old = state.undo; state.undo = null; state.change = null;
  applyHand(old.rightHanded); loadField(old.ids, old.name, 'Last field change undone.', old.custom, old.names);
}
function applyHand(right) {
  state.rightHanded = right !== false;
  els.handButton.textContent = `Batter: ${state.rightHanded ? 'right' : 'left'}-handed`;
  els.handButton.setAttribute('aria-pressed', String(!state.rightHanded));
}
async function copyInstruction() {
  const text = changeInstruction(); if (!text) return;
  try { await navigator.clipboard.writeText(text); announce('Fielding instruction copied.'); }
  catch { const input = $('#instruction-copy'); input.hidden = false; input.value = text; input.focus(); input.select(); announce('Select and copy the instruction from the text box.'); }
}

// ---------- Announcements and speech ----------
function announce(message) { els.live.textContent = ''; window.setTimeout(() => { els.live.textContent = message; }, 30); }
function speak(text) { if (!state.speech || !('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.rate = 0.92; window.speechSynthesis.speak(utterance); }
function say(message) { announce(message); speak(message); }

// ---------- Storage (wrapped: storage can be blocked or empty) ----------
function readStore(key, fallback) { try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } }
function writeStore(key, value) { try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }

// ---------- Field map and index ----------
function createSvgElement(name, attrs = {}) { const element = document.createElementNS('http://www.w3.org/2000/svg', name); Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value)); return element; }
function isFixed(position) { return FIXED_IDS.includes(position.id); }
function inField(position) { return isFixed(position) || state.field.has(position.id); }
function visiblePositions() {
  return positions.filter((position) => {
    if (state.filter !== 'all' && zoneOf(position) !== state.filter && !(state.mode === 'coach' && isFixed(position))) return false;
    if (state.mode === 'coach' && (state.onlyMyField || state.playerView) && !inField(position)) return false;
    return true;
  });
}

function markerLabel(position, index) {
  const base = `${nameOf(position)}. ${clockText(position)}, ${sideText(position).toLowerCase()}, ${depthText(position).toLowerCase()}.`;
  if (state.mode !== 'coach') return base;
  if (state.playerView) return `${playerName(position)}. ${base}`;
  if (isFixed(position)) return `${playerName(position)}. ${base} Always in the field.`;
  return `${playerName(position)}. ${base} ${inField(position) ? 'In your field. Press to select. Drag to move, or use Move a fielder. Remove using the position index.' : 'Not in your field. Press to add.'}`;
}

function renderMarkers() {
  els.markersGroup.innerHTML = '';
  visiblePositions().forEach((position) => {
    const { x, y } = getCoordinates(position); const index = positions.indexOf(position);
    // When zoomed, leave out markers that fall outside the zoomed area so Tab never lands on a hidden one.
    if (state.zoom && (x < ZOOM.x || x > ZOOM.x + ZOOM.size || y < ZOOM.y || y > ZOOM.y + ZOOM.size)) return;
    const coach = state.mode === 'coach';
    const moved = Boolean(customOf(position));
    const classes = ['field-marker'];
    if (!coach && index === state.selected) classes.push('field-marker--active');
    if (coach) classes.push(inField(position) ? 'field-marker--in' : 'field-marker--out');
    if (moved) classes.push('field-marker--moved');
    if (coach && inField(position) && !isFixed(position)) classes.push('field-marker--draggable');
    const attrs = { class: classes.join(' '), tabindex: '0', role: 'button', 'aria-label': markerLabel(position, index) };
    if (coach && !state.playerView && !isFixed(position)) attrs['aria-label'] = markerLabel(position, index);
    if (!coach && index === state.selected) attrs['aria-current'] = 'true';
    const group = createSvgElement('g', attrs);
    group.dataset.index = index;
    // Map label placement. labelSide: 'above', 'off' (towards the off side) or 'leg' (towards the
    // leg side); off and leg mirror for a left-hander. Default is below the dot. `label` is a
    // shorter map name where space is tight; the full name is still read out.
    const offIsRight = state.rightHanded;
    // labelNudge shifts a centred label towards the off side (negative = towards leg).
    const nudge = (position.labelNudge || 0) * (offIsRight ? 1 : -1);
    let labelAttrs = { x: x + nudge, y: y + 20, 'text-anchor': 'middle' };
    if (moved) labelAttrs = { x, y: y + 20, 'text-anchor': 'middle' };
    else if (position.labelSide === 'above') labelAttrs = { x: x + nudge, y: y - 14, 'text-anchor': 'middle' };
    if (!moved && (position.labelSide === 'off' || position.labelSide === 'leg')) {
      const right = (position.labelSide === 'off') === offIsRight;
      labelAttrs = { x: right ? x + 14 : x - 14, y: y + 4, 'text-anchor': right ? 'start' : 'end' };
    }
    const label = createSvgElement('text', { ...labelAttrs, class: 'marker-label', 'aria-hidden': 'true' });
    label.textContent = coach && state.names[position.id] ? state.names[position.id].slice(0,18) : coach && customOf(position) ? nameOf(position) : position.label || position.name;
    // Invisible larger circle: easier to find by touch, including VoiceOver / TalkBack explore-by-touch.
    group.append(createSvgElement('circle', { cx: x, cy: y, r: 20, class: 'marker-hit' }), createSvgElement('circle', { cx: x, cy: y, r: 10, class: `marker-dot marker-dot--${zoneOf(position)}` }), label);
    group.addEventListener('click', () => { if (dragState.suppressClick) { dragState.suppressClick = false; return; } activate(index, 'marker'); });
    if (coach && !state.playerView && inField(position) && !isFixed(position)) enableDrag(group, position);
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(index, 'marker'); }
      if (['ArrowRight', 'ArrowDown'].includes(event.key)) { event.preventDefault(); event.stopPropagation(); moveFocus(index, 1); }
      if (['ArrowLeft', 'ArrowUp'].includes(event.key)) { event.preventDefault(); event.stopPropagation(); moveFocus(index, -1); }
    });
    els.markersGroup.appendChild(group);
  });
}

// ---------- Moving fielders (coach's field) ----------
const ZOOM = { x: -125, y: -60, size: 250 };
const dragState = { active: null, suppressClick: false };
function clampDist(dist) { return Math.max(28, Math.min(212, Math.round(dist))); }
function svgPoint(event) { const point = els.svg.createSVGPoint(); point.x = event.clientX; point.y = event.clientY; return point.matrixTransform(els.svg.getScreenCTM().inverse()); }
function moveText(position, how = '') { return `${position.name} moved${how} to ${clockText(position)}, ${sideText(position).toLowerCase()}, ${depthText(position).toLowerCase()}.`; }
function placeGroup(group, position) {
  const { x, y } = getCoordinates(position);
  group.querySelectorAll('circle').forEach((circle) => { circle.setAttribute('cx', x); circle.setAttribute('cy', y); });
  const label = group.querySelector('text'); label.setAttribute('x', x); label.setAttribute('y', y + 20); label.setAttribute('text-anchor', 'middle');
}
function enableDrag(group, position) {
  group.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    dragState.active = { id: position.id, startX: event.clientX, startY: event.clientY, moved: false, before: snapshotPosition(position) };
    group.setPointerCapture(event.pointerId);
  });
  group.addEventListener('pointermove', (event) => {
    const drag = dragState.active; if (!drag || drag.id !== position.id) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
    if (!drag.moved) beginFieldEdit();
    drag.moved = true; group.classList.add('field-marker--dragging');
    const p = svgPoint(event);
    const screen = (Math.atan2(p.x, -p.y) * 180 / Math.PI + 360) % 360;
    state.custom[position.id] = { angle: fromScreen(screen), dist: clampDist(Math.hypot(p.x, p.y)) };
    placeGroup(group, position);
  });
  const end = () => {
    const drag = dragState.active; if (!drag || drag.id !== position.id) return;
    dragState.active = null;
    if (!drag.moved) return;
    dragState.suppressClick = true; window.setTimeout(() => { dragState.suppressClick = false; }, 300);
    els.presetSelect.value = ''; els.moveSelect.value = position.id;
    recordMovement(position, drag.before); renderCoach(); renderField(); say(changeInstruction() || moveText(position));
  };
  group.addEventListener('pointerup', end); group.addEventListener('pointercancel', end);
}
function nudgeFielder(kind) {
  const position = positions[byId(els.moveSelect.value)];
  if (!position) { say('Add a fielder to your field first.'); return; }
  const screen = screenAngle(position); const dist = distOf(position);
  const next = { angle: fromScreen(screen), dist };
  if (kind === 'clock') next.angle = fromScreen(screen + 15);
  if (kind === 'anti') next.angle = fromScreen(screen - 15);
  if (kind === 'closer') next.dist = clampDist(dist - 15);
  if (kind === 'deeper') next.dist = clampDist(dist + 15);
  if ((kind === 'closer' || kind === 'deeper') && next.dist === dist) { say(kind === 'closer' ? `${position.name} is as close as it can go.` : `${position.name} is on the boundary.`); return; }
  const before = snapshotPosition(position); beginFieldEdit();
  state.custom[position.id] = next; recordMovement(position, before);
  const how = { clock: ' clockwise', anti: ' anticlockwise', closer: ' closer', deeper: ' deeper' }[kind];
  renderCoach(); renderField(); say(changeInstruction() || moveText(position, how));
}
function resetFielder() {
  const position = positions[byId(els.moveSelect.value)];
  if (!position || !state.custom[position.id]) { say('That fielder is already in the standard position.'); return; }
  const before = snapshotPosition(position); beginFieldEdit(); delete state.custom[position.id]; recordMovement(position, before);
  renderCoach(); renderField(); say(changeInstruction());
}
function renderMoveSelect() {
  const current = els.moveSelect.value;
  const movable = clockwiseFromKeeper(fieldIndices()).map((index) => positions[index]).filter((position) => !isFixed(position));
  els.moveSelect.innerHTML = movable.length ? movable.map((position) => `<option value="${position.id}">${escapeHtml(state.names[position.id] ? playerName(position) + ' · ' + nameOf(position) : nameOf(position))}</option>`).join('') : '<option value="">No fielders placed yet</option>';
  if (movable.some((position) => position.id === current)) els.moveSelect.value = current;
  const position = positions[byId(els.moveSelect.value)];
  els.moveStatus.textContent = position ? `Now: ${clockText(position)}, ${sideText(position).toLowerCase()}, ${depthText(position).toLowerCase()}.` : '';
  document.querySelectorAll('[data-move], #move-reset').forEach((button) => { button.disabled = !movable.length; });
}

// ---------- Zoom ----------
function setZoom(on) {
  state.zoom = on;
  els.svg.setAttribute('viewBox', on ? `${ZOOM.x} ${ZOOM.y} ${ZOOM.size} ${ZOOM.size}` : '-250 -250 500 500');
  els.svg.classList.toggle('is-zoomed', on);
  els.zoomButton.setAttribute('aria-pressed', String(on));
  renderField();
  announce(on ? 'Zoomed in on the batter, keeper and close catchers.' : 'Showing the whole field.');
}

function renderPositionList() {
  const visible = visiblePositions(); const coach = state.mode === 'coach';
  els.positionCount.textContent = `${visible.length} positions`;
  els.listHint.textContent = coach ? 'Press a position to add it to, or remove it from, your field.' : 'Every position as a button. Press one to hear about it.';
  els.list.innerHTML = visible.map((position) => {
    const index = positions.indexOf(position);
    if (coach && state.playerView) return `<button class="position-list__button" type="button" data-position="${index}">${escapeHtml(playerName(position))} · ${escapeHtml(position.name)} · ${escapeHtml(clockText(position))}</button>`;
    if (coach) {
      const fixed = isFixed(position); const on = inField(position);
      return `<button class="position-list__button position-list__button--toggle ${on ? 'position-list__button--in' : ''}" type="button" data-position="${index}" ${fixed ? 'aria-disabled="true"' : `aria-pressed="${on}"`} aria-label="${escapeHtml(playerName(position))}${fixed ? ', always in the field' : ''}"><span class="position-list__number" aria-hidden="true">${on ? '✓' : '+'}</span><span class="position-list__name">${escapeHtml(playerName(position))}${state.names[position.id] ? ' · '+escapeHtml(position.name) : ''}</span></button>`;
    }
    const active = index === state.selected;
    return `<button class="position-list__button ${active ? 'position-list__button--active' : ''}" type="button" data-position="${index}" ${active ? 'aria-current="true"' : ''}><span class="position-list__number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span class="position-list__name">${position.name}</span></button>`;
  }).join('');
  els.list.querySelectorAll('[data-position]').forEach((button) => button.addEventListener('click', () => activate(Number(button.dataset.position), 'list')));
}

function renderOrientation() {
  const offRight = state.rightHanded;
  // Side labels sit in the top corners, clear of the fielders.
  const place = (el, right) => { el.setAttribute('x', state.zoom ? (right ? ZOOM.x + ZOOM.size - 6 : ZOOM.x + 6) : (right ? 244 : -244)); el.setAttribute('y', state.zoom ? ZOOM.y + 12 : -236); el.setAttribute('text-anchor', right ? 'end' : 'start'); };
  place(els.offLabel, offRight); els.offLabel.textContent = offRight ? 'OFF SIDE →' : '← OFF SIDE';
  place(els.legLabel, !offRight); els.legLabel.textContent = offRight ? '← LEG SIDE' : 'LEG SIDE →';
  els.orientationChip.innerHTML = `<span class="orientation-chip__dot"></span>12 = bowler · ${offRight ? '3 = off side, 9 = leg side' : '3 = leg side, 9 = off side'}`;
}

function renderField(focusFrom) {
  renderMarkers(); drawChange(); renderPositionList(); renderOrientation();
  if (focusFrom) {
    const target = focusFrom === 'marker' ? els.markersGroup.querySelector(`[data-index="${state.selected}"]`) : els.list.querySelector(`[data-position="${state.selected}"]`);
    if (target) window.requestAnimationFrame(() => target.focus());
  }
}

// One entry point for a marker or list press: select in learn mode, toggle in coach mode.
function activate(index, from) {
  state.selected = (index + positions.length) % positions.length;
  if (state.mode === 'coach') {
    const p = positions[state.selected];
    if (state.playerView) { say(`${playerName(p)}. ${nameOf(p)}, ${clockText(p)}, ${sideText(p).toLowerCase()}, ${depthText(p).toLowerCase()}.`); return; }
    if (from === 'marker' && inField(p) && !isFixed(p)) {
      els.moveSelect.value = p.id; renderMoveSelect(); say(`${playerName(p)} selected. ${els.moveStatus.textContent} Use Move a fielder to adjust, or remove from the position index.`); return;
    }
    toggleFielder(p, from); return;
  }
  updateGuide(from); say(positionText(state.selected));
}
function moveFocus(fromIndex, direction) {
  const visible = visiblePositions(); if (!visible.length) return;
  const current = visible.indexOf(positions[fromIndex]);
  const next = visible[(current + direction + visible.length) % visible.length];
  if (state.mode === 'coach') { const target = els.markersGroup.querySelector(`[data-index="${positions.indexOf(next)}"]`); if (target) target.focus(); return; }
  state.selected = positions.indexOf(next); updateGuide('marker'); say(positionText(state.selected));
}
function stepGuide(direction) {
  const visible = visiblePositions(); if (!visible.length) return;
  const current = visible.indexOf(positions[state.selected]);
  const next = current < 0 ? 0 : (current + direction + visible.length) % visible.length;
  state.selected = positions.indexOf(visible[next]); updateGuide(); say(positionText(state.selected));
}

// ---------- Guide ----------
function updateGuide(focusFrom) {
  const position = positions[state.selected];
  els.title.textContent = position.name;
  els.description.textContent = `${depthText(position)} position. ${position.desc}`;
  els.cue.textContent = `${clockText(position)} from the batter · ${sideText(position)} · ${depthText(position)} · ${position.tactics}`;
  const nearby = positions.filter(p => p.id !== position.id && (position.side === 'Behind' || position.side === 'Straight' || p.side === position.side || p.side === 'Straight' || p.side === 'Behind')).sort((a,b) => { const q=getCoordinates(position), x=getCoordinates(a), y=getCoordinates(b); return Math.hypot(x.x-q.x,x.y-q.y)-Math.hypot(y.x-q.x,y.y-q.y); }).slice(0,3);
  $('#related-positions').replaceChildren(...nearby.map(p => { const li=document.createElement('li'); li.textContent=movementInstruction(p.name,snapshotPosition(position),snapshotPosition(p)); return li; }));
  els.number.textContent = String(state.selected + 1).padStart(2, '0');
  els.progress.textContent = `${state.selected + 1} / ${positions.length}`;
  els.previous.disabled = state.selected === 0;
  els.next.innerHTML = state.selected === positions.length - 1 ? 'Restart positions <span aria-hidden="true">↺</span>' : 'Next position <span aria-hidden="true">→</span>';
  els.speakLabel.textContent = state.speech ? 'Read this position aloud' : 'Turn on voice to hear this';
  if (state.mode === 'guide') els.coachStatus.textContent = state.selected === 0 ? 'START HERE' : 'POSITION SELECTED';
  renderField(focusFrom);
}

// ---------- Modes ----------
function setMode(mode, quiet = false) {
  state.mode = mode;
  Object.entries(els.tabs).forEach(([key, tab]) => { const on = key === mode; tab.classList.toggle('mode-tab--active', on); tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; els.panels[key].hidden = !on; });
  const coach = mode === 'coach';
  els.coachStatus.textContent = mode === 'guide' ? 'POSITION SELECTED' : mode === 'quiz' ? 'RECALL MODE' : 'BUILDING A FIELD';
  if (mode === 'quiz' && !state.quizPool.length) startQuiz();
  els.progress.hidden = coach;
  els.handButton.disabled = coach && state.playerView; if (coach) renderCoach();
  renderField();
  if (!quiet) announce(mode === 'guide' ? 'Guide mode. Use the field map or Next position to explore.' : mode === 'quiz' ? `Quiz mode on ${state.quizLabel}. Choose the position that matches the question.` : `Coach’s field. Wicket-keeper and bowler are always in. Add up to ${MAX_FIELDERS} fielders from the map or the position index.`);
}

// ---------- Quiz ----------
function shuffle(list) { const copy = [...list]; for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }
function startQuiz(indices = positions.map((_, index) => index), label = 'all positions', fromField = false) { state.quizFromField = fromField; state.quizPool = shuffle(indices); state.quizLabel = label; state.quizIndex = 0; state.score = 0; renderQuiz(); }
function createQuizOptions(correctIndex) {
  const source = state.quizPool.length >= 4 ? state.quizPool : positions.map((_, index) => index);
  return shuffle([correctIndex, ...shuffle(source.filter((index) => index !== correctIndex)).slice(0, 3)]);
}
function renderQuiz() {
  const correct = state.quizPool[state.quizIndex]; const position = positions[correct];
  els.quizNumber.textContent = `${String(state.quizIndex + 1).padStart(2, '0')} / ${state.quizPool.length}`;
  els.quizScope.textContent = `Quizzing on ${state.quizLabel}, for a ${batterText()}.`;
  const sidePhrase = position.side === 'Behind' ? 'directly behind the batter' : position.side === 'Straight' ? 'straight down the pitch' : `on the ${sideText(position).toLowerCase()}`;
  els.quizQuestion.textContent = `Which position is at ${clockText(position)}, ${sidePhrase}, with ${depthText(position).toLowerCase()}?`;
  els.quizFeedback.hidden = true; els.quizSpeak.hidden = true; els.nextQuiz.hidden = true; state.quizAnswered = false;
  els.quizOptions.innerHTML = createQuizOptions(correct).map((index) => `<button class="quiz-option" type="button" data-answer="${index}">${positions[index].name}</button>`).join('');
  els.quizOptions.querySelectorAll('[data-answer]').forEach((button) => button.addEventListener('click', () => answerQuiz(Number(button.dataset.answer), correct)));
}
function quizScoreText() { return `You finished the field check with ${state.score} out of ${state.quizPool.length} correct.`; }
function renderQuizComplete() { els.quizNumber.textContent = 'DONE'; els.quizQuestion.textContent = 'You finished the field check.'; els.quizOptions.innerHTML = ''; els.quizFeedback.hidden = false; els.quizFeedback.className = 'quiz-feedback quiz-feedback--correct'; els.quizFeedback.textContent = quizScoreText(); els.quizSpeak.hidden = false; els.nextQuiz.hidden = true; say(quizScoreText()); }
function answerQuiz(answer, correct) {
  if (state.quizAnswered) return; state.quizAnswered = true;
  const right = answer === correct; if (right) state.score += 1;
  els.quizOptions.querySelectorAll('.quiz-option').forEach((button) => { const option = Number(button.dataset.answer); button.disabled = true; if (option === correct) button.classList.add('quiz-option--correct'); if (option === answer && !right) button.classList.add('quiz-option--wrong'); });
  const position = positions[correct];
  els.quizFeedback.hidden = false; els.quizFeedback.className = `quiz-feedback ${right ? 'quiz-feedback--correct' : 'quiz-feedback--wrong'}`;
  els.quizFeedback.textContent = right ? `Good choice. ${position.name} is at ${clockText(position)}, with ${depthText(position).toLowerCase()}.` : `Not quite. The answer is ${position.name}, at ${clockText(position)}, with ${depthText(position).toLowerCase()}.`;
  els.quizSpeak.hidden = false; els.nextQuiz.hidden = false; speak(els.quizFeedback.textContent);
  els.nextQuiz.innerHTML = state.quizIndex === state.quizPool.length - 1 ? 'See my score <span aria-hidden="true">→</span>' : 'Next question <span aria-hidden="true">→</span>';
  els.nextQuiz.focus();
}
function nextQuiz() { if (state.quizIndex === state.quizPool.length - 1) { renderQuizComplete(); return; } state.quizIndex += 1; renderQuiz(); els.quizOptions.querySelector('button')?.focus(); }

// ---------- Coach's field ----------
function fieldIndices() { return positions.map((position, index) => (inField(position) ? index : -1)).filter((index) => index >= 0); }
function clockwiseFromKeeper(indices) { return [...indices].sort((a, b) => ((screenAngle(positions[a]) - 180 + 360) % 360) - ((screenAngle(positions[b]) - 180 + 360) % 360)); }
function fieldTitle() { return state.fieldName.trim() || 'Your field'; }
function fieldReadout() {
  const lines = clockwiseFromKeeper(fieldIndices()).map((index) => { const position = positions[index]; return `${state.names[position.id] ? `${playerName(position)} (${nameOf(position)})` : nameOf(position)}: ${clockText(position)}, ${sideText(position).toLowerCase()}, ${depthText(position).toLowerCase()}.`; });
  return { heading: `${fieldTitle()}, for a ${batterText()}. ${state.field.size} of ${MAX_FIELDERS} fielders placed, plus wicket-keeper and bowler. Going clockwise from the keeper:`, lines };
}

function toggleFielder(position, from) {
  if (isFixed(position)) { say(`${position.name} is always in the field.`); return; }
  let message;
  if (state.field.has(position.id)) { beginFieldEdit(); state.field.delete(position.id); delete state.custom[position.id]; delete state.names[position.id]; message = `${position.name} removed. ${state.field.size} of ${MAX_FIELDERS} fielders placed.`; }
  else if (state.field.size >= MAX_FIELDERS) { message = `Your field is full with ${MAX_FIELDERS} fielders. Remove one before adding ${position.name}.`; }
  else { beginFieldEdit(); state.field.add(position.id); message = `${position.name} added, ${clockText(position)}. ${state.field.size} of ${MAX_FIELDERS} fielders placed.`; }
  els.presetSelect.value = '';
  renderCoach(); renderField(from); say(message);
}

function renderCoach() {
  const count = state.field.size;
  els.fieldCount.textContent = `${count} / ${MAX_FIELDERS} fielders`;
  els.fieldCount.classList.toggle('count-badge--full', count === MAX_FIELDERS);
  const { lines } = fieldReadout();
  els.fieldSummary.innerHTML = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  els.quizField.disabled = fieldIndices().length < 4;
  renderMoveSelect();
  renderSaved(); renderCommunication();
}

function loadField(ids, name = '', message, custom = {}, names = {}) {
  state.change = null; $('#coach-note').value = ''; $('#instruction-copy').hidden = true;
  state.field = new Set(ids.filter((id) => byId(id) >= 0 && !FIXED_IDS.includes(id)).slice(0, MAX_FIELDERS));
  state.custom = {};
  Object.entries(custom || {}).forEach(([id, c]) => { if (state.field.has(id) && Number.isFinite(c?.angle) && Number.isFinite(c?.dist)) state.custom[id] = { angle: ((Math.round(c.angle) % 360) + 360) % 360, dist: clampDist(c.dist) }; });
  state.names = cleanNames(names, [...FIXED_IDS, ...state.field]);
  state.fieldName = name; els.fieldNameInput.value = name;
  renderCoach(); renderField(); if (message) say(message);
}

function shareUrl() {
  const params = new URLSearchParams({ field: [...state.field].map((id) => (state.custom[id] ? `${id}~${state.custom[id].angle}~${state.custom[id].dist}` : id)).join(',') });
  if (state.fieldName.trim()) params.set('name', state.fieldName.trim());
  params.set('hand', state.rightHanded ? 'right' : 'left');
  if ($('#share-names').checked) params.set('players', JSON.stringify(state.names));
  return `${window.location.origin}${window.location.pathname}#${params.toString()}`;
}

async function shareField() {
  const url = shareUrl(); els.shareLink.value = url; els.shareOutput.hidden = false;
  let copied = false;
  try { await navigator.clipboard.writeText(url); copied = true; } catch { copied = false; }
  if (!copied) { els.shareLink.focus(); els.shareLink.select(); }
  say(copied ? 'Share link copied. Anyone who opens it sees this field.' : 'Share link is ready in the box below. Copy it to send.');
}

function downloadField() {
  const { heading, lines } = fieldReadout();
  const text = `${fieldTitle()}\n${'='.repeat(fieldTitle().length)}\n\n${heading}\n\n${lines.map((line, i) => `${i + 1}. ${line}`).join('\n')}\n\nOpen on the map: ${shareUrl()}\n`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = `${fieldTitle().replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'field'}.txt`;
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  announce('Field downloaded as a text file.');
}

function renderSaved() {
  const saved = readStore(SAVED_KEY, []);
  if (!saved.length) { els.savedList.innerHTML = '<li class="saved-fields__empty">No saved fields yet. Saved fields stay on this device.</li>'; return; }
  els.savedList.innerHTML = saved.map((item, i) => `<li class="saved-fields__item"><span>${escapeHtml(item.name)} <small>${item.ids.length} fielders</small></span><span class="saved-fields__actions"><button class="field-tool" type="button" data-load="${i}" aria-label="Load ${escapeHtml(item.name)}">Load</button><button class="field-tool" type="button" data-delete="${i}" aria-label="Delete ${escapeHtml(item.name)}">Delete</button></span></li>`).join('');
  els.savedList.querySelectorAll('[data-load]').forEach((button) => button.addEventListener('click', () => { const item = saved[Number(button.dataset.load)]; beginFieldEdit(); applyHand(item.rightHanded); loadField(item.ids, item.name, `${item.name} loaded. ${item.ids.length} fielders placed.`, item.custom, item.names); }));
  els.savedList.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => { const item = saved[Number(button.dataset.delete)]; const ok = writeStore(SAVED_KEY, saved.filter((_, i) => i !== Number(button.dataset.delete))); renderSaved(); els.fieldNameInput.focus(); announce(ok ? `${item.name} deleted.` : 'Unable to delete the field on this device.'); }));
}
function escapeHtml(text) { return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function saveField() {
  if (!state.field.size) { say('Add at least one fielder before saving.'); return; }
  const name = state.fieldName.trim() || `Field ${new Date().toLocaleDateString()}`;
  const saved = readStore(SAVED_KEY, []).filter((item) => item.name !== name);
  saved.unshift({ name, ids: [...state.field], custom: structuredClone(state.custom), names: { ...state.names }, rightHanded: state.rightHanded });
  const ok = writeStore(SAVED_KEY, saved);
  state.fieldName = name; els.fieldNameInput.value = name; renderSaved();
  say(ok ? `${name} saved on this device.` : 'This browser would not let us save. Use the share link instead.');
}

function readHash() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const ids = params.get('field');
  if (ids === null) return false;
  setMode('coach', true);
  const custom = {}; const list = ids.split(',').filter(Boolean).map((entry) => { const [id, angle, dist] = entry.split('~'); if (angle !== undefined) custom[id] = { angle: Number(angle), dist: Number(dist) }; return id; });
  let names = {}; try { names = JSON.parse(params.get('players') || '{}'); } catch {}
  state.undo = null; applyHand(params.get('hand') !== 'left');
  loadField(list, params.get('name') || '', `Shared field opened: ${params.get('name') || 'a coach’s field'}. Use Hear this field to listen to it.`, custom, names);
  setPlayerView(true);
  return true;
}

// ---------- Speech and shortcuts ----------
function toggleSpeech() { state.speech = !state.speech; els.speechToggle.setAttribute('aria-pressed', String(state.speech)); els.speechLabel.textContent = state.speech ? 'on' : 'off'; els.speakLabel.textContent = state.speech ? 'Read this position aloud' : 'Turn on voice to hear this'; announce(state.speech ? 'Spoken feedback on. If you use a screen reader, you may hear things twice.' : 'Spoken feedback off.'); if (!state.speech && 'speechSynthesis' in window) window.speechSynthesis.cancel(); }
function setShortcuts(on, quiet = false) { state.shortcuts = on; writeStore(SHORTCUT_KEY, on); els.shortcutToggle.setAttribute('aria-pressed', String(on)); els.shortcutToggle.textContent = on ? 'Single-letter shortcuts: on' : 'Single-letter shortcuts: off'; if (!quiet) announce(on ? 'Single-letter shortcuts on. R replays, M mutes, G guide, Q quiz, C coach. Turn these off if you use a screen reader.' : 'Single-letter shortcuts off. Alt plus Shift plus the letter still works.'); }

// ---------- Events ----------
els.speechToggle.addEventListener('click', toggleSpeech);
els.speakButton.addEventListener('click', () => { if (!state.speech) toggleSpeech(); speak(positionText(state.selected)); announce(positionText(state.selected)); });
els.previous.addEventListener('click', () => stepGuide(-1));
els.next.addEventListener('click', () => stepGuide(1));
Object.entries(els.tabs).forEach(([mode, tab]) => {
  tab.addEventListener('click', () => setMode(mode));
  tab.addEventListener('keydown', (event) => {
    const order = ['guide', 'coach', 'quiz']; const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return; event.preventDefault(); event.stopPropagation();
    const next = order[(order.indexOf(mode) + step + order.length) % order.length]; setMode(next); els.tabs[next].focus();
  });
});
$('#exit-guide-button').addEventListener('click', () => { els.coachStatus.textContent = 'FREE EXPLORE'; els.list.querySelector('button')?.focus(); announce('Explore freely from the field map or the position index.'); });
$('#return-guide-button').addEventListener('click', () => setMode('guide'));
els.nextQuiz.addEventListener('click', nextQuiz);
els.quizSpeak.addEventListener('click', () => { if (!state.speech) toggleSpeech(); speak(els.quizFeedback.textContent); });
els.restartQuiz.addEventListener('click', () => { startQuiz(); announce('Quiz restarted on all positions.'); });

els.handButton.addEventListener('click', () => { if (state.mode === 'coach') beginFieldEdit(); applyHand(!state.rightHanded); if (state.mode === 'guide') updateGuide(); else if (state.mode === 'quiz') { startQuiz(state.quizPool, state.quizLabel, state.quizFromField); renderField(); } else { renderCoach(); renderField(); } announce(`Field mirrored for a ${batterText()}. Off side is now on the ${state.rightHanded ? 'right, at 3 o’clock' : 'left, at 9 o’clock'}.`); });
els.contrastButton.addEventListener('click', () => { const enabled = document.body.classList.toggle('high-contrast'); els.contrastButton.setAttribute('aria-pressed', String(enabled)); announce(enabled ? 'High contrast mode enabled.' : 'High contrast mode disabled.'); });
els.zoneFilter.addEventListener('change', (event) => { state.filter = event.target.value; const visible = visiblePositions(); if (state.mode !== 'coach' && !visible.includes(positions[state.selected])) state.selected = positions.indexOf(visible[0] || positions[0]); if (state.mode === 'guide') updateGuide(); else renderField(); announce(`Showing ${event.target.options[event.target.selectedIndex].text}.`); });

els.fieldNameInput.addEventListener('input', (event) => { state.fieldName = event.target.value; });
els.presetSelect.addEventListener('change', (event) => { const preset = presets[event.target.value]; if (!preset) return; beginFieldEdit(); loadField(preset.ids, preset.name, `${preset.name} loaded as a starting point. ${preset.ids.length} fielders placed. Change any position you like.`); els.presetSelect.value = event.target.value; });
els.onlyMine.addEventListener('change', (event) => { state.onlyMyField = event.target.checked; renderField(); announce(state.onlyMyField ? 'Map shows only your field.' : 'Map shows every position so you can add more.'); });
els.hearField.addEventListener('click', () => { const { heading, lines } = fieldReadout(); const text = `${heading} ${lines.join(' ')}`; if (!state.speech) toggleSpeech(); speak(text); announce(text); });
els.quizField.addEventListener('click', () => { startQuiz(fieldIndices(), fieldTitle().toLowerCase() === 'your field' ? 'your field' : fieldTitle(), true); setMode('quiz'); els.quizOptions.querySelector('button')?.focus(); });
els.saveField.addEventListener('click', saveField);
els.shareField.addEventListener('click', shareField);
els.downloadField.addEventListener('click', downloadField);
els.zoomButton.addEventListener('click', () => setZoom(!state.zoom));
document.querySelectorAll('[data-move]').forEach((button) => button.addEventListener('click', () => nudgeFielder(button.dataset.move)));
els.moveReset.addEventListener('click', resetFielder);
els.moveSelect.addEventListener('change', () => { renderMoveSelect(); announce(els.moveStatus.textContent); });
els.clearField.addEventListener('click', () => { beginFieldEdit(); loadField([], '', 'Field cleared. Wicket-keeper and bowler stay in.'); els.presetSelect.value = ''; });
els.shortcutToggle.addEventListener('click', () => setShortcuts(!state.shortcuts));
window.addEventListener('hashchange', readHash);

// Shortcuts: Alt+Shift+letter always works (screen readers pass modifier combos through).
// Bare single letters are opt-in, because NVDA/JAWS/VoiceOver use them for page navigation (WCAG 2.1.4).
const shortcutActions = {
  KeyR: () => { const text = state.mode === 'quiz' && !els.quizFeedback.hidden ? els.quizFeedback.textContent : positionText(state.selected); speak(text); announce(text); },
  KeyM: () => toggleSpeech(),
  KeyG: () => setMode('guide'),
  KeyQ: () => setMode('quiz'),
  KeyC: () => setMode('coach')
};
document.addEventListener('keydown', (event) => {
  const tag = document.activeElement?.tagName;
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
  const action = shortcutActions[event.code];
  if (action && event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey) { event.preventDefault(); action(); return; }
  if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'ArrowRight' && state.mode === 'guide') { event.preventDefault(); stepGuide(1); return; }
  if (event.key === 'ArrowLeft' && state.mode === 'guide') { event.preventDefault(); stepGuide(-1); return; }
  if (action && state.shortcuts && !event.shiftKey) { event.preventDefault(); action(); }
});

// ---------- Coach interaction controls ----------
$('#move-to-position').replaceChildren(new Option('Choose a position…',''), ...positions.filter(p=>!isFixed(p)).map(p=>new Option(p.name,p.id)));
$('#move-to-position-button').addEventListener('click', moveToNamedPosition);
$('#assignment-position').addEventListener('change', renderCommunication);
$('#assign-player').addEventListener('click', () => {
  const id = $('#assignment-position').value; if (!id) return;
  const name = $('#assignment-name').value.trim(); beginFieldEdit();
  if (name) state.names[id] = name; else delete state.names[id];
  renderCoach(); renderField(); announce(name ? `${name} assigned to ${positions[byId(id)].name}.` : 'Player assignment removed.');
});
$('#coach-note').addEventListener('input', () => { $('#change-text').textContent = changeInstruction() || 'Move a fielder to generate an instruction.'; });
$('#hear-change').addEventListener('click', () => { if (!state.speech) toggleSpeech(); say(changeInstruction()); });
$('#copy-change').addEventListener('click', copyInstruction);
$('#undo-field').addEventListener('click', restoreField);
$('#player-view-toggle').addEventListener('click', () => setPlayerView(!state.playerView));

// ---------- Start ----------
setShortcuts(readStore(SHORTCUT_KEY, false) === true, true);
startQuiz();
if (!readHash()) { setMode('guide', true); updateGuide(); }
