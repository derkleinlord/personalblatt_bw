/************************************************************
 * WEB-APP – Personalübersicht Blackwater
 *
 * Diese Datei neben dein bestehendes Skript legen (gleiches
 * Projekt). Sie nutzt die Konstanten BW, BW_TG usw. von dort.
 * Die Tabelle wird nur gelesen, nie verändert.
 ************************************************************/

// Notizen in der Weboberfläche anzeigen?
const WEB_NOTIZEN = true;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Personal Blackwater')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function WEB_Datum_(v, tz, fmt) {
  if (BW_GueltigesDatum(v)) return Utilities.formatDate(v, tz, fmt || 'dd.MM.yyyy');
  return String(v ?? '').trim();
}

// Wird von der Seite per google.script.run aufgerufen
function WEB_Personal() {
  const ss = SpreadsheetApp.openById(BW.targetId);
  const tz = ss.getSpreadsheetTimeZone();
  const now = new Date();

  const sheet = ss.getSheetByName(BW.personal);
  if (!sheet) throw new Error('Personalblatt fehlt.');
  BW_StrukturPruefen(sheet);

  const rows = sheet.getLastRow() > 1
    ? sheet.getRange(2, 1, sheet.getLastRow() - 1, BW_BREITE).getValues()
    : [];

  // Dienststatus aus dem Blatt "Daten"
  const status = new Map();
  const daten = ss.getSheetByName(BW.data);
  if (daten && daten.getLastRow() > 1) {
    daten.getRange(2, 1, daten.getLastRow() - 1, 4).getValues()
      .forEach(([tg, , since, st]) => {
        if (BW_TG(tg)) status.set(BW_TG(tg), { since, st });
      });
  }

  // Arbeitszeit der laufenden Woche (Mo 00:00) aus "Dienstschichten"
  const weekStart = new Date(Utilities.parseDate(
    Utilities.formatDate(now, tz, 'yyyy-MM-dd'), tz, 'yyyy-MM-dd'));
  const dow = Number(Utilities.formatDate(now, tz, 'u')); // 1 = Montag
  weekStart.setTime(weekStart.getTime() - (dow - 1) * 86400000);

  const hours = new Map();
  const log = ss.getSheetByName(BW.log);
  if (log && log.getLastRow() > 1) {
    log.getRange(2, 1, log.getLastRow() - 1, 4).getValues().forEach(r => {
      const tg = BW_TG(r[0]);
      if (!tg || !BW_GueltigesDatum(r[2])) return;
      const from = Math.max(r[2].getTime(), weekStart.getTime());
      const to = BW_GueltigesDatum(r[3]) ? r[3].getTime() : now.getTime();
      if (to > from) hours.set(tg, (hours.get(tg) || 0) + (to - from) / 3600000);
    });
  }

  const employees = [];
  rows.forEach(r => {
    const tg = BW_TG(r[1]);
    if (!tg) return;
    const s = status.get(tg);
    employees.push({
      name: String(r[0]),
      tg: tg,
      rank: String(r[2]),
      away: r[3] === true,
      inactive: r[4] === true,
      awayRange: String(r[5] ?? ''),
      notes: WEB_NOTIZEN ? String(r[6] ?? '') : '',
      hired: WEB_Datum_(r[7], tz),
      promoted: WEB_Datum_(r[8], tz),
      tasks: String(r[9] ?? ''),
      units: String(r[10] ?? ''),
      weapons: r[11] === true,
      deptHorse: r[12] === true,
      ownHorse: r[13] === true,
      on: !!s && s.st === 'Eingestempelt',
      since: s ? WEB_Datum_(s.since, tz, 'dd.MM.yyyy HH:mm') : '',
      weekHours: Math.round((hours.get(tg) || 0) * 100) / 100
    });
  });

  return {
    employees: employees,
    updated: Utilities.formatDate(now, tz, 'dd.MM.yyyy HH:mm:ss')
  };
}
