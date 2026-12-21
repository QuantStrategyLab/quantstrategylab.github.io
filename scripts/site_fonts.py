"""Fonts reviewed for publication.

A font cannot be scanned for identifiers, so each file is pinned by path and SHA-256.
Any other binary, a moved copy or changed bytes is still reported by check_site.py.
"""

from __future__ import annotations

import hashlib

REVIEWED_SITE_FONTS: dict[str, str] = {
    "site/assets/archivo.woff2": "e3a28eade21a900c7155a247757f4b2834c07bb7ef07ad7efa55cebaac1e8f5e",
}


def is_reviewed_font(rel: str, raw: bytes) -> bool:
    return REVIEWED_SITE_FONTS.get(rel) == hashlib.sha256(raw).hexdigest()
