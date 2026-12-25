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
  assert.match(html, /BSD 2-Clause License/);
  assert.match(html, /Copyright \(c\) 2010-2023, Volodymyr Agafonkin/);
  assert.doesNotMatch(html, /<script[^>]+src\s*=/i);
  assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet/i);
  assert.doesNotMatch(html, /secunis\.de/i);
  assert.doesNotMatch(html, /\/leaflet\/leaflet/i);
  assert.doesNotMatch(html, /—/);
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
