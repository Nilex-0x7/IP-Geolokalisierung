# Changelog

## v1.2.0 - 2026-12-22

### Neu

- Eigenständige `IPLens.html` mit eingebettetem Leaflet 1.9.4, CSS, JavaScript und Grafiken
- Lesbare Quell- und Vendor-Dateien unter `assets/`
- Reproduzierbarer Build mit Prüfung der Vendor-SHA-256-Werte
- Base64-gesicherte Leaflet-Grafiken und Restore-Skript für verlustfreie textbasierte Übertragung
- Grünes, responsives Design mit Header-Panels für Sprache, Einstellungen und Informationen
- Persistente Deutsch- und Englisch-Umschaltung ohne erneute API-Abfrage
- Einstellbare externe Funktionen für Karte, Reverse Geocoding, RIPEstat, Flaggen und Update-Hinweise
- Copy- und Reset-Aktionen sowie TXT-Export einschließlich Datenquelle
- Automatisierte Tests und CI-Workflow

### Verbessert

- Abbruch veralteter Requests und Schutz vor veralteten Antworten
- Streaming-Limit vor dem vollständigen Einlesen einer Antwort
- Fokusverwaltung, Escape-Bedienung und Fokusrückgabe im Update-Dialog
- Mobiler Breakpoint bei 640 Pixeln und Unterstützung für `prefers-reduced-motion`
- Zentrale Versionspflege und eindeutige HTML-/ARIA-Referenzen

### Entfernt

- Externe Abhängigkeiten von `/leaflet/leaflet.css`, `/leaflet/leaflet.js` und einer separaten Favicon-Datei
- Veralteter Verweis auf nicht mehr verfügbare Nutzungsbedingungen
