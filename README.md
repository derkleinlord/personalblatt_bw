# Personalblatt BW

Eine responsive Personalübersicht für Mitarbeiterdaten aus einer privaten Google-Tabelle. Die Tabelle ist die Quelle der Informationen und wird von dieser Oberfläche nicht verändert. Auf der Seite gibt es keine Stempelfunktion.

## Starten

Die statische Oberfläche benötigt keine Build-Schritte und keine npm-Pakete. `index.html`, `styles.css` und `app.js` können über einen beliebigen statischen HTTP-Server ausgeliefert werden.

## Google Sheets anbinden

Die Oberfläche erwartet nach Einrichtung eines lesenden Backends eine JSON-Antwort unter `window.PERSONALBLATT_CONFIG.apiUrl`:

```js
window.PERSONALBLATT_CONFIG = { apiUrl: "/api/employees" };
```

Antwortformat:

```json
{
  "employees": [
    {
      "id": "E-1042",
      "name": "Vorname Nachname",
      "rank": "Dienstgrad",
      "tg": "TG 1",
      "city": "Stuttgart",
      "status": "on",
      "clockIn": "08:15",
      "clockOut": null,
      "hours": 3.5
    }
  ]
}
```

Die Reihenfolge im Array wird unverändert dargestellt. `status` ist `on`, wenn die Person laut Quellwert eingestempelt ist, andernfalls `off`. `hours` stammt aus der Zeiterfassung der Quelle. `clockOut` wird als Zeit des letzten Ausstempelns für die Detailansicht mitgeliefert.

## Noch erforderliche Einrichtung

- Google OAuth Client und ein lesendes Backend, das die private Tabelle mit dem Konto des Tabelleninhabers oder eines berechtigten Kontos abruft.
- Tabellen-ID, Tabellenblatt und Zuordnung der Spalten zu Mitarbeiterkennung, Name, Stadt, Rang, TG, Einstempelzeit, Ausstempelzeit und Stunden.
- Serverseitige, persistente Abwesenheitsmarkierung: Wird eine Mitarbeiterkennung erstmals in einem erfolgreichen Abruf vermisst, bleibt sie 24 Stunden sichtbar und wird danach nur aus der App-Antwort entfernt. Google Sheets wird dabei nicht geändert.

OAuth-Geheimnisse dürfen nicht in clientseitigen Dateien hinterlegt werden. Fehlgeschlagene Abrufe dürfen keine Abwesenheitsfrist starten oder verlängern.
