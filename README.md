# Kontoweise – CSV Kontoauszug Analyzer

Eine leichte, moderne Ein-Seiten-App, mit der du Kontoauszüge als CSV importieren, automatisch kategorisieren und sofort auswerten kannst. Läuft komplett im Browser – keine zusätzliche Einrichtung nötig.

## Features
- CSV-Upload mit automatischer Trennzeichen-Erkennung (`,` oder `;`) und Unterstützung für Dezimaltrennzeichen `,` oder `.`.
- Automatische Zuordnung zu Kategorien anhand von Keywords (z. B. „Miete“, „Gehalt“, „Rewe“, „Amazon“).
- Kennzahlen für Anzahl Buchungen, Einnahmen, Ausgaben und Saldo.
- Kategorie-Übersicht mit Summen und Anzahl der Buchungen.
- Demo-Daten per Knopfdruck zum schnellen Testen.

## Nutzung
1. Öffne `index.html` im Browser oder starte einen lokalen Server:
   ```bash
   python -m http.server 8000
   ```
2. CSV hochladen oder „Demo-Daten laden“ verwenden.
3. Optional automatische Kategorisierung deaktivieren und nur vorhandene Kategorien aus der CSV anzeigen lassen.

Die erwarteten Spalten heißen **Datum**, **Beschreibung/Verwendungszweck**, **Betrag** (optional **Kategorie**). Andere Header werden bestmöglich zugeordnet.
