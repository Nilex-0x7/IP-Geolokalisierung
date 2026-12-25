import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const configCode = readFileSync(path.join(ROOT, "assets/js/config.js"), "utf8");
const appCode = readFileSync(path.join(ROOT, "assets/js/app.js"), "utf8");

function loadApp(overrides = {}) {
  const window = {
    console,
    TextEncoder,
    TextDecoder,
    AbortController,
    DOMException,
    Date,
    Blob,
    URL,
    setTimeout,
    clearTimeout,
    crypto: globalThis.crypto,
    ...overrides
  };
  const context = vm.createContext({ window, console });
  vm.runInContext(configCode, context, { filename: "config.js" });
  vm.runInContext(appCode, context, { filename: "app.js" });
  return { app: window.IPLensApp, window };
}

test("IPv4-Adressen werden streng erkannt", () => {
  const { app } = loadApp();
  assert.equal(app.detectIPVersion("9.9.9.10"), "IPv4");
  assert.equal(app.detectIPVersion("192.168.1.1"), "IPv4");
  assert.equal(app.detectIPVersion("256.1.1.1"), null);
  assert.equal(app.detectIPVersion("1.2.3"), null);
  assert.equal(app.detectIPVersion("1.2.3.4.5"), null);
});

test("IPv6-Adressen werden erkannt", () => {
  const { app } = loadApp();
  assert.equal(app.detectIPVersion("2620:fe::fe"), "IPv6");
  assert.equal(app.detectIPVersion("2001:db8::1"), "IPv6");
  assert.equal(app.detectIPVersion("::1"), "IPv6");
  assert.equal(app.detectIPVersion("2001:0db8:85a3:0000:0000:8a2e:0370:7334"), "IPv6");
  assert.equal(app.detectIPVersion("2001:::1"), null);
  assert.equal(app.detectIPVersion("12345::1"), null);
});

test("Normalisierungsfunktionen begrenzen und prüfen Eingaben", () => {
  const { app } = loadApp();
  assert.equal(app.normalizeASN("AS13335"), "13335");
  assert.equal(app.normalizeASN("as64512"), "64512");
  assert.equal(app.normalizeASN("AS123456789012"), "");
  assert.equal(app.normalizeCountryCode(" DE "), "de");
  assert.equal(app.normalizeCountryCode("DEU"), "");
  assert.equal(app.normalizeOptionalBoolean("true"), true);
  assert.equal(app.normalizeOptionalBoolean(0), false);
  assert.equal(app.normalizeOptionalBoolean("unknown"), null);
  assert.equal(app.normalizeEmail("abuse@example.net"), "abuse@example.net");
  assert.equal(app.normalizeEmail("<script>@example.net"), "");
});

test("Status unterscheidet erkannt, nicht erkannt und nicht verfügbar", () => {
  const { app } = loadApp();
  const t = { detected: "erkannt", notDetected: "nicht erkannt", unavailable: "nicht verfügbar" };
  assert.equal(app.formatDetectionStatus(true, t), "erkannt");
  assert.equal(app.formatDetectionStatus(false, t), "nicht erkannt");
  assert.equal(app.formatDetectionStatus(null, t), "nicht verfügbar");
  assert.equal(app.formatDetectionStatus(undefined, t), "nicht verfügbar");
});

test("Koordinaten und HTML-Ausgaben werden geprüft", () => {
  const { app } = loadApp();
  assert.equal(app.isValidCoordinates(52.52, 13.405), true);
  assert.equal(app.isValidCoordinates(91, 13.405), false);
  assert.equal(app.isValidCoordinates(52.52, 181), false);
  assert.equal(app.isValidCoordinates(NaN, 13.405), false);
  assert.equal(Number.isNaN(app.parseCoordinate(null)), true);
  assert.equal(Number.isNaN(app.parseCoordinate("")), true);
  assert.equal(app.parseCoordinate(0), 0);
  assert.equal(app.parseCoordinate("50.11552"), 50.11552);
  assert.equal(app.sanitize("<img src=x onerror=alert(1)>"), "&lt;img src=x onerror=alert(1)&gt;");
  assert.equal(app.sanitize("\"'&"), "&quot;&#039;&amp;");
});

test("IPLens Storage nutzt neue Keys und liest alte Keys als Fallback", () => {
  const values = new Map([["ip_geolocation_language", "de"]]);
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value))
  };
  const { app } = loadApp({ localStorage });
  assert.equal(app.storageGet("iplens_language"), "de");
  values.set("iplens_language", "en");
  assert.equal(app.storageGet("iplens_language"), "en");
});

