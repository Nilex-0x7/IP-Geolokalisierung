import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const html = readFileSync(path.join(ROOT, "IPLens.html"), "utf8");

test("Die HTML-Datei ist eigenständig und enthält keine veraltete Referenz", () => {
  assert.match(html, /v1\.2\.0/);
  assert.match(html, /Leaflet 1\.9\.4/);
  assert.match(html, /<title>IPLens v1\.2\.0<\/title>/);
  assert.match(html, /<h1 id="mainTitle">IPLens<\/h1>/);
  assert.match(html, /window\.IPLensAssets/);
  assert.match(html, /class="button-primary button-compact" id="showUpdateButton"/);
  const compactButtonStyle = html.match(/\.side-actions \.button-compact \{([^}]+)\}/);
  assert.ok(compactButtonStyle, "Stil der kompakten Update-Schaltfläche fehlt");
  assert.match(compactButtonStyle[1], /background: var\(--primary-soft\);/);
  assert.match(compactButtonStyle[1], /color: var\(--primary-hover\);/);
  assert.doesNotMatch(html, /resetSettingsButton|statusSettingsReset/);
  assert.match(html, /BSD 2-Clause License/);
  assert.match(html, /Copyright \(c\) 2010-2023, Volodymyr Agafonkin/);
  assert.doesNotMatch(html, /<script[^>]+src\s*=/i);
  assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet/i);
  assert.doesNotMatch(html, /secunis\.de/i);
  assert.doesNotMatch(html, /\/leaflet\/leaflet/i);
  assert.doesNotMatch(html, /—/);
});

