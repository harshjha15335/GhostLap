"""The contract itself: frozen public API, no stubs, stdlib only, protected files unchanged."""

import ast
import hashlib
import importlib
import inspect
import re
import sys
import unittest

from _util import BLENDER_DIR, HERE

PKG = BLENDER_DIR / "ghostlap_blender"
SCRIPTS = BLENDER_DIR / "scripts"

SIGNATURES = {
    "coords.real_metres_per_unit": "() -> 'float'",
    "coords.units_to_blender": "(x: 'float', y: 'float', z: 'float') -> 'tuple[float, float, float]'",
    "coords.bundle_metres_to_real": "(m: 'float') -> 'float'",
    "sun.solar_position": "(lat_deg: 'float', lon_deg: 'float', when: 'datetime') -> 'tuple[float, float]'",
    "sun.race_sun": "() -> 'tuple[float, float]'",
    "sun.sun_direction": "(elevation_deg: 'float', azimuth_deg: 'float') -> 'tuple[float, float, float]'",
    "sun.sun_rotation_euler": "(elevation_deg: 'float', azimuth_deg: 'float') -> 'tuple[float, float, float]'",
    "centreline.CentreLine.from_bundle": "(bundle_path=PosixPath) -> \"'CentreLine'\"",
    "centreline.CentreLine.f_of_vertex": "(self, i: 'int') -> 'float'",
    "centreline.CentreLine.frame": "(self, f: 'float') -> 'Frame'",
    "centreline.CentreLine.point": "(self, f: 'float', lateral_m: 'float' = 0.0, up_m: 'float' = 0.0) -> 'Vec3'",
    "centreline.CentreLine.f_at_s": "(self, s_m: 'float') -> 'float'",
    "centreline.CentreLine.frames": "(self, step_m: 'float' = 0.5, f0: 'float' = 0.0, f1: 'float' = 1.0) -> 'list[Frame]'",
    "positions.RealPositions.load": "(bundle_path=PosixPath, posbin_path=PosixPath) -> \"'RealPositions'\"",
    "positions.RealPositions.raw": "(self, driver: 'int', k: 'int') -> 'tuple[float, bool, float]'",
    "positions.RealPositions.sample_linear": "(self, driver: 'int', t: 'float') -> 'tuple[float, float] | None'",
    "positions.RealPositions.sample_smooth": "(self, driver: 'int', t: 'float') -> 'tuple[float, float] | None'",
    "motion.car_pose": "(centre: 'CentreLine', positions: 'RealPositions', driver: 'int', t: 'float') -> 'Pose | None'",
    "assets.fetch": "(asset: 'Asset', assets_dir: 'Path' = PosixPath) -> 'Path'",
    "assets.write_credits": "(assets_dir: 'Path' = PosixPath) -> 'Path'",
}

SCRIPT_FUNCS = {
    "build_track.py": {"build_track": ["centre", "collection"]},
    "build_city.py": {"build_city": ["collection"]},
    "build_cars.py": {"add_car": ["driver", "collection"], "apply_pose": ["car", "pose", "frame", "fps"]},
    "build_shot.py": {"main": ["argv"]},
    "fetch_assets.py": {"main": ["argv"]},
}

#: auditor-owned files: any change here must come from the auditor (see CONTRACT.md §1)
PROTECTED = [
    "CONTRACT.md",
    "ghostlap_blender/paths.py",
    "ghostlap_blender/layout.py",
    "scripts/_bootstrap.py",
    "scripts/decode_models.mjs",
    "audit/compare.py",
    "audit/onboard_reference.json",
    "audit/check_scene.py",
    "tests/_util.py",
    "tests/golden.json",
    "tests/test_coords.py",
    "tests/test_sun.py",
    "tests/test_centreline.py",
    "tests/test_positions.py",
    "tests/test_motion.py",
    "tests/test_assets.py",
]

STUB_PATTERNS = re.compile(r"NotImplementedError|\bTODO\b|\bFIXME\b|\bXXX\b|placeholder|\bstub\b", re.I)
SUCCESS_PRINT = re.compile(r"print\([^)]*success", re.I)


