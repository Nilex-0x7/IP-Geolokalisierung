#!/usr/bin/env python3
"""Build the standalone IPLens HTML file."""

from __future__ import annotations

import argparse
import base64
import binascii
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
INTEGRITY_PATH = ROOT / "vendor-integrity.json"
TEMPLATE_PATH = ROOT / "assets/html/index.template.html"
CONFIG_PATH = ROOT / "assets/js/config.js"
APP_PATH = ROOT / "assets/js/app.js"
APP_CSS_PATH = ROOT / "assets/css/app.css"
FAVICON_PATH = ROOT / "assets/img/favicon.svg"
LEAFLET_LICENSE_PATH = ROOT / "licenses/Leaflet-LICENSE.txt"
DEFAULT_OUTPUT = ROOT / "IPLens.html"


def read_bytes(relative_path: str) -> bytes:
    return (ROOT / relative_path).read_bytes()


def read_vendor_bytes(relative_path: str) -> bytes:
    """Read a vendor file, falling back to its hash-checked base64 source."""
    path = ROOT / relative_path
    if path.is_file():
        return path.read_bytes()
    encoded_path = ROOT / f"{relative_path}.base64"
    if not encoded_path.is_file():
        raise RuntimeError(f"Vendor-Datei fehlt: {relative_path}")
    try:
        encoded = b"".join(encoded_path.read_bytes().split())
        return base64.b64decode(encoded, validate=True)
    except (OSError, ValueError, binascii.Error) as error:
        raise RuntimeError(f"Ungültige Base64-Vendor-Datei: {encoded_path.name}") from error


