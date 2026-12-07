# Personal Blackwater – Weboberfläche

Apps-Script-Web-App, die die Tabelle „Personal Blackwater“ (inkl. Blatt `Daten` und `Dienstschichten`) als Webseite anzeigt. Die Tabelle wird nur gelesen.

## Einrichten

1. Im Apps-Script-Projekt der Tabelle (dasselbe Projekt wie `BW_Synchronisieren`) zwei Dateien anlegen:
   - `WebApp.gs` ← Inhalt von `apps-script/WebApp.gs`
   - `Index.html` (HTML-Datei, Name exakt `Index`) ← Inhalt von `apps-script/Index.html`
2. **Bereitstellen → Neue Bereitstellung → Typ „Web-App“**
   - Ausführen als: *Ich*
   - Zugriff: *Nur ich* / *Jeder in der Organisation* / *Jeder mit Google-Konto* – je nachdem, wer es sehen soll
3. Beim ersten Mal die Berechtigungen bestätigen und die URL (`…/exec`) öffnen.

Nach Änderungen am Code: Bereitstellungen verwalten → neue Version.

## Funktionen

- Kennzahlen: Personal, im Dienst, abgemeldet, inaktiv
- Suche und Filter, Klick auf eine Zeile zeigt Details (Einstellung, Beförderung, Units, Waffen, Pferde, Notizen)
- Stunden der laufenden Woche aus `Dienstschichten`
- Aktualisiert sich jede Minute automatisch

Notizen ausblenden: in `WebApp.gs` `WEB_NOTIZEN = false` setzen.