test("DMS und Lokalzeit berücksichtigen die Sprache", () => {
  const { app } = loadApp();
  assert.match(app.toDMS(52.52, "lat", "de"), /^52° 31' 12\.00" Nord$/);
  assert.match(app.toDMS(-13.405, "lon", "en"), /West$/);
  const formatted = app.formatLocalTime(new Date("2026-01-15T12:00:00Z"), "UTC", "en");
  assert.match(formatted, /2026/);
});

test("Der Export enthält die Quelle und keine Em-Dashes", () => {
  const { app } = loadApp();
  const text = app.buildExportText({
    version: "IPv4",
    ip: "9.9.9.10",
    source: "ipapi.is",
    country: "United States",
    region: "California",
    city: "San Francisco",
    address: "not available",
    postal: "94107",
    timezone: "UTC",
    localTime: "2026-01-15, 12:00:00",
    connectionType: "hosting",
    latDMS: "37° 46' 30.00\" North",
    lonDMS: "122° 24' 30.00\" West",
    org: "Example ISP",
    asnText: "AS13335 | Example ISP",
    hostname: "dns.example",
    isVpn: false,
    isProxy: false,
    isTor: false,
    isBogon: false,
    isMobile: false,
    netPrefix: "9.9.9.0/24",
    netType: "ALLOCATED",
    netName: "Example",
    prefixes: "9.9.9.0/24",
    risOriginatedV4: 1,
    risOriginatedV6: 0,
    risTransitedV4: 2,
    risTransitedV6: 0,
    abuseContact: "abuse@example.net",
    rir: "ARIN",
    ipHash: "abc123"
  }, "en");
  assert.match(text, /Source: ipapi\.is/);
  assert.match(text, /AS13335 \| Example ISP/);
  assert.match(text, /Prefixes announced by the AS \(max\. 5\): 9\.9\.9\.0\/24/);
  assert.match(text, /SHA-256 of the IP: abc123/);
  assert.doesNotMatch(text, /—/);
});

test("Streaming-Antworten werden vor dem vollständigen Lesen begrenzt", async () => {
  const { app } = loadApp();
  const valid = new Response("{\"ok\":true}", { status: 200 });
  assert.equal(await app.readResponseText(valid, 1000), "{\"ok\":true}");

  const tooLarge = new Response("12345678901", { status: 200 });
  await assert.rejects(app.readResponseText(tooLarge, 10), /unerwartet groß/);

  const declaredTooLarge = new Response("{}", {
    status: 200,
    headers: { "content-length": "100" }
  });
  await assert.rejects(app.readResponseText(declaredTooLarge, 10), /unerwartet groß/);
});

test("fetchJson verarbeitet JSON und meldet Timeouts", async () => {
  const success = loadApp({
    fetch: async () => new Response("{\"ok\":true}", { status: 200 })
  });
  const data = await success.app.fetchJson("https://example.test", { timeoutMs: 1000 });
  assert.equal(data.ok, true);

  const timeout = loadApp({
    fetch: (_, { signal }) => new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    })
  });
  await assert.rejects(
    timeout.app.fetchJson("https://example.test", { timeoutMs: 5 }),
    /Zeitüberschreitung/
  );
});

test("fetchJson übernimmt einen externen Abbruch", async () => {
  const controller = new AbortController();
  const { app } = loadApp({
    fetch: (_, { signal }) => new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    })
  });
  const pending = app.fetchJson("https://example.test", {
    signal: controller.signal,
    timeoutMs: 1000
  });
  controller.abort();
  await assert.rejects(pending, error => error.name === "AbortError");
});

