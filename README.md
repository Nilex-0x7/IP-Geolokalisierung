# IPLens

Version 1.2.0, eine eigenständig ausführbare HTML-Anwendung zur Abfrage von IPv4- und IPv6-Geodaten. Die Oberfläche ist auf Deutsch und Englisch verfügbar.

Repository: https://github.com/Nilex-0x7/IPLens

## Funktionen

- IPv4- und IPv6-Abfrage über ipapi.is mit Fallback auf ipapi.co
- Fehlende Postleitzahlen über ipwho.is und fehlende VPN-, Proxy-, Tor- und Mobilfunk-Flags über IPQuery
- Optionale RIPEstat-Details, Reverse Geocoding über Nominatim und Länderflaggen
- Interaktive OpenStreetMap-Karte mit lokal eingebettetem Leaflet 1.9.4
- Persistente Sprach- und Datenschutzeinstellungen ohne erneute Abfrage beim Sprachwechsel
- Abbruch veralteter Requests, Schutz vor späten Antworten, Timeouts und begrenztes Einlesen von Antworten
- TXT-Export einschließlich Datenquelle sowie Copy- und Reset-Aktionen
- Responsives Design, tastaturbedienbare Dialoge und Unterstützung für `prefers-reduced-motion`
- Content Security Policy mit Hashes für alle eingebetteten Skripte

## Direkt verwenden

1. Die Datei `IPLens.html` herunterladen.
2. Sie in einem aktuellen Browser öffnen.
3. Eine IPv4- oder IPv6-Adresse eingeben und die Abfrage starten.

`IPLens.html` enthält die Anwendungslogik, Styles, Leaflet und die benötigten Grafiken. Es werden keine eigenen Serverdateien oder ein Build-Schritt zur Ausführung benötigt. Die Anwendung ist nicht offlinefähig, weil Geodaten, optionale Zusatzdaten und Kartenkacheln von externen Diensten geladen werden.

## Datenschutz und externe Dienste

Je nach Abfrage und Einstellungen werden Verbindungen zu folgenden Diensten aufgebaut:

- `api.ipapi.is` und bei einem Fehler `ipapi.co` für Geodaten
- `ipwho.is` für fehlende Postleitzahlen und `api.ipquery.io` für fehlende VPN-, Proxy-, Tor- und Mobilfunk-Flags
- `stat.ripe.net` für optionale ASN- und Netzwerkinformationen
- `nominatim.openstreetmap.org` für optionale Reverse-Geocoding-Anfragen
- `tile.openstreetmap.org` für Kartenkacheln
- `flagcdn.com` für optionale Länderflaggen

Die Anbieter erhalten technisch bedingt Verbindungsdaten wie die öffentliche IP-Adresse des abrufenden Geräts. Beim Reverse Geocoding werden außerdem die ermittelten Koordinaten übermittelt.

Karte, Reverse Geocoding, RIPEstat-Details, Flaggen und Update-Hinweise können in den Einstellungen deaktiviert werden. Im lokalen Browserspeicher werden nur Sprache, Einstellungen und der Status des Update-Hinweises gespeichert. IP-Adressen und Abfrageergebnisse werden nicht persistent gespeichert.

## Entwicklung

Voraussetzungen:

- Python 3.10 oder neuer
- Node.js 20 oder neuer
- Keine zusätzlichen Python- oder Node-Pakete

Die lesbaren Quelldateien liegen unter `assets/`. Die Datei `IPLens.html` wird daraus erzeugt und sollte nicht direkt bearbeitet werden.

Die fünf Originalgrafiken von Leaflet liegen im Repository als Base64-Textdateien mit der Endung `.png.base64` vor. Das ermöglicht eine verlustfreie textbasierte GitHub-Übertragung. Der Build decodiert sie bei Bedarf automatisch und prüft ihre SHA-256-Werte. Er funktioniert dadurch direkt nach dem Klonen ohne Netzwerkzugriff.

Um zusätzlich die normalen PNG-Dateien lokal zu erzeugen:

```sh
python3 tools/restore_vendor_images.py
```

Das Skript prüft jede Grafik vor dem Schreiben. Mit `--check` werden vorhandene PNG-Dateien nur verifiziert.

Build ausführen:

```sh
python3 tools/build.py
```

Prüfen, ob `IPLens.html` reproduzierbar und aktuell ist:

```sh
python3 tools/build.py --check
```

Alle automatisierten Tests ausführen:

```sh
node --check assets/js/app.js
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -p 'test_*.py' -v
```

Die Tests decken unter anderem IP-Erkennung, Sanitizing, Export, Timeouts, Request-Abbruch, Provider-Fallback, den verbundenen Abfrageablauf, CSP-Hashes, eingebettete Grafiken und HTML-Referenzen ab. Sie ersetzen keine manuelle Browserprüfung mit realen APIs und verschiedenen Bildschirmgrößen.

## Projektstruktur

- `IPLens.html`: erzeugte, direkt ausführbare Anwendung
- `assets/html/index.template.html`: HTML-Template
- `assets/css/app.css`: Anwendungsdesign
- `assets/js/config.js`: zentrale Konfiguration
- `assets/js/app.js`: Anwendungslogik und Übersetzungen
- `assets/vendor/leaflet/`: lesbare Leaflet-Dateien und Base64-gesicherte Originalgrafiken
- `tools/build.py`: Integritätsprüfung und HTML-Build
- `tools/restore_vendor_images.py`: geprüfte Wiederherstellung der PNG-Dateien
- `vendor-integrity.json`: gepinnte Version und SHA-256-Werte
- `tests/`: automatisierte Tests
- `licenses/`: Lizenztexte eingebundener Drittkomponenten

## Leaflet

Leaflet 1.9.4 ist die letzte stabile 1.x-Version und wird für die bestehende 1.x-Integrationsweise verwendet. JavaScript und CSS liegen lesbar unter `assets/vendor/leaflet/`, die Originalgrafiken zusätzlich als Base64-Textdateien. Beim Build werden sie in `IPLens.html` eingebettet, die Grafiken als Data-URIs.

Die SHA-256-Werte von JavaScript und CSS stimmen mit den offiziellen SRI-Hashes überein. Der Build prüft alle hinterlegten Vendor-Hashes vor jeder Erzeugung.

## Lizenz

Der eigene Anwendungscode steht unter der MIT-Lizenz, siehe `LICENSE`. Leaflet steht unter der BSD-2-Clause-Lizenz, siehe `licenses/Leaflet-LICENSE.txt` und `NOTICE.md`.
