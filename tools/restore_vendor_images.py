#!/usr/bin/env python3
"""Restore the original Leaflet PNG files from their base64 sources."""

from __future__ import annotations

import argparse
import base64
import binascii
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
INTEGRITY_PATH = ROOT / "vendor-integrity.json"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def decode_source(encoded_path: Path) -> bytes:
    encoded = b"".join(encoded_path.read_bytes().split())
    return base64.b64decode(encoded, validate=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Nur vorhandene PNG-Dateien prüfen, ohne Dateien zu schreiben",
    )
    args = parser.parse_args()

    integrity = json.loads(INTEGRITY_PATH.read_text(encoding="utf-8"))
    images = integrity["libraries"]["Leaflet"]["images"]
    errors = []

    for relative_path, expected_hash in images.items():
        target = ROOT / relative_path
        encoded_path = ROOT / f"{relative_path}.base64"
        try:
            data = decode_source(encoded_path)
        except (OSError, ValueError, binascii.Error) as error:
            errors.append(f"{encoded_path.relative_to(ROOT)}: {error}")
            continue

        actual_hash = sha256(data)
        if actual_hash != expected_hash:
            errors.append(
                f"{encoded_path.relative_to(ROOT)}: erwartet {expected_hash}, erhalten {actual_hash}"
            )
            continue

        if args.check:
            if not target.is_file():
                errors.append(f"{relative_path}: PNG-Datei fehlt")
            elif sha256(target.read_bytes()) != expected_hash:
                errors.append(f"{relative_path}: PNG-Hash weicht ab")
            else:
                print(f"OK: {relative_path}")
            continue

        target.parent.mkdir(parents=True, exist_ok=True)
        if target.is_file() and target.read_bytes() == data:
            print(f"Unverändert: {relative_path}")
        else:
            target.write_bytes(data)
            print(f"Wiederhergestellt: {relative_path}")

    for error in errors:
        print(f"FEHLER: {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
