import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("ip_geolocation_build", ROOT / "tools/build.py")
build = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(build)


class VendorFallbackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.integrity = json.loads((ROOT / "vendor-integrity.json").read_text(encoding="utf-8"))
        cls.images = cls.integrity["libraries"]["Leaflet"]["images"]

    def test_base64_fallback_reproduces_every_original_png_hash(self):
        for relative_path, expected_hash in self.images.items():
            with self.subTest(path=relative_path), tempfile.TemporaryDirectory() as directory:
                temporary_root = Path(directory)
                encoded_target = temporary_root / f"{relative_path}.base64"
                encoded_target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / f"{relative_path}.base64", encoded_target)
                with mock.patch.object(build, "ROOT", temporary_root):
                    data = build.read_vendor_bytes(relative_path)
                self.assertEqual(hashlib.sha256(data).hexdigest(), expected_hash)

    def test_invalid_base64_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            temporary_root = Path(directory)
            relative_path = "assets/vendor/leaflet/images/invalid.png"
            encoded_target = temporary_root / f"{relative_path}.base64"
            encoded_target.parent.mkdir(parents=True, exist_ok=True)
            encoded_target.write_text("keine gueltigen Base64-Daten!!!", encoding="ascii")
            with mock.patch.object(build, "ROOT", temporary_root):
                with self.assertRaises(RuntimeError):
                    build.read_vendor_bytes(relative_path)


if __name__ == "__main__":
    unittest.main()
