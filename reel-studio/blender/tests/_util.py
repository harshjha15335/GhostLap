"""Shared helpers for the contract tests. Part of the audit; do not edit."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BLENDER_DIR = HERE.parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

GOLDEN = json.loads((HERE / "golden.json").read_text())


def close(tc, a, b, tol, msg=""):
    """assert every element of a and b (numbers or nested sequences) is within tol"""
    if isinstance(a, (list, tuple)):
        tc.assertEqual(len(a), len(b), msg)
        for x, y in zip(a, b):
            close(tc, x, y, tol, msg)
    else:
        tc.assertLessEqual(abs(float(a) - float(b)), tol, f"{msg}: {a} vs {b} (tol {tol})")
