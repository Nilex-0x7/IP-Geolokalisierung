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

test("Koordinaten und HTML-Ausgaben werden geprüft", () => {
  const { app } = loadApp();
  assert.equal(app.isValidCoordinates(52.52, 13.405), true);
  assert.equal(app.isValidCoordinates(91, 13.405), false);
  assert.equal(app.isValidCoordinates(52.52, 181), false);
  assert.equal(app.isValidCoordinates(NaN, 13.405), false);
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
      throw new Error(`Unerwartete URL: ${url}`);
    }
  });

  const data = await app.fetchFromApis("9.9.9.10", new AbortController().signal);
  assert.equal(data.source, "ipapi.co");
  assert.equal(data.countryname, "United States");
  assert.equal(calls.length, 2);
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
  assert.equal(model.prefixes[0], "9.9.9.0/24");
  assert.equal(model.address, "Example Address");
  assert.equal(model.abuseContact, "abuse@example.test");
  assert.equal(model.rir, "ARIN");
  assert.equal(model.risStats.originatedV4, 1);
  assert.match(model.ipHash, /^[a-f0-9]{64}$/);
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
