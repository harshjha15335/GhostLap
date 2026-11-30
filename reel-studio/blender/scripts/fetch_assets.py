"""Download every manifest asset and write CREDITS.md. CONTRACT.md §3. Runs in plain Python 3.11+:

    python reel-studio/blender/scripts/fetch_assets.py
"""

import zipfile
import _bootstrap  # noqa: F401
from ghostlap_blender import assets, paths


def main(argv: list) -> int:
    """assets.fetch() every MANIFEST entry, then assets.write_credits(); exit code 1 if any fails."""
    try:
        for item in assets.MANIFEST:
            dest = assets.fetch(item)
            if dest.suffix.lower() == ".zip":
                out_dir = dest.parent / "Facade001"
                if not out_dir.exists():
                    out_dir.mkdir(parents=True, exist_ok=True)
                    with zipfile.ZipFile(dest, "r") as zf:
                        zf.extractall(out_dir)
        assets.write_credits()
        return 0
    except Exception as exc:
        print(f"fetch_assets failed: {exc}")
        return 1


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[1:]))
