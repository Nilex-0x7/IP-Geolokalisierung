(function (global) {
  "use strict";

  const config = global.IPLensConfig;
  if (!config) throw new Error("IPLensConfig is missing.");

  const APP_VERSION = config.appVersion;
  const UPDATE_NOTICE_ID = config.updateNoticeId;
  const FETCH_TIMEOUT_MS = config.fetchTimeoutMs;
  const MAX_RESPONSE_BYTES = config.maxResponseBytes;
  const DEFAULT_SETTINGS = Object.freeze({
    updateNotice: true,
    map: true,
    reverseGeocoding: true,
    ripeDetails: true,
    flags: true
  });

  const translations = {
    de: {
      mainTitle: "IPLens",
      heroSubtitle: "IP-Lokalisierung über IPv4/IPv6 mit Netzwerk-Kontext.",
      menuLabel: "Menü",
      navLanguage: "Sprache",
      navSettings: "Einstellungen",
      navAbout: "Über",
      languageTitle: "Sprache",
      languageNote: "Die Auswahl wird nur lokal in diesem Browser gespeichert. Ein Sprachwechsel löst keine neue API-Abfrage aus.",
      settingsTitle: "Einstellungen",
      settingUpdateNoticeLabel: "Update-Hinweis beim Start anzeigen",
      settingMapLabel: "Karte und OpenStreetMap-Kacheln laden",
      settingReverseGeocodingLabel: "Adressauflösung über Nominatim",
      settingRipeDetailsLabel: "Erweiterte Netzwerkdaten über RIPEstat",
      settingFlagsLabel: "Länderflaggen über flagcdn.com laden",
      settingsNote: "Optionale externe Abfragen lassen sich einzeln deaktivieren. Änderungen an Adressauflösung und RIPEstat gelten für die nächste Abfrage.",
      showUpdateButton: "Update-Hinweis anzeigen",
      aboutTitle: "Über dieses Tool",
      aboutText: "Clientseitiges Werkzeug für IP-, Standort-, ASN- und Routinginformationen. Der eigene Code steht unter der MIT-Lizenz.",
      aboutVersion: "Quelloffen",
      aboutLeaflet: "BSD-2-Clause, vollständig in dieser HTML-Datei eingebettet.",
      aboutLicense: "MIT-Lizenz",
      lookupTitle: "Abfrage",
      lookupIntro: "Gib eine öffentliche IPv4- oder IPv6-Adresse ein, um Standort-, ASN- und Routingdaten abzurufen.",
      inputLabel: "IP-Adresse eingeben",
      inputPlaceholder: "z. B. 9.9.9.10 oder 2620:fe::fe",
      lookupButton: "Abfragen",
      loading: "Lädt...",
      resetButton: "Zurücksetzen",
      resultTitle: "Ergebnis",
      mapTitle: "Karte",
      mapAriaLabel: "Karte des ermittelten Standorts",
      exportTitle: "Export",
      privacyTitle: "Wichtige Hinweise",
      privacyText1: "Die Verarbeitung und Darstellung erfolgen clientseitig in deinem Browser. Die eingegebene IP-Adresse wird direkt an ipapi.is und bei Bedarf an ipapi.co übertragen. Fehlen Postleitzahl oder Statusangaben, werden zusätzlich ipwho.is beziehungsweise IPQuery abgefragt. Das Tool besitzt keinen eigenen Backend-Server und speichert keine Abfragedaten auf einem Server.",
      privacyText2: "Je nach Einstellungen werden Koordinaten an Nominatim, Netzwerkdaten an RIPEstat, Kartenkacheln an OpenStreetMap und Länderflaggen an flagcdn.com übertragen. Leaflet 1.9.4 ist vollständig in dieser HTML-Datei eingebettet. Externe Anbieter erhalten technisch bedingt Verbindungsdaten wie die öffentliche IP-Adresse deines Geräts.",
      privacyText3: "Der TXT-Export wird lokal im Browser erzeugt. Eine Abfrage des eigenen Gerätestandorts findet nicht statt.",
      privacyText4: "Persistent gespeichert werden nur Sprache, Einstellungen und der Status des Update-Hinweises in localStorage, mit sessionStorage als Fallback. Eingegebene IP-Adressen und Ergebnisse werden nicht persistent gespeichert.",
      copyrightText: "© 2027 Nilex-0x7",
      updateBadge: "Update-Hinweis",
      updateButton: "Verstanden",
      updateItems: [
        "Grüne Oberfläche mit Sprach-, Einstellungs- und Info-Panel",
        "Leaflet 1.9.4 sowie Marker-Grafiken direkt in der HTML-Datei",
        "Sprachwechsel ohne erneute API-Abfragen",
        "Abbruch alter Anfragen und Schutz vor veralteten Antworten",
        "Streaming-Limit für API-Antworten und Export inklusive Quelle",
        "Einzelne Datenschutzeinstellungen für optionale externe Dienste"
      ],
      statusEmpty: "Bitte gib eine IP-Adresse ein.",
      statusInvalid: "Bitte gib eine gültige IPv4- oder IPv6-Adresse ein.",
      statusLoadError: "Fehler beim Laden der Daten:",
      statusSuccess: "Die Abfrage wurde abgeschlossen.",
      statusReset: "Eingabe und Ergebnisse wurden zurückgesetzt.",
      invalidJson: "Ein externer Dienst hat keine gültige JSON-Antwort geliefert.",
      requestTimeout: "Zeitüberschreitung bei der API-Abfrage.",
      responseTooLarge: "Die Antwort eines externen Dienstes ist unerwartet groß.",
      noGeoData: "Konnte keine gültigen Geodaten abrufen.",
      invalidCoords: "Ungültige Koordinaten von der API erhalten.",
      cryptoUnavailable: "SHA-256 ist in diesem Browser-Kontext nicht verfügbar.",
      downloadEmpty: "Es sind noch keine Daten zum Speichern vorhanden.",
      copySuccess: "Der Export wurde in die Zwischenablage kopiert.",
      copyError: "Das Kopieren in die Zwischenablage war nicht möglich.",
      resultLabelIp: "IP",
      resultLabelCountry: "Land",
      resultLabelRegion: "Region",
      resultLabelCity: "Ort",
      resultLabelAddress: "Adresse",
      resultLabelPostal: "Postleitzahl",
      resultLabelTimezone: "Zeitzone",
      resultLabelConnectionType: "Verbindungstyp",
      connectionTypeNotProvided: "nicht von der API bereitgestellt",
      resultLabelLatitude: "Breitengrad",
      resultLabelLongitude: "Längengrad",
      resultLabelProvider: "Provider / ISP",
      resultLabelAsn: "Autonomes System / ASN",
      resultLabelHostname: "Hostname",
      resultLabelNetworkInfo: "Netzwerk-Info",
      resultLabelPrefixes: "Vom AS angekündigte Prefixe (max. 5)",
      resultLabelRis: "RIS Prefix Stats",
      resultLabelAbuse: "Abuse-Kontakt",
      resultLabelRir: "RIR / Regional Internet Registry",
      resultLabelHash: "SHA-256 der IP",
      groupLocation: "Standort",
      groupNetwork: "Netzwerk und Provider",
      groupSecurity: "Sicherheits- und Netzwerkstatus",
      groupRouting: "Routing und technische Daten",
      groupSource: "Quelle und Prüfsumme",
      networkPrefixLabel: "Netzwerk-Prefix",
      networkTypeLabel: "Netzwerktyp",
      networkHolderLabel: "Holder",
      risOriginatedV4Label: "Originated IPv4",
      risOriginatedV6Label: "Originated IPv6",
      risTransitedV4Label: "Transited IPv4",
      risTransitedV6Label: "Transited IPv6",
      exportAllData: "Alle angezeigten Daten zum Kopieren / Speichern",
      exportSave: "Als TXT speichern",
      exportCopy: "In die Zwischenablage kopieren",
      detected: "erkannt",
      notDetected: "nicht erkannt",
      vpn: "VPN",
      proxy: "Proxy",
      tor: "Tor",
      bogon: "Bogon",
      mobile: "Mobilfunk",
      badgeMobile: "Mobil",
      badgeBogon: "Bogon",
      badgeSuspicious: "Verdächtig",
      unknown: "unbekannt",
      unavailable: "nicht verfügbar",
      notPublic: "nicht öffentlich verfügbar",
      noneFound: "keine gefunden",
      disabledBySettings: "in den Einstellungen deaktiviert",
      version4: "IPv4",
      version6: "IPv6",
      localTimeLabel: "Lokalzeit",
      addressNotAvailable: "nicht verfügbar",
      sourceLabel: "Quelle",
      filePrefix: "iplens",
      popupIsp: "ISP",
      north: "Nord",
      south: "Süd",
      east: "Ost",
      west: "West"
    },
    en: {
      mainTitle: "IPLens",
      heroSubtitle: "IP geolocation via IPv4/IPv6 with network context.",
      menuLabel: "Menu",
      navLanguage: "Language",
      navSettings: "Settings",
      navAbout: "About",
      languageTitle: "Language",
      languageNote: "Your choice is stored only locally in this browser. Changing the language does not trigger a new API lookup.",
      settingsTitle: "Settings",
      settingUpdateNoticeLabel: "Show update notice at startup",
      settingMapLabel: "Load map and OpenStreetMap tiles",
      settingReverseGeocodingLabel: "Reverse geocoding via Nominatim",
      settingRipeDetailsLabel: "Extended network data via RIPEstat",
      settingFlagsLabel: "Load country flags from flagcdn.com",
      settingsNote: "Optional external requests can be disabled individually. Changes to reverse geocoding and RIPEstat apply to the next lookup.",
      showUpdateButton: "Show update notice",
      aboutTitle: "About this tool",
      aboutText: "Client-side tool for IP, location, ASN, and routing information. The original code is released under the MIT license.",
      aboutVersion: "Source-available",
      aboutLeaflet: "BSD-2-Clause, fully embedded in this HTML file.",
      aboutLicense: "MIT license",
      lookupTitle: "Lookup",
      lookupIntro: "Enter a public IPv4 or IPv6 address to retrieve location, ASN, and routing data.",
      inputLabel: "Enter IP address",
      inputPlaceholder: "e.g. 9.9.9.10 or 2620:fe::fe",
      lookupButton: "Query",
      loading: "Loading...",
      resetButton: "Reset",
      resultTitle: "Result",
      mapTitle: "Map",
      mapAriaLabel: "Map of the detected location",
      exportTitle: "Export",
      privacyTitle: "Important information",
      privacyText1: "Processing and display take place client-side in your browser. The IP address you enter is sent directly to ipapi.is and, if needed, to ipapi.co. If the postal code or status flags are missing, ipwho.is and IPQuery are queried as additional fallbacks. This tool has no backend server of its own and does not store lookup data on a server.",
      privacyText2: "Depending on your settings, coordinates are sent to Nominatim, network data to RIPEstat, map tiles to OpenStreetMap, and country flags to flagcdn.com. Leaflet 1.9.4 is fully embedded in this HTML file. External providers technically receive connection data such as your device's public IP address.",
      privacyText3: "The TXT export is generated locally in the browser. This application does not request your device location.",
      privacyText4: "Only your language, settings, and the update notice status are stored persistently in localStorage, with sessionStorage as a fallback. Entered IP addresses and results are not stored persistently.",
      copyrightText: "© 2027 Nilex-0x7",
      updateBadge: "Update notice",
      updateButton: "Got it",
      updateItems: [
        "Green interface with language, settings, and about panels",
        "Leaflet 1.9.4 and marker graphics embedded directly in the HTML file",
        "Language changes without repeated API lookups",
        "Aborting obsolete requests and protection against stale responses",
        "Streaming limit for API responses and export including the source",
        "Individual privacy settings for optional external services"
      ],
      statusEmpty: "Please enter an IP address.",
      statusInvalid: "Please enter a valid IPv4 or IPv6 address.",
      statusLoadError: "Error loading data:",
      statusSuccess: "The lookup has completed.",
      statusReset: "Input and results have been reset.",
      invalidJson: "An external service did not return a valid JSON response.",
      requestTimeout: "The API request timed out.",
      responseTooLarge: "The response from an external service is unexpectedly large.",
      noGeoData: "Could not retrieve valid geolocation data.",
      invalidCoords: "Invalid coordinates received from API.",
      cryptoUnavailable: "SHA-256 is unavailable in this browser context.",
      downloadEmpty: "There is no data to save yet.",
      copySuccess: "The export has been copied to the clipboard.",
      copyError: "Copying to the clipboard was not possible.",
      resultLabelIp: "IP",
      resultLabelCountry: "Country",
      resultLabelRegion: "Region",
      resultLabelCity: "City",
      resultLabelAddress: "Address",
      resultLabelPostal: "Postal code",
      resultLabelTimezone: "Time zone",
      resultLabelConnectionType: "Connection type",
      connectionTypeNotProvided: "not provided by the API",
      resultLabelLatitude: "Latitude",
      resultLabelLongitude: "Longitude",
      resultLabelProvider: "Provider / ISP",
      resultLabelAsn: "Autonomous System / ASN",
      resultLabelHostname: "Hostname",
      resultLabelNetworkInfo: "Network info",
      resultLabelPrefixes: "Prefixes announced by the AS (max. 5)",
      resultLabelRis: "RIS prefix stats",
      resultLabelAbuse: "Abuse contact",
      resultLabelRir: "RIR / Regional Internet Registry",
      resultLabelHash: "SHA-256 of the IP",
      groupLocation: "Location",
      groupNetwork: "Network and provider",
      groupSecurity: "Security and network status",
      groupRouting: "Routing and technical data",
      groupSource: "Source and checksum",
      networkPrefixLabel: "Network prefix",
      networkTypeLabel: "Network type",
      networkHolderLabel: "Holder",
      risOriginatedV4Label: "Originated IPv4",
      risOriginatedV6Label: "Originated IPv6",
      risTransitedV4Label: "Transited IPv4",
      risTransitedV6Label: "Transited IPv6",
      exportAllData: "All displayed data for copying / saving",
      exportSave: "Save as TXT",
      exportCopy: "Copy to clipboard",
      detected: "detected",
      notDetected: "not detected",
      vpn: "VPN",
      proxy: "Proxy",
      tor: "Tor",
      bogon: "Bogon",
      mobile: "Mobile",
      badgeMobile: "Mobile",
      badgeBogon: "Bogon",
      badgeSuspicious: "Suspicious",
      unknown: "unknown",
      unavailable: "not available",
      notPublic: "not publicly available",
      noneFound: "none found",
      disabledBySettings: "disabled in settings",
      version4: "IPv4",
      version6: "IPv6",
      localTimeLabel: "Local time",
      addressNotAvailable: "not available",
      sourceLabel: "Source",
      filePrefix: "iplens",
      popupIsp: "ISP",
      north: "North",
      south: "South",
      east: "East",
      west: "West"
    }
  };

  let currentLang = "de";
  let settings = { ...DEFAULT_SETTINGS };
  let map = null;
  let marker = null;
  let statusTimeout = null;
  let lastExportText = "";
  let lastResult = null;
  let activeLookupController = null;
  let lookupSequence = 0;
  let lastFocusedElement = null;
  let openPanel = null;

  function getT(lang = currentLang) {
    return translations[lang] || translations.de;
  }

  function storageGet(key) {
    const keys = [key];
    if (key.startsWith("iplens_")) {
      keys.push(config.legacyStoragePrefix + key.slice("iplens_".length));
    }
    for (const candidate of keys) {
      try {
        const value = global.localStorage?.getItem(candidate);
        if (value !== null && value !== undefined) return value;
      } catch (_) {}
      try {
        const value = global.sessionStorage?.getItem(candidate);
        if (value !== null && value !== undefined) return value;
      } catch (_) {}
    }
    return null;
  }

  function storageSet(key, value) {
    try {
      global.localStorage?.setItem(key, value);
      return;
    } catch (_) {}
    try {
      global.sessionStorage?.setItem(key, value);
    } catch (_) {}
  }

  function loadSettings() {
    const loaded = { ...DEFAULT_SETTINGS };
    const raw = storageGet(config.settingsStorageKey);
    if (!raw) return loaded;
    try {
      const parsed = JSON.parse(raw);
      for (const key of Object.keys(DEFAULT_SETTINGS)) {
        if (typeof parsed?.[key] === "boolean") loaded[key] = parsed[key];
      }
    } catch (_) {}
    return loaded;
  }

  function saveSettings() {
    storageSet(config.settingsStorageKey, JSON.stringify(settings));
  }

  function detectInitialLanguage() {
    const stored = storageGet(config.languageStorageKey);
    if (stored === "de" || stored === "en") return stored;
    const navigatorObject = global.navigator;
    const preferred = (Array.isArray(navigatorObject?.languages) && navigatorObject.languages.length
      ? navigatorObject.languages[0]
      : navigatorObject?.language) || "en";
    return String(preferred).toLowerCase().startsWith("de") ? "de" : "en";
  }

  function sanitize(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function normalizeCountryCode(value) {
    const code = String(value ?? "").trim().toLowerCase();
    return /^[a-z]{2}$/.test(code) ? code : "";
  }

  function normalizeASN(value) {
    const match = String(value ?? "").trim().match(/^(?:AS)?(\d{1,10})$/i);
    return match ? match[1] : "";
  }

  function normalizeOptionalBoolean(value) {
    if (typeof value === "boolean") return value;
    if (value === 1 || value === "1" || String(value).toLowerCase() === "true") return true;
    if (value === 0 || value === "0" || String(value).toLowerCase() === "false") return false;
    return null;
  }

  function normalizeEmail(value) {
    const email = String(value ?? "").trim();
    if (email.length > 254) return "";
    return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email) ? email : "";
  }

  function isValidCoordinates(lat, lon) {
    return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  }

  function parseCoordinate(value) {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return NaN;
    return Number(value);
  }

  function detectIPVersion(ip) {
    const t = getT();
    const ipv4Segment = "(25[0-5]|2[0-4][0-9]|1?[0-9]{1,2})";
    const ipv4Pattern = new RegExp(`^${ipv4Segment}(\\.${ipv4Segment}){3}$`);
    const ipv6Pattern = /^(([0-9A-Fa-f]{1,4}:){7}([0-9A-Fa-f]{1,4}|:)|([0-9A-Fa-f]{1,4}:){1,7}:|([0-9A-Fa-f]{1,4}:){1,6}:[0-9A-Fa-f]{1,4}|([0-9A-Fa-f]{1,4}:){1,5}(:[0-9A-Fa-f]{1,4}){1,2}|([0-9A-Fa-f]{1,4}:){1,4}(:[0-9A-Fa-f]{1,4}){1,3}|([0-9A-Fa-f]{1,4}:){1,3}(:[0-9A-Fa-f]{1,4}){1,4}|([0-9A-Fa-f]{1,4}:){1,2}(:[0-9A-Fa-f]{1,4}){1,5}|[0-9A-Fa-f]{1,4}:((:[0-9A-Fa-f]{1,4}){1,6})|:((:[0-9A-Fa-f]{1,4}){1,7}|:))$/;
    if (ipv4Pattern.test(ip)) return t.version4;
    if (ipv6Pattern.test(ip)) return t.version6;
    return null;
  }

  function makeAbortError() {
    if (typeof global.DOMException === "function") return new global.DOMException("Aborted", "AbortError");
    const error = new Error("Aborted");
    error.name = "AbortError";
    return error;
  }

  async function readResponseText(response, maxBytes = MAX_RESPONSE_BYTES) {
    const contentLength = response.headers?.get?.("content-length");
    if (contentLength && Number(contentLength) > maxBytes) {
      throw new Error(getT().responseTooLarge);
    }

    if (response.body && typeof response.body.getReader === "function") {
      const reader = response.body.getReader();
      const decoder = new global.TextDecoder();
      const chunks = [];
      let totalBytes = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalBytes += value.byteLength;
            if (totalBytes > maxBytes) {
              try { await reader.cancel(); } catch (_) {}
              throw new Error(getT().responseTooLarge);
            }
            chunks.push(decoder.decode(value, { stream: true }));
          }
        }
        chunks.push(decoder.decode());
        return chunks.join("");
      } finally {
        reader.releaseLock?.();
      }
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > maxBytes) throw new Error(getT().responseTooLarge);
    return new global.TextDecoder().decode(buffer);
  }

  async function fetchJson(url, options = {}) {
    const parentSignal = options.signal;
    const timeoutMs = options.timeoutMs ?? FETCH_TIMEOUT_MS;
    const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
    const controller = new global.AbortController();
    let timedOut = false;

    const abortFromParent = () => controller.abort();
    if (parentSignal) {
      if (parentSignal.aborted) controller.abort();
      else parentSignal.addEventListener("abort", abortFromParent, { once: true });
    }

    const timeoutId = global.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const response = await global.fetch(url, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: controller.signal
      });
      const responseText = await readResponseText(response, maxBytes);
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (_) {
        throw new Error(getT().invalidJson);
      }

      if (!response.ok) {
        const apiMessage = data?.message || data?.reason || data?.error;
        throw new Error(apiMessage ? String(apiMessage).slice(0, 300) : `HTTP ${response.status}`);
      }
      return data;
    } catch (error) {
      if (parentSignal?.aborted) throw makeAbortError();
      if (timedOut || error?.name === "AbortError") throw new Error(getT().requestTimeout);
      throw error;
    } finally {
      global.clearTimeout(timeoutId);
      parentSignal?.removeEventListener("abort", abortFromParent);
    }
  }

  async function enrichMissingData(result, ip, signal) {
    const isMissing = value => value === null || value === undefined;
    const needsPostal = !String(result.postal ?? "").trim();
    const riskFields = [
      ["isMobile", "is_mobile"],
      ["isVpn", "is_vpn"],
      ["isProxy", "is_proxy"],
      ["isTor", "is_tor"]
    ];
    const needsRisk = riskFields.some(([field]) => isMissing(result[field]));
    if (!needsPostal && !needsRisk) return result;

    let postalSourceUsed = false;
    let riskSourceUsed = false;
    const requests = [];

    if (needsPostal) {
      requests.push((async () => {
        try {
          const data = await fetchJson(`https://ipwho.is/${encodeURIComponent(ip)}?fields=ip,success,postal`, { signal });
          if (data.success === false) throw new Error(data.message || "ipwho.is error");
          const postal = String(data.postal ?? "").trim();
          if (postal) {
            result.postal = postal;
            postalSourceUsed = true;
          }
        } catch (error) {
          if (signal?.aborted || error?.name === "AbortError") throw makeAbortError();
          global.console?.warn("Postal fallback failed", error);
        }
      })());
    }

    if (needsRisk) {
      requests.push((async () => {
        try {
          const data = await fetchJson(`https://api.ipquery.io/${encodeURIComponent(ip)}`, { signal });
          if (data.error) throw new Error(String(data.error));
          if (!data.risk || typeof data.risk !== "object") throw new Error("IPQuery risk data missing");
          for (const [field, apiField] of riskFields) {
            const value = normalizeOptionalBoolean(data.risk[apiField]);
            if (isMissing(result[field]) && value !== null) {
              result[field] = value;
              riskSourceUsed = true;
            }
          }
        } catch (error) {
          if (signal?.aborted || error?.name === "AbortError") throw makeAbortError();
          global.console?.warn("Risk fallback failed", error);
        }
      })());
    }

    await Promise.all(requests);
    const usedSources = [
      postalSourceUsed ? "ipwho.is" : "",
      riskSourceUsed ? "ipquery.io" : ""
    ].filter(Boolean);
    if (usedSources.length) result.source = [result.source, ...usedSources].filter(Boolean).join(" + ");
    return result;
  }

  async function fetchFromApis(ip, signal) {
    const t = getT();
    const providers = [
      async () => {
        const data = await fetchJson(`https://api.ipapi.is/?q=${encodeURIComponent(ip)}`, { signal });
        const location = data.location && typeof data.location === "object" ? data.location : data;
        const company = data.company && typeof data.company === "object" ? data.company : {};
        const asnData = data.asn && typeof data.asn === "object" ? data.asn : {};
        const companyName = typeof data.company === "string" ? data.company.trim() : company.name || "";
        const asnText = typeof data.asn === "string" ? data.asn.trim() : "";
        const asnMatch = asnText.match(/\bAS(\d{1,10})\b/i);
        const normalizedAsn = normalizeASN(asnData.asn ?? asnMatch?.[1] ?? "");
        const asnOrg = asnData.org || (asnMatch
          ? asnText.slice((asnMatch.index || 0) + asnMatch[0].length).trim()
          : "") || companyName;
        return {
          source: "ipapi.is",
          ip: data.ip || ip,
          latitude: location.latitude ?? location.lat ?? null,
          longitude: location.longitude ?? location.lon ?? location.lng ?? null,
          countryname: location.country || t.unknown,
          countrycode: location.country_code || location.country_code2 || "",
          region: location.state || location.region || t.unknown,
          city: location.city || t.unknown,
          postal: location.zip || location.postal || "",
          timezone: location.timezone || "UTC",
          org: companyName || asnOrg || t.unknown,
          hostname: data.hostname || t.unknown,
          asn: normalizedAsn ? `AS${normalizedAsn}` : "",
          asnOrg,
          connectionType: company.type || asnData.type || t.connectionTypeNotProvided,
          isMobile: normalizeOptionalBoolean(data.is_mobile),
          isBogon: normalizeOptionalBoolean(data.is_bogon),
          isVpn: normalizeOptionalBoolean(data.is_vpn),
          isProxy: normalizeOptionalBoolean(data.is_proxy),
          isTor: normalizeOptionalBoolean(data.is_tor),
          rir: data.rir || asnData.rir || location.rir || t.unknown
        };
      },
      async () => {
        const data = await fetchJson(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, { signal });
        if (data.error) throw new Error(data.reason || "ipapi.co error");
        return {
          source: "ipapi.co",
          ip: data.ip || ip,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          countryname: data.country_name || data.country || t.unknown,
          countrycode: data.country_code || "",
          region: data.region || t.unknown,
          city: data.city || t.unknown,
          postal: data.postal || "",
          timezone: data.timezone || "UTC",
          org: data.org || t.unknown,
          hostname: data.hostname || t.unknown,
          asn: data.asn || "",
          asnOrg: "",
          connectionType: t.connectionTypeNotProvided,
          isMobile: null,
          isBogon: null,
          isVpn: null,
          isProxy: null,
          isTor: null,
          rir: t.unknown
        };
      }
    ];

    for (const provider of providers) {
      try {
        const result = await provider();
        const lat = parseCoordinate(result.latitude);
        const lon = parseCoordinate(result.longitude);
        if (isValidCoordinates(lat, lon)) {
          result.latitude = lat;
          result.longitude = lon;
          const returnedIp = String(result.ip || ip).trim();
          result.ip = detectIPVersion(returnedIp) ? returnedIp : ip;
          return enrichMissingData(result, ip, signal);
        }
      } catch (error) {
        if (signal?.aborted || error?.name === "AbortError") throw makeAbortError();
        global.console?.warn("Provider failed", error);
      }
    }
    throw new Error(t.noGeoData);
  }

  async function fetchASNDetails(asn, signal) {
    const cleanASN = normalizeASN(asn);
    if (!cleanASN) return "";
    const json = await fetchJson(`https://stat.ripe.net/data/as-overview/data.json?resource=AS${cleanASN}`, { signal });
    return json.data?.holder || "";
  }

  async function fetchAnnouncedPrefixes(asn, signal) {
    const cleanASN = normalizeASN(asn);
    if (!cleanASN) return [];
    const json = await fetchJson(`https://stat.ripe.net/data/announced-prefixes/data.json?resource=AS${cleanASN}`, { signal });
    return Array.isArray(json.data?.prefixes)
      ? json.data.prefixes.slice(0, 5).map(item => item.prefix).filter(Boolean)
      : [];
  }

  async function fetchRISPrefixesStats(asn, signal) {
    const cleanASN = normalizeASN(asn);
    if (!cleanASN) return {};
    const json = await fetchJson(`https://stat.ripe.net/data/ris-prefixes/data.json?resource=${cleanASN}`, { signal });
    const data = json.data || {};
    return {
      originatedV4: data.counts?.v4?.originating ?? data.stats?.originating?.v4,
      originatedV6: data.counts?.v6?.originating ?? data.stats?.originating?.v6,
      transitedV4: data.counts?.v4?.transiting ?? data.stats?.transiting?.v4,
      transitedV6: data.counts?.v6?.transiting ?? data.stats?.transiting?.v6
    };
  }

  async function fetchNetworkInfo(ip, signal) {
    const json = await fetchJson(`https://stat.ripe.net/data/network-info/data.json?resource=${encodeURIComponent(ip)}`, { signal });
    return {
      prefix: json.data?.prefix || "",
      type: json.data?.type || "",
      name: json.data?.holder || ""
    };
  }

  async function fetchAbuseContact(ip, signal) {
    const json = await fetchJson(`https://stat.ripe.net/data/abuse-contact-finder/data.json?resource=${encodeURIComponent(ip)}`, { signal });
    return json.data?.abuse_contacts?.[0] || "";
  }

  async function fetchRIRInfo(ip, signal) {
    const json = await fetchJson(`https://stat.ripe.net/data/whois/data.json?resource=${encodeURIComponent(ip)}`, { signal });
    const records = json.data?.records || [];
    for (const record of records) {
      for (const object of record) {
        if (String(object.key).toLowerCase() === "source") return object.value || "";
      }
    }
    return "";
  }

  async function reverseGeocode(lat, lon, signal) {
    const json = await fetchJson(`https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=jsonv2&zoom=12&addressdetails=1`, { signal });
    return typeof json.display_name === "string" ? json.display_name.slice(0, 1000) : "";
  }

  async function sha256(text) {
    if (!global.crypto?.subtle) throw new Error(getT().cryptoUnavailable);
    const data = new global.TextEncoder().encode(text);
    const hashBuffer = await global.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function performLookup(input, version, signal) {
    const data = await fetchFromApis(input, signal);
    if (signal?.aborted) throw makeAbortError();
    const lat = parseCoordinate(data.latitude);
    const lon = parseCoordinate(data.longitude);
    if (!isValidCoordinates(lat, lon)) throw new Error(getT().invalidCoords);

    const asnNumber = normalizeASN(data.asn);
    const ripeEnabled = settings.ripeDetails;
    const reverseEnabled = settings.reverseGeocoding;
    const results = await Promise.allSettled([
      asnNumber && ripeEnabled ? fetchASNDetails(asnNumber, signal) : Promise.resolve(""),
      asnNumber && ripeEnabled ? fetchAnnouncedPrefixes(asnNumber, signal) : Promise.resolve([]),
      ripeEnabled ? fetchNetworkInfo(input, signal) : Promise.resolve({ prefix: "", type: "", name: "" }),
      reverseEnabled ? reverseGeocode(lat, lon, signal) : Promise.resolve(""),
      ripeEnabled ? fetchAbuseContact(input, signal) : Promise.resolve(""),
      ripeEnabled ? fetchRIRInfo(input, signal) : Promise.resolve(""),
      asnNumber && ripeEnabled ? fetchRISPrefixesStats(asnNumber, signal) : Promise.resolve({}),
      sha256(data.ip || input)
    ]);

    if (signal?.aborted || results.some(result => result.status === "rejected" && result.reason?.name === "AbortError")) {
      throw makeAbortError();
    }

    const value = (index, fallback) => results[index].status === "fulfilled" ? results[index].value : fallback;
    return {
      input,
      version,
      data,
      lat,
      lon,
      asnNumber,
      asnHolder: value(0, ""),
      prefixes: value(1, []),
      netInfo: value(2, { prefix: "", type: "", name: "" }),
      address: value(3, ""),
      abuseContact: value(4, ""),
      rir: value(5, ""),
      risStats: value(6, {}),
      ipHash: value(7, ""),
      reverseGeocodingEnabled: reverseEnabled,
      ripeDetailsEnabled: ripeEnabled,
      lookedUpAt: new global.Date()
    };
  }

  function formatDetectionStatus(value, t = getT()) {
    if (value === true) return t.detected;
    if (value === false) return t.notDetected;
    return t.unavailable;
  }

  function toDMS(deg, latlng, lang = currentLang) {
    const t = getT(lang);
    if (!Number.isFinite(deg)) return t.unknown;
    const absolute = Math.abs(deg);
    const degrees = Math.floor(absolute);
    const minutesNotTruncated = (absolute - degrees) * 60;
    const minutes = Math.floor(minutesNotTruncated);
    const seconds = ((minutesNotTruncated - minutes) * 60).toFixed(2);
    let direction;
    if (latlng === "lat") direction = deg >= 0 ? t.north : t.south;
    else direction = deg >= 0 ? t.east : t.west;
    return `${degrees}° ${minutes}' ${seconds}" ${direction}`;
  }

  function formatLocalTime(date, timezone, lang = currentLang) {
    const t = getT(lang);
    const locale = lang === "de" ? "de-DE" : "en-US";
    try {
      return new global.Date(date).toLocaleString(locale, { timeZone: timezone || "UTC" });
    } catch (_) {
      try {
        return new global.Date(date).toLocaleString(locale);
      } catch (_) {
        return t.unknown;
      }
    }
  }

  function buildClassificationBadges(data, t = getT()) {
    const badges = [];
    if (data.isMobile === true) badges.push(`<span class="badge mobile">${sanitize(t.badgeMobile)}</span>`);
    if (data.isBogon === true) badges.push(`<span class="badge bogon">${sanitize(t.badgeBogon)}</span>`);
    return badges.join("");
  }

  function buildDetectionStatusHtml(data, t = getT()) {
    const items = [
      { label: t.vpn, value: data.isVpn },
      { label: t.proxy, value: data.isProxy },
      { label: t.tor, value: data.isTor },
      { label: t.bogon, value: data.isBogon },
      { label: t.mobile, value: data.isMobile }
    ];
    return `<div class="status-grid">${items.map(item => {
      const statusClass = item.value === true ? "detected" : item.value === false ? "not-detected" : "unknown";
      return `<div class="status-item ${statusClass}"><span class="status-name">${sanitize(item.label)}</span><span class="status-value">${sanitize(formatDetectionStatus(item.value, t))}</span></div>`;
    }).join("")}</div>`;
  }

  function buildExportDetectionStatus(data, t = getT()) {
    const items = [
      { label: t.vpn, value: data.isVpn },
      { label: t.proxy, value: data.isProxy },
      { label: t.tor, value: data.isTor },
      { label: t.bogon, value: data.isBogon },
      { label: t.mobile, value: data.isMobile }
    ];
    return items.map(item => `${item.label}: ${formatDetectionStatus(item.value, t)}`).join("\n");
  }

  function buildExportText(data, lang = currentLang) {
    const t = getT(lang);
    return [
      `${t.resultLabelIp}: ${data.version} ${data.ip}`,
      `${t.sourceLabel}: ${data.source}`,
      `${t.resultLabelCountry}: ${data.country}`,
      `${t.resultLabelRegion}: ${data.region}`,
      `${t.resultLabelCity}: ${data.city}`,
      `${t.resultLabelAddress}: ${data.address}`,
      `${t.resultLabelPostal}: ${data.postal}`,
      `${t.resultLabelTimezone}: ${data.timezone} (${t.localTimeLabel}: ${data.localTime})`,
      `${t.resultLabelConnectionType}: ${data.connectionType}`,
      `${t.resultLabelLatitude}: ${data.latDMS}`,
      `${t.resultLabelLongitude}: ${data.lonDMS}`,
      `${t.resultLabelProvider}: ${data.org}`,
      `${t.resultLabelAsn}: ${data.asnText}`,
      `${t.resultLabelHostname}: ${data.hostname}`,
      buildExportDetectionStatus(data, t),
      `${t.resultLabelNetworkInfo}: ${data.netPrefix}, ${data.netType}, ${data.netName}`,
      `${t.resultLabelPrefixes}: ${data.prefixes}`,
      `${t.resultLabelRis}: ${t.risOriginatedV4Label}: ${data.risOriginatedV4}, ${t.risOriginatedV6Label}: ${data.risOriginatedV6}, ${t.risTransitedV4Label}: ${data.risTransitedV4}, ${t.risTransitedV6Label}: ${data.risTransitedV6}`,
      `${t.resultLabelAbuse}: ${data.abuseContact}`,
      `${t.resultLabelRir}: ${data.rir}`,
      `${t.resultLabelHash}: ${data.ipHash}`
    ].filter(Boolean).join("\n");
  }

  function showStatus(message, type = "") {
    const status = document.getElementById("statusMessage");
    if (statusTimeout) global.clearTimeout(statusTimeout);
    statusTimeout = null;
    status.className = "status-message";
    if (!message) {
      status.hidden = true;
      status.textContent = "";
      return;
    }
    status.textContent = message;
    status.classList.add(type);
    status.hidden = false;
    if (type === "success") {
      statusTimeout = global.setTimeout(() => {
        status.hidden = true;
        status.textContent = "";
        status.className = "status-message";
        statusTimeout = null;
      }, 3500);
    }
  }

  function setLoading(loading) {
    const t = getT();
    document.getElementById("loader").hidden = !loading;
    const button = document.getElementById("lookupButton");
    button.disabled = loading;
    button.textContent = loading ? t.loading : t.lookupButton;
    document.getElementById("input").setAttribute("aria-busy", String(loading));
  }

  function destroyMap() {
    if (map) {
      try { map.remove(); } catch (_) {}
    }
    map = null;
    marker = null;
    const mapBox = document.getElementById("map");
    if (mapBox) {
      mapBox.replaceChildren();
      mapBox.style.display = "none";
    }
  }

  function clearResult() {
    lastResult = null;
    lastExportText = "";
    for (const id of ["resultPanel", "mapPanel", "exportPanel"]) {
      const panel = document.getElementById(id);
      panel.hidden = true;
      panel.classList.remove("result-visible");
    }
    document.getElementById("result").replaceChildren();
    document.getElementById("exportSection").replaceChildren();
    destroyMap();
  }

  function createMapTileLayer() {
    const IdentifiedTileLayer = global.L.TileLayer.extend({
      initialize: function (url, options) {
        global.L.TileLayer.prototype.initialize.call(this, url, options);
        this.on("tileunload tileabort", event => {
          event.tile?._iplensAbort?.();
          event.tile?._iplensRelease?.();
        });
      },

      createTile: function (coords, done) {
        const tile = global.document.createElement("img");
        const controller = new global.AbortController();
        let objectUrl = "";
        let completed = false;

        const releaseObjectUrl = () => {
          if (!objectUrl) return;
          global.URL.revokeObjectURL(objectUrl);
          objectUrl = "";
        };
        const fail = error => {
          if (completed) return;
          completed = true;
          releaseObjectUrl();
          this._tileOnError(done, tile, error);
        };

        tile.alt = "";
        tile.onload = () => {
          if (completed) return;
          completed = true;
          releaseObjectUrl();
          this._tileOnLoad(done, tile);
        };
        tile.onerror = event => fail(event);
        tile._iplensAbort = () => controller.abort();
        tile._iplensRelease = releaseObjectUrl;

        global.fetch(this.getTileUrl(coords), {
          method: "GET",
          mode: "cors",
          credentials: "omit",
          cache: "default",
          referrerPolicy: this.options.referrerPolicy,
          headers: {
            "X-Requested-With": `IPLens/${APP_VERSION.replace(/^v/, "")}`
          },
          signal: controller.signal
        }).then(response => {
          if (!response.ok) throw new Error(`Kachel-Anfrage fehlgeschlagen: HTTP ${response.status}`);
          return response.blob();
        }).then(blob => {
          if (controller.signal.aborted || completed) return;
          objectUrl = global.URL.createObjectURL(blob);
          tile.src = objectUrl;
        }).catch(error => {
          if (error?.name === "AbortError") return;
          fail(error);
        });

        return tile;
      }
    });

    return new IdentifiedTileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      referrerPolicy: "strict-origin-when-cross-origin",
      attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener noreferrer\">OpenStreetMap</a> contributors"
    });
  }

  function renderMap(model, popupHtml) {
    const mapPanel = document.getElementById("mapPanel");
    const mapBox = document.getElementById("map");
    if (!settings.map) {
      mapPanel.hidden = true;
      destroyMap();
      return false;
    }
    if (!global.L) {
      mapPanel.hidden = true;
      global.console?.warn("Leaflet is unavailable. The lookup result remains usable without the map.");
      return false;
    }

    try {
      mapBox.style.display = "block";
      if (!map) {
        map = global.L.map("map", { scrollWheelZoom: false }).setView([model.lat, model.lon], 10);
        createMapTileLayer().addTo(map);
        const assets = global.IPLensAssets || {};
        const icon = global.L.icon({
          iconUrl: assets.markerIcon,
          iconRetinaUrl: assets.markerIconRetina,
          shadowUrl: assets.markerShadow,
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        });
        marker = global.L.marker([model.lat, model.lon], {
          icon,
          title: model.data.ip || model.input
        }).addTo(map);
      } else {
        map.setView([model.lat, model.lon], 10);
        if (marker) marker.setLatLng([model.lat, model.lon]);
      }
      marker.bindPopup(popupHtml).openPopup();
      global.setTimeout(() => { if (map) map.invalidateSize(); }, 100);
      return true;
    } catch (error) {
      global.console?.warn("Map rendering failed. The lookup result remains usable.", error);
      destroyMap();
      mapPanel.hidden = true;
      return false;
    }
  }

  function fillExportField(text) {
    const exportField = document.getElementById("exportData");
    if (exportField) exportField.value = text;
    lastExportText = text;
  }

  function downloadExportText() {
    const t = getT();
    if (!lastExportText) {
      showStatus(t.downloadEmpty, "error");
      return;
    }
    const blob = new global.Blob([lastExportText], { type: "text/plain;charset=utf-8" });
    const url = global.URL.createObjectURL(blob);
    const link = document.createElement("a");
    const timestamp = new global.Date().toISOString().replace(/[.:]/g, "-");
    link.href = url;
    link.download = `${t.filePrefix}-${timestamp}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    global.setTimeout(() => global.URL.revokeObjectURL(url), 0);
  }

  async function copyExportText() {
    const t = getT();
    if (!lastExportText) {
      showStatus(t.downloadEmpty, "error");
      return;
    }
    try {
      if (global.navigator?.clipboard?.writeText) {
        await global.navigator.clipboard.writeText(lastExportText);
      } else {
        const field = document.getElementById("exportData");
        field.focus();
        field.select();
        if (!document.execCommand("copy")) throw new Error("Copy command failed");
      }
      showStatus(t.copySuccess, "success");
    } catch (_) {
      showStatus(t.copyError, "error");
    }
  }

  function renderResult(model) {
    lastResult = model;
    const t = getT();
    const data = model.data;
    const latDMS = toDMS(model.lat, "lat");
    const lonDMS = toDMS(model.lon, "lon");
    const localTime = formatLocalTime(model.lookedUpAt, data.timezone);
    const ripeOff = !model.ripeDetailsEnabled;
    const asnLabel = model.asnNumber ? `AS${model.asnNumber}` : t.unknown;
    const asnHolderText = model.asnNumber
      ? (ripeOff ? (data.asnOrg || t.disabledBySettings) : (model.asnHolder || data.asnOrg || t.notPublic))
      : t.unknown;
    const asnDisplay = model.asnNumber
      ? `<a href="https://stat.ripe.net/AS${encodeURIComponent(model.asnNumber)}" target="_blank" rel="noopener noreferrer">${sanitize(asnLabel)}</a> | ${sanitize(asnHolderText)}`
      : sanitize(t.unknown);
    const address = model.reverseGeocodingEnabled ? (model.address || t.addressNotAvailable) : t.disabledBySettings;
    const abuseContact = ripeOff ? t.disabledBySettings : (model.abuseContact || t.notPublic);
    const abuseEmail = ripeOff ? "" : normalizeEmail(abuseContact);
    const abuseHtml = abuseEmail
      ? `<a href="mailto:${sanitize(abuseEmail)}">${sanitize(abuseEmail)}</a>`
      : sanitize(abuseContact);
    const rir = ripeOff ? (data.rir || t.disabledBySettings) : (model.rir || data.rir || t.unknown);
    const netInfo = ripeOff
      ? { prefix: t.disabledBySettings, type: t.disabledBySettings, name: t.disabledBySettings }
      : {
          prefix: model.netInfo.prefix || t.unavailable,
          type: model.netInfo.type || t.notPublic,
          name: model.netInfo.name || t.notPublic
        };
    const prefixesText = ripeOff ? t.disabledBySettings : (model.prefixes.join(", ") || t.noneFound);
    const risStats = {
      originatedV4: ripeOff ? t.disabledBySettings : (model.risStats.originatedV4 ?? t.unknown),
      originatedV6: ripeOff ? t.disabledBySettings : (model.risStats.originatedV6 ?? t.unknown),
      transitedV4: ripeOff ? t.disabledBySettings : (model.risStats.transitedV4 ?? t.unknown),
      transitedV6: ripeOff ? t.disabledBySettings : (model.risStats.transitedV6 ?? t.unknown)
    };
    const ipHash = model.ipHash || t.unavailable;
    const countryCode = normalizeCountryCode(data.countrycode);
    const flagUrl = settings.flags && countryCode ? `https://flagcdn.com/h20/${encodeURIComponent(countryCode)}.png` : "";
    const flagImg = flagUrl
      ? `<img src="${flagUrl}" class="flag" alt="" aria-hidden="true" loading="lazy" width="20" height="14" referrerpolicy="no-referrer">`
      : "";
    const countryDisplay = `${sanitize(data.countryname || t.unknown)}${!settings.flags && countryCode ? ` (${sanitize(countryCode.toUpperCase())})` : ""}`;
    const classificationBadges = buildClassificationBadges(data, t);
    const badgesHtml = classificationBadges ? `<div class="badge-row">${classificationBadges}</div>` : "";
    const asnText = model.asnNumber ? `${asnLabel} | ${asnHolderText}` : t.unknown;

    const exportText = buildExportText({
      version: model.version,
      ip: data.ip || model.input,
      source: data.source || t.unknown,
      country: data.countryname || t.unknown,
      region: data.region || t.unknown,
      city: data.city || t.unknown,
      address,
      postal: data.postal || t.unknown,
      timezone: data.timezone || t.unknown,
      localTime,
      connectionType: data.connectionType || t.connectionTypeNotProvided,
      latDMS,
      lonDMS,
      org: data.org || t.unknown,
      asnText,
      hostname: data.hostname || t.unknown,
      isVpn: data.isVpn,
      isProxy: data.isProxy,
      isTor: data.isTor,
      isBogon: data.isBogon,
      isMobile: data.isMobile,
      netPrefix: netInfo.prefix,
      netType: netInfo.type,
      netName: netInfo.name,
      prefixes: prefixesText,
      risOriginatedV4: risStats.originatedV4,
      risOriginatedV6: risStats.originatedV6,
      risTransitedV4: risStats.transitedV4,
      risTransitedV6: risStats.transitedV6,
      abuseContact,
      rir,
      ipHash
    });

    const resultBox = document.getElementById("result");
    resultBox.innerHTML = `
      <div class="result-groups">
        <section class="result-group">
          <h3 class="result-group-title">${sanitize(t.groupSecurity)}</h3>
          ${badgesHtml}
          ${buildDetectionStatusHtml(data, t)}
        </section>
        <section class="result-group">
          <h3 class="result-group-title">${sanitize(t.groupLocation)}</h3>
          <div class="result-list">
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelIp)} (${sanitize(model.version)})</span><span class="result-value">${sanitize(data.ip || model.input)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelCountry)}</span><span class="result-value">${flagImg}${countryDisplay}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelRegion)}</span><span class="result-value">${sanitize(data.region || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelCity)}</span><span class="result-value">${sanitize(data.city || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelAddress)}</span><span class="result-value">${sanitize(address)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelPostal)}</span><span class="result-value">${sanitize(data.postal || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelTimezone)}</span><span class="result-value">${sanitize(data.timezone || t.unknown)} (${sanitize(t.localTimeLabel)}: ${sanitize(localTime)})</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelLatitude)}</span><span class="result-value">${sanitize(latDMS)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelLongitude)}</span><span class="result-value">${sanitize(lonDMS)}</span></div>
          </div>
        </section>
        <section class="result-group">
          <h3 class="result-group-title">${sanitize(t.groupNetwork)}</h3>
          <div class="result-list">
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelConnectionType)}</span><span class="result-value">${sanitize(data.connectionType || t.connectionTypeNotProvided)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelProvider)}</span><span class="result-value">${sanitize(data.org || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelAsn)}</span><span class="result-value">${asnDisplay}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelHostname)}</span><span class="result-value">${sanitize(data.hostname || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelAbuse)}</span><span class="result-value">${abuseHtml}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelRir)}</span><span class="result-value">${sanitize(rir)}</span></div>
          </div>
        </section>
        <section class="result-group">
          <h3 class="result-group-title">${sanitize(t.groupRouting)}</h3>
          <div class="result-list">
            <div class="result-item"><span class="result-label">${sanitize(t.networkPrefixLabel)}</span><span class="result-value">${sanitize(netInfo.prefix)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.networkTypeLabel)}</span><span class="result-value">${sanitize(netInfo.type)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.networkHolderLabel)}</span><span class="result-value">${sanitize(netInfo.name)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelPrefixes)}</span><span class="result-value">${sanitize(prefixesText)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.risOriginatedV4Label)}</span><span class="result-value">${sanitize(risStats.originatedV4)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.risOriginatedV6Label)}</span><span class="result-value">${sanitize(risStats.originatedV6)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.risTransitedV4Label)}</span><span class="result-value">${sanitize(risStats.transitedV4)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.risTransitedV6Label)}</span><span class="result-value">${sanitize(risStats.transitedV6)}</span></div>
          </div>
        </section>
        <section class="result-group">
          <h3 class="result-group-title">${sanitize(t.groupSource)}</h3>
          <div class="result-list">
            <div class="result-item"><span class="result-label">${sanitize(t.sourceLabel)}</span><span class="result-value">${sanitize(data.source || t.unknown)}</span></div>
            <div class="result-item"><span class="result-label">${sanitize(t.resultLabelHash)}</span><span class="result-value result-hash">${sanitize(ipHash)}</span></div>
          </div>
        </section>
      </div>`;

    const exportSection = document.getElementById("exportSection");
    exportSection.innerHTML = `
      <div class="export-box">
        <label for="exportData">${sanitize(t.exportAllData)}</label>
        <textarea id="exportData" readonly spellcheck="false"></textarea>
        <div class="button-row">
          <button type="button" id="copyExportButton" class="button-secondary">${sanitize(t.exportCopy)}</button>
          <button type="button" id="saveExportButton" class="button-primary">${sanitize(t.exportSave)}</button>
        </div>
      </div>`;
    fillExportField(exportText);
    document.getElementById("copyExportButton").addEventListener("click", copyExportText);
    document.getElementById("saveExportButton").addEventListener("click", downloadExportText);

    for (const id of ["resultPanel", "exportPanel"]) {
      const panel = document.getElementById(id);
      panel.hidden = false;
      panel.classList.remove("result-visible");
      void panel.offsetWidth;
      panel.classList.add("result-visible");
    }

    const mapPanel = document.getElementById("mapPanel");
    if (settings.map) {
      mapPanel.hidden = false;
      mapPanel.classList.add("result-visible");
      const popupHtml = `<strong>${sanitize(data.ip || model.input)}</strong><br>${sanitize(data.city || "")}, ${sanitize(data.countryname || "")}<br>${sanitize(t.popupIsp)}: ${sanitize(data.org || t.unknown)}`;
      if (!renderMap(model, popupHtml)) mapPanel.hidden = true;
    } else {
      mapPanel.hidden = true;
      destroyMap();
    }
  }

  async function lookupInput() {
    const t = getT();
    const input = document.getElementById("input").value.trim();
    if (!input) {
      showStatus(t.statusEmpty, "error");
      return;
    }
    const version = detectIPVersion(input);
    if (!version) {
      showStatus(t.statusInvalid, "error");
      return;
    }

    const sequence = ++lookupSequence;
    if (activeLookupController) activeLookupController.abort();
    const controller = new global.AbortController();
    activeLookupController = controller;
    clearResult();
    showStatus("", "");
    setLoading(true);

    try {
      const model = await performLookup(input, version, controller.signal);
      if (sequence !== lookupSequence) return;
      renderResult(model);
      showStatus(t.statusSuccess, "success");
    } catch (error) {
      if (sequence !== lookupSequence || controller.signal.aborted || error?.name === "AbortError") return;
      global.console?.error("IP lookup error", error);
      showStatus(`${t.statusLoadError} ${error.message}`, "error");
    } finally {
      if (sequence === lookupSequence) {
        setLoading(false);
        activeLookupController = null;
      }
    }
  }

  function resetAll() {
    lookupSequence += 1;
    if (activeLookupController) activeLookupController.abort();
    activeLookupController = null;
    setLoading(false);
    document.getElementById("input").value = "";
    clearResult();
    showStatus(getT().statusReset, "success");
    document.getElementById("input").focus();
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function updateMainTitle() {
    setText("mainTitle", getT().mainTitle);
  }

  function updateStaticText() {
    const t = getT();
    document.documentElement.lang = currentLang;
    updateMainTitle();
    setText("heroSubtitle", t.heroSubtitle);
    document.getElementById("menuLabel").setAttribute("aria-label", t.menuLabel);
    for (const key of ["Language", "Settings", "About"]) {
      const button = document.getElementById(`nav${key}`);
      const label = t[`nav${key}`];
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    setText("languageTitle", t.languageTitle);
    setText("languageNote", t.languageNote);
    setText("settingsTitle", t.settingsTitle);
    setText("settingUpdateNoticeLabel", t.settingUpdateNoticeLabel);
    setText("settingMapLabel", t.settingMapLabel);
    setText("settingReverseGeocodingLabel", t.settingReverseGeocodingLabel);
    setText("settingRipeDetailsLabel", t.settingRipeDetailsLabel);
    setText("settingFlagsLabel", t.settingFlagsLabel);
    setText("settingsNote", t.settingsNote);
    setText("showUpdateButton", t.showUpdateButton);
    setText("aboutTitle", t.aboutTitle);
    setText("aboutText", t.aboutText);
    document.getElementById("aboutVersion").innerHTML = '<span class="version">' + APP_VERSION + "</span> · " + t.aboutVersion;
    document.getElementById("aboutLeaflet").innerHTML = '<span class="version">Leaflet ' + config.leafletVersion + "</span> · " + t.aboutLeaflet;
    setText("aboutLicenseLink", t.aboutLicense);
    setText("lookupTitle", t.lookupTitle);
    setText("lookupIntro", t.lookupIntro);
    setText("inputLabel", t.inputLabel);
    document.getElementById("input").placeholder = t.inputPlaceholder;
    setText("lookupButton", document.getElementById("lookupButton").disabled ? t.loading : t.lookupButton);
    document.getElementById("loader").setAttribute("aria-label", t.loading);
    setText("resetButton", t.resetButton);
    setText("resultTitle", t.resultTitle);
    setText("mapTitle", t.mapTitle);
    document.getElementById("map").setAttribute("aria-label", t.mapAriaLabel);
    setText("exportTitle", t.exportTitle);
    setText("privacyTitle", t.privacyTitle);
    setText("privacyText1", t.privacyText1);
    setText("privacyText2", t.privacyText2);
    setText("privacyText3", t.privacyText3);
    setText("privacyText4", t.privacyText4);
    setText("copyrightText", t.copyrightText);
    document.querySelectorAll(".lang-pick").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === currentLang));
    });
    updateUpdateNoticeLanguage();
  }

  function updateUpdateNoticeLanguage() {
    const t = getT();
    setText("updateModalBadge", t.updateBadge);
    setText("updateModalTitle", `${config.previousVersion} → ${APP_VERSION}`);
    setText("updateModalButton", t.updateButton);
    const list = document.getElementById("updateModalList");
    list.replaceChildren();
    for (const item of t.updateItems) {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    }
  }

  function changeLanguage(lang) {
    if (lang !== "de" && lang !== "en") return;
    currentLang = lang;
    storageSet(config.languageStorageKey, lang);
    showStatus("", "");
    updateStaticText();
    if (lastResult) renderResult(lastResult);
  }

  function closePanels(restoreFocus = false) {
    const panel = document.getElementById("sidePanel");
    const buttons = {
      language: document.getElementById("navLanguage"),
      settings: document.getElementById("navSettings"),
      about: document.getElementById("navAbout")
    };
    const previous = openPanel;
    for (const id of ["panelLanguage", "panelSettings", "panelAbout"]) {
      document.getElementById(id).hidden = true;
    }
    Object.values(buttons).forEach(button => {
      button.classList.remove("is-active");
      button.setAttribute("aria-expanded", "false");
    });
    panel.hidden = true;
    openPanel = null;
    if (restoreFocus && previous && buttons[previous]) buttons[previous].focus();
  }

  function togglePanel(key) {
    const sections = {
      language: document.getElementById("panelLanguage"),
      settings: document.getElementById("panelSettings"),
      about: document.getElementById("panelAbout")
    };
    const buttons = {
      language: document.getElementById("navLanguage"),
      settings: document.getElementById("navSettings"),
      about: document.getElementById("navAbout")
    };
    if (openPanel === key) {
      closePanels(true);
      return;
    }
    closePanels(false);
    openPanel = key;
    document.getElementById("sidePanel").hidden = false;
    sections[key].hidden = false;
    buttons[key].classList.add("is-active");
    buttons[key].setAttribute("aria-expanded", "true");
    const heading = sections[key].querySelector("h2");
    heading?.focus({ preventScroll: true });
  }

  function syncSettingsInputs() {
    const bindings = [
      ["settingUpdateNotice", "updateNotice"],
      ["settingMap", "map"],
      ["settingReverseGeocoding", "reverseGeocoding"],
      ["settingRipeDetails", "ripeDetails"],
      ["settingFlags", "flags"]
    ];
    for (const [id, key] of bindings) document.getElementById(id).checked = settings[key];
  }

  function initSettings() {
    const bindings = [
      ["settingUpdateNotice", "updateNotice"],
      ["settingMap", "map"],
      ["settingReverseGeocoding", "reverseGeocoding"],
      ["settingRipeDetails", "ripeDetails"],
      ["settingFlags", "flags"]
    ];
    syncSettingsInputs();
    for (const [id, key] of bindings) {
      document.getElementById(id).addEventListener("change", event => {
        settings[key] = event.target.checked;
        saveSettings();
        if (key === "map") {
          if (!settings.map) {
            document.getElementById("mapPanel").hidden = true;
            destroyMap();
          } else if (lastResult) {
            renderResult(lastResult);
          }
        }
        if (key === "flags" && lastResult) renderResult(lastResult);
      });
    }

    document.getElementById("showUpdateButton").addEventListener("click", () => showUpdateNotice(true));
  }

  function showUpdateNotice(manual = false) {
    if (!manual && (!settings.updateNotice || storageGet(config.updateNoticeStorageKey) === UPDATE_NOTICE_ID)) return;
    updateUpdateNoticeLanguage();
    const modal = document.getElementById("updateModal");
    lastFocusedElement = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector(".update-modal-box")?.focus();
  }

  function closeUpdateNotice() {
    storageSet(config.updateNoticeStorageKey, UPDATE_NOTICE_ID);
    const modal = document.getElementById("updateModal");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
    lastFocusedElement = null;
  }

  function initUpdateModal() {
    const modal = document.getElementById("updateModal");
    document.getElementById("updateModalButton").addEventListener("click", closeUpdateNotice);
    modal.addEventListener("click", event => {
      if (event.target === modal) closeUpdateNotice();
    });
    modal.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeUpdateNotice();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(modal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
        .filter(element => !element.disabled && element.offsetParent !== null);
      if (!focusable.length) {
        event.preventDefault();
        modal.querySelector(".update-modal-box")?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const box = modal.querySelector(".update-modal-box");
      if (event.shiftKey && (active === first || active === box)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function initPanels() {
    document.getElementById("navLanguage").addEventListener("click", () => togglePanel("language"));
    document.getElementById("navSettings").addEventListener("click", () => togglePanel("settings"));
    document.getElementById("navAbout").addEventListener("click", () => togglePanel("about"));
    document.querySelectorAll(".lang-pick").forEach(button => {
      button.addEventListener("click", () => changeLanguage(button.dataset.lang));
    });
    document.addEventListener("click", event => {
      if (openPanel && !event.target.closest("#sidePanel") && !event.target.closest(".sidebar")) closePanels(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && openPanel) closePanels(true);
    });
  }

  function init() {
    settings = loadSettings();
    currentLang = detectInitialLanguage();
    initPanels();
    initSettings();
    initUpdateModal();
    document.getElementById("lookupButton").addEventListener("click", lookupInput);
    document.getElementById("resetButton").addEventListener("click", resetAll);
    document.getElementById("input").addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        lookupInput();
      }
    });
    updateStaticText();
    showUpdateNotice(false);
  }

  global.IPLensApp = Object.freeze({
    detectIPVersion,
    normalizeCountryCode,
    normalizeASN,
    normalizeOptionalBoolean,
    normalizeEmail,
    isValidCoordinates,
    parseCoordinate,
    sanitize,
    toDMS,
    formatLocalTime,
    buildExportText,
    storageGet,
    readResponseText,
    fetchJson,
    fetchFromApis,
    formatDetectionStatus,
    performLookup,
    fetchRISPrefixesStats,
    createMapTileLayer
  });

  if (global.document) global.document.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : globalThis);