test("API-Fallback wechselt bei einem Serverfehler von ipapi.is zu ipapi.co", async () => {
  const calls = [];
  const { app } = loadApp({
    fetch: async url => {
      calls.push(url);
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({ message: "temporär nicht verfügbar" }, 503);
      }
      if (url.startsWith("https://ipapi.co/")) {
        return jsonResponse({
          ip: "9.9.9.10",
          latitude: 37.386,
          longitude: -122.0838,
          country_name: "United States",
          country_code: "US",
          region: "California",
          city: "Mountain View",
          postal: "94035",
          timezone: "America/Los_Angeles",
          org: "Example ISP",
          asn: "AS13335"
        });
      }
      if (url.startsWith("https://api.ipquery.io/")) {
        return jsonResponse({
          ip: "9.9.9.10",
          risk: { is_mobile: false, is_vpn: false, is_proxy: false, is_tor: false }
        });
      }
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const data = await app.fetchFromApis("9.9.9.10", new AbortController().signal);
  assert.equal(data.source, "ipapi.co + ipquery.io");
  assert.equal(data.countryname, "United States");
  assert.equal(data.isVpn, false);
  assert.equal(data.isMobile, false);
  assert.equal(calls.length, 3);
});

test("Das flache ipapi.is-Format wird mit PLZ- und Status-Fallbacks vollständig gelesen", async () => {
  const calls = [];
  const { app } = loadApp({
    fetch: async url => {
      calls.push(url);
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          hostname: "unn-169-150-201-58.datapacket.com",
          is_bogon: false,
          company: "DataCamp Limited",
          asn: "AS212238 Datacamp Limited",
          city: "Frankfurt am Main",
          region: "Hesse",
          country: "Germany",
          lat: 50.11552,
          lon: 8.68417,
          timezone: "Europe/Berlin"
        });
      }
      if (url.startsWith("https://ipwho.is/")) {
        return jsonResponse({ ip: "169.150.201.58", success: true, postal: "60256" });
      }
      if (url.startsWith("https://api.ipquery.io/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          risk: { is_mobile: false, is_vpn: false, is_proxy: false, is_tor: false, is_datacenter: true }
        });
      }
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const data = await app.fetchFromApis("169.150.201.58", new AbortController().signal);
  assert.equal(data.source, "ipapi.is + ipwho.is + ipquery.io");
  assert.equal(data.latitude, 50.11552);
  assert.equal(data.longitude, 8.68417);
  assert.equal(data.countryname, "Germany");
  assert.equal(data.region, "Hesse");
  assert.equal(data.city, "Frankfurt am Main");
  assert.equal(data.postal, "60256");
  assert.equal(data.timezone, "Europe/Berlin");
  assert.equal(data.connectionType, "nicht von der API bereitgestellt");
  assert.equal(data.org, "DataCamp Limited");
  assert.equal(data.asn, "AS212238");
  assert.equal(data.asnOrg, "Datacamp Limited");
  assert.equal(data.hostname, "unn-169-150-201-58.datapacket.com");
  assert.equal(data.isBogon, false);
  assert.equal(data.isVpn, false);
  assert.equal(data.isProxy, false);
  assert.equal(data.isTor, false);
  assert.equal(data.isMobile, false);
  assert.equal(calls.length, 3);
});

test("Fehlende Koordinaten lösen einen Provider-Fallback statt 0,0 aus", async () => {
  const calls = [];
  const { app } = loadApp({
    fetch: async url => {
      calls.push(url);
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          company: "DataCamp Limited",
          asn: "AS212238 Datacamp Limited",
          country: "Germany",
          lat: null,
          lon: ""
        });
      }
      if (url.startsWith("https://ipapi.co/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          latitude: 50.11552,
          longitude: 8.68417,
          country_name: "Germany",
          region: "Hesse",
          city: "Frankfurt am Main",
          postal: "60256",
          timezone: "Europe/Berlin",
          org: "DataCamp Limited",
          asn: "AS212238"
        });
      }
      if (url.startsWith("https://api.ipquery.io/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          risk: { is_mobile: false, is_vpn: false, is_proxy: false, is_tor: false }
        });
      }
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const data = await app.fetchFromApis("169.150.201.58", new AbortController().signal);
  assert.equal(data.source, "ipapi.co + ipquery.io");
  assert.equal(data.connectionType, "nicht von der API bereitgestellt");
  assert.equal(data.latitude, 50.11552);
  assert.equal(data.longitude, 8.68417);
  assert.equal(data.isVpn, false);
  assert.equal(calls.length, 3);
});

test("Fehlende Zusatzdaten bleiben bei Fallback-Fehlern unbekannt", async () => {
  const { app } = loadApp({
    console: { warn() {} },
    fetch: async url => {
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({
          ip: "169.150.201.58",
          is_bogon: false,
          country: "Germany",
          city: "Frankfurt am Main",
          lat: 50.11552,
          lon: 8.68417
        });
      }
      throw new Error("Fallback offline");
    }
  });

  const data = await app.fetchFromApis("169.150.201.58", new AbortController().signal);
  assert.equal(data.source, "ipapi.is");
  assert.equal(data.postal, "");
  assert.equal(data.isBogon, false);
  assert.equal(data.isVpn, null);
  assert.equal(data.isProxy, null);
  assert.equal(data.isTor, null);
  assert.equal(data.isMobile, null);
});

