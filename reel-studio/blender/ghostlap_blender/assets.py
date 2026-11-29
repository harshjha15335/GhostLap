"""Asset manifest and downloader. Every file the pipeline uses that is not in the repo is listed here.

Rules (CONTRACT.md §3): licence CC0 or CC-BY-4.0 only; https URLs; the sha256 and size are
pinned from a real download (a mismatch on a later download is an error, not an update);
`category` must cover every entry of REQUIRED_CATEGORIES.
"""

from __future__ import annotations

from pathlib import Path
from typing import NamedTuple

from . import paths

ALLOWED_LICENCES = ("CC0-1.0", "CC-BY-4.0")

REQUIRED_CATEGORIES = (
    "hdri",
    "asphalt",
    "asphalt_worn",
    "concrete_barrier",
    "road_paint",
    "kerb_paint",
    "paving",
    "facade_stone",
    "facade_plaster",
    "glass",
    "grass",
    "tree",
)


class Asset(NamedTuple):
    category: str
    #: file name under paths.ASSETS_DIR (may include one sub-folder, e.g. "asphalt/asphalt_02_diff_4k.jpg")
    file: str
    url: str
    sha256: str
    size: int
    title: str
    author: str
    licence: str
    source_page: str


MANIFEST: list[Asset] = []


def fetch(asset: Asset, assets_dir: Path = paths.ASSETS_DIR) -> Path:
    """Download `asset` if missing (to a .part file, then rename), verify size and sha256
    (ValueError on mismatch; the bad file is deleted) and return its path. Idempotent."""
    raise NotImplementedError


def write_credits(assets_dir: Path = paths.ASSETS_DIR) -> Path:
    """Write assets_dir/CREDITS.md: one line per asset with title, author, licence, source_page, file."""
    raise NotImplementedError
