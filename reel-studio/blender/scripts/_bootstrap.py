"""Make ghostlap_blender importable inside Blender. Complete; do not edit."""
import sys
from pathlib import Path

BLENDER_DIR = Path(__file__).resolve().parents[1]
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

REQUIRED_BLENDER = (4, 5)


def check_blender_version():
    """Refuse to run on a Blender older than REQUIRED_BLENDER (major, minor)."""
    import bpy

    if tuple(bpy.app.version[:2]) < REQUIRED_BLENDER:
        raise SystemExit(f"Blender {REQUIRED_BLENDER[0]}.{REQUIRED_BLENDER[1]}+ required, found {bpy.app.version_string}")
