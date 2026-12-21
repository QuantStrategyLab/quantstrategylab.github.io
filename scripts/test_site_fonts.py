"""The publication guard accepts only the pinned font bytes at the pinned path."""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import check_site  # noqa: E402

FONT = Path(check_site.__file__).resolve().parent.parent / "site/assets/archivo.woff2"


class ReviewedFontTest(unittest.TestCase):
    def status(self, rel: str, raw: bytes) -> str:
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / rel
            path.parent.mkdir(parents=True)
            path.write_bytes(raw)
            return check_site.read_deployed_site_asset(Path(folder), path)[0]

    def test_published_font_is_accepted(self):
        self.assertEqual(self.status("site/assets/archivo.woff2", FONT.read_bytes()), "skip")

    def test_moved_or_changed_font_is_reported(self):
        self.assertEqual(self.status("site/assets/other.woff2", FONT.read_bytes()), "unscanned_binary")
        self.assertEqual(self.status("site/assets/archivo.woff2", FONT.read_bytes() + b"x"), "unscanned_binary")


if __name__ == "__main__":
    unittest.main()