def read_text(relative_path: str) -> str:
    return read_bytes(relative_path).decode("utf-8")


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def normalize_newlines(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\r", "\n")


def verify_vendor_files() -> dict:
    integrity = json.loads(INTEGRITY_PATH.read_text(encoding="utf-8"))
    leaflet = integrity["libraries"]["Leaflet"]
    for group in ("files", "images"):
        for relative_path, metadata in leaflet[group].items():
            expected = metadata["sha256"] if group == "files" else metadata
            actual = sha256(read_vendor_bytes(relative_path))
            if actual != expected:
                raise RuntimeError(
                    f"Integritätsfehler bei {relative_path}: erwartet {expected}, erhalten {actual}"
                )
    return integrity


def config_value(config_text: str, key: str) -> str:
    match = re.search(rf'\b{re.escape(key)}:\s*"([^"]+)"', config_text)
    if not match:
        raise RuntimeError(f"Konfigurationswert fehlt: {key}")
    return match.group(1)


def data_uri_bytes(data: bytes, mime_type: str) -> str:
    encoded = base64.b64encode(data).decode("ascii")
    return f"data:{mime_type};base64,{encoded}"


def data_uri(path: Path, mime_type: str) -> str:
    return data_uri_bytes(path.read_bytes(), mime_type)


def vendor_data_uri(relative_path: str, mime_type: str) -> str:
    return data_uri_bytes(read_vendor_bytes(relative_path), mime_type)


def embed_leaflet_images(css_text: str) -> str:
    def replace(match: re.Match) -> str:
        image_name = match.group(2)
        relative_path = f"assets/vendor/leaflet/images/{image_name}"
        return f"url({vendor_data_uri(relative_path, 'image/png')})"

    return re.sub(r"url\((['\"]?)images/([^)'\"]+)\1\)", replace, css_text)


def inline_script(script_text: str) -> tuple[str, str]:
    normalized = normalize_newlines(script_text)
    safe = re.sub(r"(?i)</script", lambda _: "<\\/script", normalized)
    digest = base64.b64encode(hashlib.sha256(safe.encode("utf-8")).digest()).decode("ascii")
    return f"<script>{safe}</script>", f"sha256-{digest}"


def inline_style(style_text: str) -> str:
    if re.search(r"(?i)</style", style_text):
        raise RuntimeError("Ein Style-Block enthält ein unerwartetes </style-Element.")
    return f"<style>{normalize_newlines(style_text)}</style>"


def build_html() -> tuple[str, dict]:
    integrity = verify_vendor_files()
    config_text = read_text("assets/js/config.js")
    app_version = config_value(config_text, "appVersion")
    leaflet_version = config_value(config_text, "leafletVersion")
    expected_leaflet_version = integrity["libraries"]["Leaflet"]["version"]
    if leaflet_version != expected_leaflet_version:
        raise RuntimeError(
            f"Leaflet-Versionkonflikt: Config {leaflet_version}, Integrität {expected_leaflet_version}"
        )

    leaflet_js = read_text("assets/vendor/leaflet/leaflet.js")
    leaflet_css = embed_leaflet_images(read_text("assets/vendor/leaflet/leaflet.css"))
    app_css = read_text("assets/css/app.css")
    app_js = read_text("assets/js/app.js")
    favicon = data_uri(FAVICON_PATH, "image/svg+xml")

    assets_js = "window.IPLensAssets = Object.freeze(" + json.dumps(
        {
            "markerIcon": vendor_data_uri("assets/vendor/leaflet/images/marker-icon.png", "image/png"),
            "markerIconRetina": vendor_data_uri("assets/vendor/leaflet/images/marker-icon-2x.png", "image/png"),
            "markerShadow": vendor_data_uri("assets/vendor/leaflet/images/marker-shadow.png", "image/png"),
        },
        indent=2,
    ) + ");\n"

    script_tags = {}
    script_hashes = []
    for name, source in (
        ("LEAFLET_JS", leaflet_js),
        ("ASSETS_JS", assets_js),
        ("CONFIG_JS", config_text),
        ("APP_JS", app_js),
    ):
        tag, hash_value = inline_script(source)
        script_tags[name] = tag
        script_hashes.append(f"'{hash_value}'")

    csp = "; ".join(
        [
            "default-src 'self'",
            f"script-src {' '.join(script_hashes)}",
            "style-src 'self' 'unsafe-inline'",
            "connect-src 'self' https://api.ipapi.is https://ipapi.co https://ipwho.is https://api.ipquery.io https://stat.ripe.net https://nominatim.openstreetmap.org https://tile.openstreetmap.org",
            "img-src 'self' data: blob: https://flagcdn.com",
            "font-src 'self' data:",
            "media-src 'none'",
            "object-src 'none'",
            "base-uri 'none'",
            "form-action 'none'",
            "frame-src 'none'",
            "worker-src 'none'",
            "manifest-src 'none'",
            "upgrade-insecure-requests",
        ]
    )

    html = read_text("assets/html/index.template.html")
    leaflet_license = normalize_newlines(LEAFLET_LICENSE_PATH.read_text(encoding="utf-8")).replace("--", "- -")
    replacements = {
        "__CSP_CONTENT__": csp,
        "__APP_VERSION__": app_version,
        "__FAVICON_DATA__": favicon,
        "<!--INLINE_LEAFLET_LICENSE-->": f"<!--\nLeaflet 1.9.4\n\n{leaflet_license}\n-->",
        "<!--INLINE_LEAFLET_CSS-->": inline_style(leaflet_css),
        "<!--INLINE_APP_CSS-->": inline_style(app_css),
        "<!--INLINE_LEAFLET_JS-->": script_tags["LEAFLET_JS"],
        "<!--INLINE_ASSETS_JS-->": script_tags["ASSETS_JS"],
        "<!--INLINE_CONFIG_JS-->": script_tags["CONFIG_JS"],
        "<!--INLINE_APP_JS-->": script_tags["APP_JS"],
    }
    for placeholder, value in replacements.items():
        if placeholder not in html:
            raise RuntimeError(f"Template-Platzhalter fehlt: {placeholder}")
        html = html.replace(placeholder, value)

    unresolved = re.findall(r"__[A-Z][A-Z0-9_]*__|<!--INLINE_[A-Z_]+-->", html)
    if unresolved:
        raise RuntimeError(f"Nicht aufgelöste Platzhalter: {sorted(set(unresolved))}")

    html = normalize_newlines(html)
    metadata = {
        "appVersion": app_version,
        "leafletVersion": leaflet_version,
        "scriptHashes": script_hashes,
        "bytes": len(html.encode("utf-8")),
    }
    return html, metadata


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Nur prüfen, ohne IPLens.html zu schreiben")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Ausgabedatei")
    args = parser.parse_args()

    try:
        html, metadata = build_html()
        encoded = html.encode("utf-8")
        if args.check:
            if not args.output.is_file():
                print(f"FEHLER: {args.output} fehlt.", file=sys.stderr)
                return 1
            if args.output.read_bytes() != encoded:
                print(f"FEHLER: {args.output} ist nicht aktuell. Bitte Build ausführen.", file=sys.stderr)
                return 1
            print(f"OK: {args.output.name} ist reproduzierbar und aktuell ({metadata['bytes']} Bytes).")
        else:
            args.output.write_bytes(encoded)
            print(
                f"Gebaut: {args.output} | {metadata['appVersion']} | "
                f"Leaflet {metadata['leafletVersion']} | {metadata['bytes']} Bytes"
            )
        return 0
    except (OSError, ValueError, KeyError, RuntimeError, json.JSONDecodeError) as error:
        print(f"Build fehlgeschlagen: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