test("Abfragen und Zurücksetzen entsprechen den KRYPTGEN-Schaltflächen", () => {
  const lookupStyle = html.match(/#lookupButton \{([^}]+)\}/);
  assert.ok(lookupStyle, "Stil der Abfragen-Schaltfläche fehlt");
  assert.match(lookupStyle[1], /border-color: var\(--primary\);/);
  assert.match(lookupStyle[1], /background: #fff;/);
  assert.match(lookupStyle[1], /color: var\(--primary\);/);
  assert.match(lookupStyle[1], /box-shadow: none;/);

  const lookupDisabledStyle = html.match(/#lookupButton:disabled \{([^}]+)\}/);
  assert.ok(lookupDisabledStyle, "Deaktivierter Stil der Abfragen-Schaltfläche fehlt");
  assert.match(lookupDisabledStyle[1], /border-color: rgba\(22, 163, 106, 0\.35\);/);
  assert.match(lookupDisabledStyle[1], /background: #fff;/);
  assert.match(lookupDisabledStyle[1], /color: rgba\(22, 163, 106, 0\.45\);/);
  assert.match(lookupDisabledStyle[1], /opacity: 0\.43;/);

  const dangerStyle = html.match(/\.button-danger \{([^}]+)\}/);
  assert.ok(dangerStyle, "Stil der Zurücksetzen-Schaltfläche fehlt");
  assert.match(dangerStyle[1], /border-color: var\(--danger\);/);
  assert.match(dangerStyle[1], /background: #fff;/);
  assert.match(dangerStyle[1], /color: var\(--danger\);/);
  assert.match(dangerStyle[1], /box-shadow: none;/);

  const dangerDisabledStyle = html.match(/\.button-danger:disabled \{([^}]+)\}/);
  assert.ok(dangerDisabledStyle, "Deaktivierter Stil der Zurücksetzen-Schaltfläche fehlt");
  assert.match(dangerDisabledStyle[1], /border-color: rgba\(230, 0, 0, 0\.30\);/);
  assert.match(dangerDisabledStyle[1], /background: #fff;/);
  assert.match(dangerDisabledStyle[1], /color: rgba\(230, 0, 0, 0\.45\);/);
  assert.match(dangerDisabledStyle[1], /opacity: 0\.43;/);

  assert.match(html, /#lookupButton:hover:not\(:disabled\) \{\s*transform: none;\s*border-color: var\(--primary\);\s*background: rgba\(22, 163, 106, 0\.08\);\s*box-shadow: none;\s*\}/);
  assert.match(html, /\.button-danger:hover:not\(:disabled\) \{\s*transform: none;\s*background: rgba\(230, 0, 0, 0\.07\);\s*box-shadow: none;\s*\}/);
  assert.match(html, /#lookupButton:active:not\(:disabled\) \{\s*transform: none;\s*background: rgba\(22, 163, 106, 0\.14\);\s*\}/);
  assert.match(html, /\.button-danger:active:not\(:disabled\) \{\s*transform: none;\s*background: rgba\(230, 0, 0, 0\.12\);\s*\}/);
});

test("Der Ladekreis entspricht dem doppelten KRYPTGEN-Ring", () => {
  const loaderStyle = html.match(/\.loader \{([^}]+)\}/);
  assert.ok(loaderStyle, "Stil des Ladekreises fehlt");
  assert.match(loaderStyle[1], /position: relative;/);
  assert.match(loaderStyle[1], /width: 34px;/);
  assert.match(loaderStyle[1], /height: 34px;/);
  assert.match(loaderStyle[1], /margin: 14px auto 4px;/);
  assert.doesNotMatch(loaderStyle[1], /(?:border|animation):/);

  const sharedRingStyle = html.match(/\.loader::before,\s*\.loader::after \{([^}]+)\}/);
  assert.ok(sharedRingStyle, "Gemeinsamer Ring-Stil fehlt");
  assert.match(sharedRingStyle[1], /content: "";/);
  assert.match(sharedRingStyle[1], /position: absolute;/);
  assert.match(sharedRingStyle[1], /border: 3px solid transparent;/);

  const outerRingStyle = html.match(/\n\.loader::before \{([^}]+)\}/);
  assert.ok(outerRingStyle, "Äußerer Ring fehlt");
  assert.match(outerRingStyle[1], /inset: 0;/);
  assert.match(outerRingStyle[1], /border-top-color: var\(--primary\);/);
  assert.match(outerRingStyle[1], /border-right-color: var\(--primary\);/);
  assert.match(outerRingStyle[1], /border-bottom-color: var\(--primary\);/);
  assert.match(outerRingStyle[1], /animation: spin 0\.9s cubic-bezier\(0\.4, 0, 0\.2, 1\) infinite;/);

  const innerRingStyle = html.match(/\n\n\.loader::after \{([^}]+)\}/);
  assert.ok(innerRingStyle, "Innerer Ring fehlt");
  assert.match(innerRingStyle[1], /inset: 6px;/);
  assert.match(innerRingStyle[1], /border-top-color: rgba\(22, 163, 106, 0\.30\);/);
  assert.match(innerRingStyle[1], /border-left-color: rgba\(22, 163, 106, 0\.30\);/);
  assert.match(innerRingStyle[1], /border-bottom-color: rgba\(22, 163, 106, 0\.30\);/);
  assert.match(innerRingStyle[1], /animation: spin-reverse 1\.3s cubic-bezier\(0\.4, 0, 0\.2, 1\) infinite;/);

  assert.match(html, /@keyframes spin \{\s*0% \{ transform: rotate\(0deg\); \}\s*100% \{ transform: rotate\(360deg\); \}\s*\}/);
  assert.match(html, /@keyframes spin-reverse \{\s*0% \{ transform: rotate\(360deg\); \}\s*100% \{ transform: rotate\(0deg\); \}\s*\}/);
  assert.match(html, /\.loader::before, \.loader::after \{ animation: none; \}/);
  assert.match(html, /<div id="loader" class="loader" role="status" aria-label="Lädt" hidden><\/div>/);
});

test("Karte und Ergebnisgruppen verwenden die gewünschte Reihenfolge", () => {
  const mapPosition = html.indexOf('<section class="panel result-panel" id="mapPanel"');
  const resultPosition = html.indexOf('<section class="panel result-panel" id="resultPanel"');
  assert.ok(mapPosition >= 0 && resultPosition >= 0, "Karten- oder Ergebnisbereich fehlt");
  assert.ok(mapPosition < resultPosition, "Die Karte muss vor dem Ergebnis stehen");

  const renderStart = html.indexOf('const resultBox = document.getElementById("result");');
  assert.ok(renderStart >= 0, "Ergebnis-Rendering fehlt");
  const renderEnd = html.indexOf("const exportSection =", renderStart);
  assert.ok(renderEnd > renderStart, "Ende des Ergebnis-Renderings fehlt");
  const render = html.slice(renderStart, renderEnd);
  const groups = Array.from(
    render.matchAll(/sanitize\(t\.(groupSecurity|groupLocation|groupNetwork|groupRouting|groupSource)\)/g),
    match => match[1]
  );
  assert.deepEqual(groups, ["groupSecurity", "groupLocation", "groupNetwork", "groupRouting", "groupSource"]);
});

test("Die Prefix-Liste wird eindeutig als AS-weite Angabe beschriftet", () => {
  assert.match(html, /Vom AS angekündigte Prefixe \(max\. 5\)/);
  assert.match(html, /Prefixes announced by the AS \(max\. 5\)/);
});

test("Ein fehlender Verbindungstyp wird als fehlende API-Angabe bezeichnet", () => {
  assert.match(html, /connectionTypeNotProvided: "nicht von der API bereitgestellt"/);
  assert.match(html, /connectionTypeNotProvided: "not provided by the API"/);
});

test("PLZ- und Status-Fallbacks sind in CSP und Datenschutz deklariert", () => {
  assert.ok(html.includes('https://ipwho.is/${encodeURIComponent(ip)}?fields=ip,success,postal'));
  assert.ok(html.includes('https://api.ipquery.io/${encodeURIComponent(ip)}'));
  assert.match(html, /ipwho\.is beziehungsweise IPQuery/);
  assert.match(html, /ipwho\.is and IPQuery/);
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)?.[1] || "";
  assert.ok(csp.includes("https://ipwho.is"));
  assert.ok(csp.includes("https://api.ipquery.io"));
});

test("Kartenkacheln verwenden die OSM-App-Kennung für lokale Dateien", () => {
  assert.ok(html.includes('"X-Requested-With": `IPLens/${APP_VERSION.replace(/^v/, "")}`'));
  assert.match(html, /global\.URL\.createObjectURL\(blob\)/);
  assert.match(html, /global\.URL\.revokeObjectURL\(objectUrl\)/);
  assert.match(html, /cache: "default"/);

  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)?.[1] || "";
  const connectSrc = csp.match(/connect-src ([^;]+)/)?.[1] || "";
  const imgSrc = csp.match(/img-src ([^;]+)/)?.[1] || "";
  assert.ok(connectSrc.includes("https://tile.openstreetmap.org"), "Tile-fetch fehlt in connect-src");
  assert.ok(!imgSrc.includes("https://tile.openstreetmap.org"), "Tile-Host ist nicht mehr in img-src nötig");
});

