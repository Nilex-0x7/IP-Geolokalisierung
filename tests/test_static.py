from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class DocumentParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.labels = []
        self.aria_references = []
        self.buttons = []
        self.external_links = []
        self.external_assets = []
        self.html_attributes = {}
        self.titles = 0

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "html":
            self.html_attributes = attributes
        if tag == "title":
            self.titles += 1
        if "id" in attributes:
            self.ids.append(attributes["id"])
        if tag == "label" and "for" in attributes:
            self.labels.append(attributes["for"])
        for name in ("aria-controls", "aria-labelledby", "aria-describedby"):
            if name in attributes:
                self.aria_references.extend(attributes[name].split())
        if tag == "button":
            self.buttons.append(attributes)
        if tag == "a" and attributes.get("target") == "_blank":
            self.external_links.append(attributes)
        if tag == "script" and attributes.get("src"):
            self.external_assets.append((tag, attributes["src"]))
        if tag == "link" and "stylesheet" in attributes.get("rel", "").split():
            self.external_assets.append((tag, attributes.get("href", "")))

    handle_startendtag = handle_starttag


class StaticHtmlTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.parser = DocumentParser()
        cls.parser.feed((ROOT / "IPLens.html").read_text(encoding="utf-8"))

    def test_ids_are_unique(self):
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)))

    def test_label_and_aria_references_resolve(self):
        ids = set(self.parser.ids)
        self.assertTrue(set(self.parser.labels).issubset(ids))
        self.assertTrue(set(self.parser.aria_references).issubset(ids))

    def test_buttons_have_explicit_type(self):
        for button in self.parser.buttons:
            self.assertIn(button.get("type"), ("button", "submit", "reset"), button)

    def test_new_tabs_use_noopener_and_noreferrer(self):
        for link in self.parser.external_links:
            rel = set(link.get("rel", "").split())
            self.assertTrue({"noopener", "noreferrer"}.issubset(rel), link)

    def test_no_external_scripts_or_stylesheets(self):
        self.assertEqual(self.parser.external_assets, [])

    def test_document_language_and_title_exist(self):
        self.assertIn(self.parser.html_attributes.get("lang"), ("de", "en"))
        self.assertEqual(self.parser.titles, 1)


if __name__ == "__main__":
    unittest.main()