test("Vollständige Primärdaten lösen keine Zusatzabfragen aus", async () => {
  const calls = [];
  const { app } = loadApp({
    fetch: async url => {
      calls.push(url);
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({
          ip: "9.9.9.10",
          location: {
            latitude: 37.386,
            longitude: -122.0838,
            country: "United States",
            zip: "94035"
          },
          is_mobile: false,
          is_bogon: false,
          is_vpn: true,
          is_proxy: false,
          is_tor: false
        });
      }
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const data = await app.fetchFromApis("9.9.9.10", new AbortController().signal);
  assert.equal(data.source, "ipapi.is");
  assert.equal(data.postal, "94035");
  assert.equal(data.isVpn, true);
  assert.equal(calls.length, 1);
});

test("performLookup verbindet Provider-, RIPEstat- und Nominatim-Daten", async () => {
  const { app } = loadApp({
    fetch: async url => {
      if (url.startsWith("https://api.ipapi.is/")) {
        return jsonResponse({
          ip: "9.9.9.10",
          location: {
            latitude: 37.386,
            longitude: -122.0838,
            country: "United States",
            country_code: "US",
            state: "California",
            city: "Mountain View",
            zip: "94035",
            timezone: "America/Los_Angeles"
          },
          company: { name: "Example ISP", type: "hosting" },
          asn: { asn: 13335, org: "Example ISP", rir: "ARIN" },
          hostname: "dns.example",
          is_mobile: false,
          is_bogon: false,
          is_vpn: false,
          is_proxy: false,
          is_tor: false,
          rir: "ARIN"
        });
      }
      if (url.includes("/as-overview/")) {
        return jsonResponse({ data: { holder: "Example ISP" } });
      }
      if (url.includes("/announced-prefixes/")) {
        return jsonResponse({ data: { prefixes: [{ prefix: "9.9.9.0/24" }] } });
      }
      if (url.includes("/network-info/")) {
        return jsonResponse({ data: { prefix: "9.9.9.0/24" } });
      }
      if (url.startsWith("https://nominatim.openstreetmap.org/reverse")) {
        return jsonResponse({ display_name: "Example Address" });
      }
      if (url.includes("/abuse-contact-finder/")) {
        return jsonResponse({ data: { abuse_contacts: ["abuse@example.test"] } });
      }
      if (url.includes("/whois/")) {
        return jsonResponse({ data: { records: [[{ key: "source", value: "ARIN" }]] } });
      }
      if (url.includes("/ris-prefixes/")) {
        return jsonResponse({
          data: {
            stats: {
              originating: { v4: 1, v6: 0 },
              transiting: { v4: 2, v6: 0 }
            }
          }
        });
      }
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const model = await app.performLookup("9.9.9.10", "IPv4", new AbortController().signal);
  assert.equal(model.input, "9.9.9.10");
  assert.equal(model.data.ip, "9.9.9.10");
  assert.equal(model.asnNumber, "13335");
  assert.equal(model.data.connectionType, "hosting");
  assert.equal(model.prefixes[0], "9.9.9.0/24");
  assert.equal(model.address, "Example Address");
  assert.equal(model.abuseContact, "abuse@example.test");
  assert.equal(model.rir, "ARIN");
  assert.equal(model.risStats.originatedV4, 1);
  assert.match(model.ipHash, /^[a-f0-9]{64}$/);
});

test("RIS-Statistiken lesen das aktuelle counts-Format einschließlich Nullwerten", async () => {
  const { app } = loadApp({
    fetch: async url => {
      assert.equal(url, "https://stat.ripe.net/data/ris-prefixes/data.json?resource=212238");
      return jsonResponse({
        data: {
          counts: {
            v4: { originating: 3954, transiting: 0 },
            v6: { originating: 804, transiting: 0 }
          }
        }
      });
    }
  });

  const stats = await app.fetchRISPrefixesStats("AS212238", new AbortController().signal);
  assert.equal(stats.originatedV4, 3954);
  assert.equal(stats.originatedV6, 804);
  assert.equal(stats.transitedV4, 0);
  assert.equal(stats.transitedV6, 0);
});

test("RIS-Statistiken bleiben mit dem bisherigen stats-Format kompatibel", async () => {
  const { app } = loadApp({
    fetch: async () => jsonResponse({
      data: {
        stats: {
          originating: { v4: 1, v6: 2 },
          transiting: { v4: 3, v6: 4 }
        }
      }
    })
  });

  const stats = await app.fetchRISPrefixesStats("AS13335", new AbortController().signal);
  assert.equal(stats.originatedV4, 1);
  assert.equal(stats.originatedV6, 2);
  assert.equal(stats.transitedV4, 3);
  assert.equal(stats.transitedV6, 4);
});

function createLeafletStub() {
  class TileLayer {
    constructor(url, options) {
      this.handlers = {};
      this.initialize(url, options);
    }

    static extend(definition) {
      class ExtendedTileLayer extends TileLayer {}
      Object.assign(ExtendedTileLayer.prototype, definition);
      return ExtendedTileLayer;
    }

    initialize(url, options) {
      this._url = url;
      this.options = options;
    }

    on(names, handler) {
      for (const name of names.split(" ")) {
        (this.handlers[name] ||= []).push(handler);
      }
    }

    getTileUrl(coords) {
      return `https://tile.openstreetmap.org/${coords.z}/${coords.x}/${coords.y}.png`;
    }

    _tileOnLoad(done, tile) {
      done(null, tile);
    }

    _tileOnError(done, tile, error) {
      done(error, tile);
    }
  }
  return { TileLayer };
}

async function flushTileFetch() {
  await new Promise(resolve => setTimeout(resolve, 0));
}

test("Kartenkacheln senden die IPLens-Kennung und geben Blob-URLs frei", async () => {
  const revoked = [];
  let request;
  const { app } = loadApp({
    L: createLeafletStub(),
    document: { createElement: () => ({ alt: "", src: "" }), addEventListener: () => {} },
    URL: {
      createObjectURL: () => "blob:iplens-tile",
      revokeObjectURL: url => revoked.push(url)
    },
    fetch: async (url, options) => {
      request = { url, options };
      return { ok: true, status: 200, blob: async () => new Blob(["tile"], { type: "image/png" }) };
    }
  });

  const layer = app.createMapTileLayer();
  let doneArgs;
  const tile = layer.createTile({ z: 10, x: 1, y: 2 }, (...args) => { doneArgs = args; });
  await flushTileFetch();

  assert.equal(request.url, "https://tile.openstreetmap.org/10/1/2.png");
  assert.equal(request.options.headers["X-Requested-With"], "IPLens/1.2.0");
  assert.equal(request.options.mode, "cors");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.cache, "default");
  assert.equal(request.options.referrerPolicy, "strict-origin-when-cross-origin");
  assert.equal(tile.src, "blob:iplens-tile");
  assert.equal(layer.options.maxZoom, 19);
  assert.match(layer.options.attribution, /OpenStreetMap/);

  tile.onload();
  assert.equal(doneArgs[0], null);
  assert.equal(doneArgs[1], tile);
  assert.deepEqual(revoked, ["blob:iplens-tile"]);
});

test("Kartenkacheln melden HTTP-Fehler an Leaflet", async () => {
  const { app } = loadApp({
    L: createLeafletStub(),
    document: { createElement: () => ({ alt: "", src: "" }), addEventListener: () => {} },
    URL: { createObjectURL: () => "blob:unused", revokeObjectURL: () => {} },
    fetch: async () => ({ ok: false, status: 403 })
  });

  const layer = app.createMapTileLayer();
  let doneArgs;
  const tile = layer.createTile({ z: 10, x: 1, y: 2 }, (...args) => { doneArgs = args; });
  await flushTileFetch();

  assert.match(doneArgs[0].message, /HTTP 403/);
  assert.equal(doneArgs[1], tile);
});

test("Beim Kartenabbruch wird der Kachel-Request abgebrochen", async () => {
  let requestSignal;
  let doneCalled = false;
  const { app } = loadApp({
    L: createLeafletStub(),
    document: { createElement: () => ({ alt: "", src: "" }), addEventListener: () => {} },
    URL: { createObjectURL: () => "blob:unused", revokeObjectURL: () => {} },
    fetch: async (_, { signal }) => {
      requestSignal = signal;
      return new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
      });
    }
  });

  const layer = app.createMapTileLayer();
  const tile = layer.createTile({ z: 10, x: 1, y: 2 }, () => { doneCalled = true; });
  layer.handlers.tileabort[0]({ tile });
  await flushTileFetch();

  assert.equal(requestSignal.aborted, true);
  assert.equal(doneCalled, false);
});

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    body: {
      getReader: () => {
        const bytes = new TextEncoder().encode(JSON.stringify(body));
        let sent = false;
        return {
          read: async () => sent ? { done: true, value: undefined } : (sent = true, { done: false, value: bytes })
        };
      }
    },
    text: async () => JSON.stringify(body)
  };
}
