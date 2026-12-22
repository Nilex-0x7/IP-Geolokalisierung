# Leaflet 1.9.4

Diese Dateien stammen aus dem offiziellen Leaflet-Release `v1.9.4`:

- Projekt: https://leafletjs.com/
- Quellcode: https://github.com/Leaflet/Leaflet/tree/v1.9.4
- Offizielle CDN-Dateien: https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/
- SRI-Referenz: https://leafletjs.com/install.html

`leaflet.js` und `leaflet.css` entsprechen den auf der Installationsseite veröffentlichten SRI-Hashes. Die fünf Originalgrafiken des Releases liegen als `.png.base64`-Dateien im Verzeichnis `images/` vor. Diese Textdarstellung vermeidet Beschädigungen bei einer ausschließlich textbasierten GitHub-Übertragung.

Der Build in `tools/build.py` prüft alle SHA-256-Werte aus `vendor-integrity.json`. Vorhandene PNG-Dateien werden direkt verwendet. Fehlen sie, decodiert der Build die zugehörige Base64-Datei automatisch. Für die eigenständige `index.html` werden CSS, JavaScript und Grafiken als Data-URIs eingebettet.

Die normalen PNG-Dateien können lokal wiederhergestellt werden:

```sh
python3 tools/restore_vendor_images.py
```

Das Skript verifiziert jede Base64-Quelle vor dem Schreiben. Ein späterer Aufruf mit `--check` prüft die erzeugten PNG-Dateien, ohne etwas zu verändern.

Leaflet steht unter der BSD-2-Clause-Lizenz. Der vollständige Text liegt unter `licenses/Leaflet-LICENSE.txt` und ist auch in der erzeugten `index.html` enthalten.
