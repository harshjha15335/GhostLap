"""Download every manifest asset and write CREDITS.md. CONTRACT.md §3. Runs in plain Python 3.11+:

    python reel-studio/blender/scripts/fetch_assets.py
"""

import _bootstrap  # noqa: F401


def main(argv: list) -> int:
    """assets.fetch() every MANIFEST entry, then assets.write_credits(); exit code 1 if any fails."""
    raise NotImplementedError


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[1:]))