test("Alle Inline-Skripte sind durch die CSP-Hashes abgedeckt", () => {
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
  assert.equal(scripts.length, 4);
  const cspMatch = html.match(/Content-Security-Policy" content="([^"]+)"/);
  assert.ok(cspMatch, "CSP-Meta-Tag fehlt");
  const csp = cspMatch[1];
  for (const script of scripts) {
    const hash = createHash("sha256").update(script, "utf8").digest("base64");
    assert.ok(csp.includes(`'sha256-${hash}'`), `CSP-Hash fehlt für ein Skript: ${hash}`);
  }
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/);
});

test("Externe Dienste und eingebettete Grafiken sind korrekt deklariert", () => {
  const cspMatch = html.match(/Content-Security-Policy" content="([^"]+)"/);
  assert.ok(cspMatch);
  const csp = cspMatch[1];
  for (const host of [
    "https://api.ipapi.is",
    "https://ipapi.co",
    "https://ipwho.is",
    "https://api.ipquery.io",
    "https://stat.ripe.net",
    "https://nominatim.openstreetmap.org",
    "https://flagcdn.com",
    "https://tile.openstreetmap.org"
  ]) {
    assert.ok(csp.includes(host), `CSP enthält nicht ${host}`);
  }
  const embeddedPngs = html.match(/data:image\/png;base64,/g) || [];
  assert.ok(embeddedPngs.length >= 6, "Leaflet-Grafiken wurden nicht vollständig eingebettet");
  assert.match(html, /data:image\/svg\+xml;base64,/);
});
