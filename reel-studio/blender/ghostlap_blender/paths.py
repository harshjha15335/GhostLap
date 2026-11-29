"""Repository paths used by the pipeline. Complete; do not edit."""
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
BUNDLE = REPO_ROOT / "public" / "data" / "2026" / "races" / "baku.json"
POSBIN = REPO_ROOT / "public" / "data" / "2026" / "races" / "baku.pos.bin"
SEASON = REPO_ROOT / "public" / "data" / "2026" / "season.json"
ALIGN = REPO_ROOT / "scripts" / "circuits" / "baku" / "baku.align.json"
CITY_GLB = REPO_ROOT / "reel-studio" / "public" / "models" / "baku-city.glb"
CAR_GLB = REPO_ROOT / "public" / "models" / "w17-high.glb"
BLENDER_DIR = REPO_ROOT / "reel-studio" / "blender"
ASSETS_DIR = BLENDER_DIR / "assets"
OUT_DIR = BLENDER_DIR / "out"