def _norm(sig: str) -> str:
    # default paths render differently per OS; compare their type only
    return re.sub(r"(Posix|Windows)Path\('[^']*'\)", "PosixPath", sig)


def _py_files():
    return sorted(list(PKG.glob("*.py")) + list(SCRIPTS.glob("*.py")))


class TestContract(unittest.TestCase):
    def test_signatures_frozen(self):
        for dotted, want in SIGNATURES.items():
            mod_name, *attrs = dotted.split(".")
            obj = importlib.import_module(f"ghostlap_blender.{mod_name}")
            for a in attrs:
                obj = getattr(obj, a)
            self.assertEqual(_norm(str(inspect.signature(obj))), want, dotted)

    def test_script_entry_points(self):
        for name, funcs in SCRIPT_FUNCS.items():
            tree = ast.parse((SCRIPTS / name).read_text(encoding="utf-8"))
            defs = {n.name: [a.arg for a in n.args.args] for n in tree.body if isinstance(n, ast.FunctionDef)}
            for fn, args in funcs.items():
                self.assertIn(fn, defs, f"{name}: {fn}")
                self.assertEqual(defs[fn], args, f"{name}: {fn} arguments")

    def test_no_stubs_left(self):
        problems = []
        for p in _py_files():
            src = p.read_text(encoding="utf-8")
            for i, line in enumerate(src.splitlines(), 1):
                if STUB_PATTERNS.search(line) or SUCCESS_PRINT.search(line):
                    problems.append(f"{p.relative_to(BLENDER_DIR)}:{i}: {line.strip()}")
            for node in ast.walk(ast.parse(src)):
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    body = [b for b in node.body if not (isinstance(b, ast.Expr) and isinstance(b.value, ast.Constant))]
                    if not body or all(isinstance(b, ast.Pass) or (isinstance(b, ast.Expr) and b.value is Ellipsis) for b in body):
                        problems.append(f"{p.relative_to(BLENDER_DIR)}:{node.lineno}: empty function {node.name}")
        self.assertEqual(problems, [], "unfinished code:\n" + "\n".join(problems))

    def test_errors_are_not_swallowed(self):
        """an except block must raise, return a non-zero exit code, or `continue` a search loop"""
        problems = []
        for p in _py_files():
            for node in ast.walk(ast.parse(p.read_text(encoding="utf-8"))):
                if not isinstance(node, ast.ExceptHandler):
                    continue
                ok = False
                for b in ast.walk(ast.Module(body=node.body, type_ignores=[])):
                    if isinstance(b, (ast.Raise, ast.Continue)):
                        ok = True
                    if isinstance(b, ast.Return) and isinstance(b.value, ast.Constant) and isinstance(b.value.value, int) and b.value.value != 0:
                        ok = True
                if not ok:
                    problems.append(f"{p.relative_to(BLENDER_DIR)}:{node.lineno}")
        self.assertEqual(problems, [], "except blocks that hide a failure:\n" + "\n".join(problems))

    def test_core_is_stdlib_only(self):
        allowed = set(sys.stdlib_module_names) | {"ghostlap_blender"}
        for p in PKG.glob("*.py"):
            for node in ast.walk(ast.parse(p.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Import):
                    names = [a.name.split(".")[0] for a in node.names]
                elif isinstance(node, ast.ImportFrom) and node.level == 0:
                    names = [node.module.split(".")[0]]
                else:
                    continue
                for n in names:
                    self.assertIn(n, allowed, f"{p.name} imports {n}: ghostlap_blender must be standard library only")

    def test_protected_files_unchanged(self):
        sums = dict(line.split("  ", 1)[::-1] for line in (HERE / "PROTECTED.sha256").read_text().splitlines() if line)
        for rel in PROTECTED:
            got = hashlib.sha256((BLENDER_DIR / rel).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
            self.assertEqual(got, sums.get(rel), f"{rel} was changed: only the auditor edits it")


if __name__ == "__main__":
    unittest.main()
