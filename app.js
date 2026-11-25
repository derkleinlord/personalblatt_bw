const state = { employees: [], sourceReady: false };

const $ = (selector) => document.querySelector(selector);
const elements = {
  city: $('#city-select'), search: $('#search-input'), body: $('#roster-body'), empty: $('#empty-state'),
  title: $('#empty-title'), description: $('#empty-description'), action: $('#empty-action'),
};

function showSetup() {
  $('#setup-dialog').showModal();
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function render() {
  const city = elements.city.value;
  const query = elements.search.value.trim().toLocaleLowerCase('de');
  const visible = state.employees.filter((person) =>
    (city === 'Alle Städte' || person.city === city) &&
    `${person.name} ${person.rank} ${person.tg} ${person.city}`.toLocaleLowerCase('de').includes(query));
  const onDuty = visible.filter((person) => person.status === 'on');
  const offDuty = visible.filter((person) => person.status !== 'on');
  $('#total-count').textContent = state.sourceReady ? visible.length : '—';
  $('#on-count').textContent = state.sourceReady ? onDuty.length : '—';
  $('#off-count').textContent = state.sourceReady ? offDuty.length : '—';
  $('#hours-count').textContent = state.sourceReady ? `${visible.reduce((sum, person) => sum + (Number(person.hours) || 0), 0).toFixed(1).replace('.', ',')} h` : '—';
  elements.body.innerHTML = visible.map((person) => `<tr>
    <td><div class="employee-cell"><div class="employee-avatar">${escapeHtml(initials(person.name))}</div><div><div class="employee-name">${escapeHtml(person.name)}</div><div class="employee-id">${escapeHtml(person.id || '')}</div></div></div></td>
    <td class="rank">${escapeHtml(person.rank || '—')}</td><td><span class="tg-badge">${escapeHtml(person.tg || '—')}</span></td><td class="city-label">${escapeHtml(person.city || '—')}</td>
    <td><span class="status-pill ${person.status === 'on' ? 'on' : 'off'}"><i></i>${person.status === 'on' ? 'Im Dienst' : 'Außer Dienst'}</span></td>
    <td class="time-cell">${person.status === 'on' ? 'Ein' : 'Aus'} · ${escapeHtml(person.status === 'on' ? person.clockIn || '—' : person.clockOut || '—')}</td><td class="hours-cell">${formatHours(person.hours)}</td><td class="row-menu">···</td></tr>`).join('');
  elements.empty.hidden = visible.length > 0;
  if (!state.sourceReady) {
    elements.title.textContent = 'Google Tabelle verbinden';
    elements.description.textContent = 'Sobald die private Google-Tabelle angebunden ist, erscheinen hier die Mitarbeitenden in der Reihenfolge der Tabelle.';
  } else {
    elements.title.textContent = 'Keine Mitarbeitenden gefunden';
    elements.description.textContent = 'Für diese Auswahl gibt es aktuell keine passenden Einträge.';
  }
  $('#row-count').textContent = state.sourceReady ? `${visible.length} Mitarbeitende` : 'Keine Daten geladen';
  $('#roster-subtitle').textContent = state.sourceReady ? 'Mitarbeitende nach Tabellenreihenfolge' : 'Mitarbeitende nach Tabellenreihenfolge';
}

function formatHours(value) {
  const hours = Number(value);
  return Number.isFinite(hours) ? `${hours.toFixed(1).replace('.', ',')} h` : '—';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

async function refresh() {
  const endpoint = window.PERSONALBLATT_CONFIG?.apiUrl;
  if (!endpoint) {
    showSetup();
    return;
  }
  $('#sync-label').textContent = 'Synchronisiere…';
  try {
    const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload.employees)) throw new Error('Ungültiges Datenformat');
    state.employees = payload.employees;
    state.sourceReady = true;
    const cities = [...new Set(state.employees.map((person) => person.city).filter(Boolean))];
    elements.city.innerHTML = '<option>Alle Städte</option>' + cities.map((city) => `<option>${escapeHtml(city)}</option>`).join('');
    $('#sync-label').textContent = 'Verbunden';
    $('#last-sync').textContent = `Zuletzt synchronisiert: ${new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' }).format(new Date())}`;
    $('#source-copy').textContent = 'Datenquelle erfolgreich verbunden';
    render();
  } catch (error) {
    $('#sync-label').textContent = 'Verbindung fehlgeschlagen';
    $('#source-copy').textContent = 'Google-Tabelle konnte nicht geladen werden';
    elements.title.textContent = 'Daten konnten nicht geladen werden';
    elements.description.textContent = 'Prüfe die Verbindung und die Leseberechtigung für die Google-Tabelle.';
    elements.empty.hidden = false;
  }
}

elements.city.addEventListener('change', render);
elements.search.addEventListener('input', render);
$('#refresh-button').addEventListener('click', refresh);
$('#source-action').addEventListener('click', showSetup);
$('#empty-action').addEventListener('click', showSetup);
render();
