/* =========================================================
   APP  (Phase 5–8)  —  panel, filters, tour, stats, forecast
   ========================================================= */

const HAZARDS = { fire:'Wildfire', flood:'Flood', storm:'Severe storm', heat:'Extreme heat' };
const LEVELS  = ['', 'Advisory', 'Watch', 'Warning', 'Emergency'];

// ----- App state -----
let alerts = [];                               // all alerts from API
let active = new Set(Object.keys(HAZARDS));    // hazard filters that are on
let selectedId = null;                          // alert shown in the panel

// Alerts that pass the filters, highest risk first
function visibleAlerts() {
  return alerts
    .filter(a => active.has(a.type))
    .sort((a, b) => b.score - a.score);
}

// ----- Render functions -----
function renderFilters() {
  document.getElementById('filters').innerHTML = Object.keys(HAZARDS).map(t => `
    <button class="pill t-${t}" data-type="${t}" style="opacity:${active.has(t) ? 1 : 0.45}">
      ${HAZARDS[t]} ${alerts.filter(a => a.type === t).length}
    </button>`).join('');
}

function renderList() {
  const list = visibleAlerts();
  document.getElementById('title').textContent = `${list.length} active alerts`;

  // TODO (Phase 5): add the "Now showing" card with Previous / Next tour buttons on top
  document.getElementById('sideBody').innerHTML = list.map(a => `
    <button class="card t-${a.type}" data-id="${a.id}" style="text-align:left;${a.id === selectedId ? 'border-color:var(--c)' : ''}">
      <b>${a.place}</b><br>
      <span class="mute">${HAZARDS[a.type]} · ${LEVELS[a.sev]} · impact in ${a.leadH} h</span>
      <span style="float:right;font-weight:800;color:var(--c)">${a.score}</span>
    </button>`).join('');
}

function render() {
  renderFilters();
  renderList();
  drawMarkers(visibleAlerts(), selectAlert);
  // TODO (Phase 6): renderStats(), stats overlay on the map
  // TODO (Phase 7): renderForecast()
}

function selectAlert(id) {
  selectedId = id;
  render();
  focusAlert(alerts.find(a => a.id === id));
}

// ----- Events -----
document.getElementById('filters').addEventListener('click', e => {
  const btn = e.target.closest('[data-type]');
  if (!btn) return;
  const t = btn.dataset.type;
  active.has(t) ? active.delete(t) : active.add(t);
  render();
});

document.getElementById('sideBody').addEventListener('click', e => {
  const item = e.target.closest('[data-id]');
  if (item) selectAlert(item.dataset.id);
});

// TODO (Phase 5): tab switching, arrow-key tour
// TODO (Phase 6): region picker <dialog>
// TODO (Phase 8): checklist + sign-up form

// ----- Start -----
API.getAlerts().then(data => {
  alerts = data;
  render();
});
