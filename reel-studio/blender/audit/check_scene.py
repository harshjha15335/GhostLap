"""Auditor's scene check. Runs inside Blender on a built shot; exit code 1 on any failure.

    blender -b reel-studio/blender/out/SF-A/SF-A.blend -P reel-studio/blender/audit/check_scene.py -- --shot SF-A [--allow-cpu]

Writes reel-studio/blender/out/<shot>/audit.json and prints one PASS/FAIL line per check.
Owned by the auditor (CONTRACT.md §1): do not edit.
"""

import argparse
import json
import math
import random
import re
import sys
from array import array
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.kdtree import KDTree

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ghostlap_blender import coords, layout, paths, sun  # noqa: E402
from ghostlap_blender.centreline import CentreLine  # noqa: E402
from ghostlap_blender.motion import car_pose  # noqa: E402
from ghostlap_blender.positions import RealPositions  # noqa: E402

RESULTS = []

#: stretches where the centre line runs ~9 m from another part of the lap (CONTRACT.md §7, auditor item)
KNOWN_OVERLAP_F = ((0.35, 0.42), (0.77, 0.84))


def check(name, ok, detail=""):
    RESULTS.append({"check": name, "ok": bool(ok), "detail": str(detail)})
    print(f"{'PASS' if ok else 'FAIL'}  {name}  {detail}")


def world_verts(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    mw = obj.matrix_world
    pts = [mw @ v.co for v in me.vertices]
    normals = [(mw.to_3x3() @ p.normal).normalized() for p in me.polygons]
    uv = None
    if me.uv_layers.get("UVMap"):
        uv = [d.uv.copy() for d in me.uv_layers["UVMap"].data]
    ev.to_mesh_clear()
    return pts, normals, uv


def kd(points):
    t = KDTree(len(points))
    for i, p in enumerate(points):
        t.insert(p, i)
    t.balance()
    return t


def world_bbox(objs):
    lo = Vector((1e18, 1e18, 1e18))
    hi = -lo
    for o in objs:
        if o.type != "MESH":
            continue
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    return lo, hi


def find(name_prefix):
    return [o for o in bpy.data.objects if o.name == name_prefix or o.name.startswith(name_prefix + ".")]


def under(o, root):
    while o.parent is not None:
        if o.parent == root:
            return True
        o = o.parent
    return False


def textured(mat):
    if not mat or not mat.use_nodes:
        return False
    kinds = {n.type for n in mat.node_tree.nodes}
    return bool(kinds & {"TEX_IMAGE", "TEX_NOISE", "TEX_VORONOI", "TEX_WAVE", "TEX_BRICK", "TEX_MUSGRAVE", "TEX_GRADIENT"})


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", required=True)
    ap.add_argument("--allow-cpu", action="store_true")
    a = ap.parse_args(argv)
    out_dir = paths.OUT_DIR / a.shot
    manifest_path = out_dir / f"{a.shot}.json"
    check("manifest exists", manifest_path.exists(), manifest_path)
    man = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    for key in ("shot", "blender_version", "device", "samples", "percent", "frame", "render_seconds", "race_time_s", "cars"):
        check(f"manifest has {key}", key in man)

    sc = bpy.context.scene
    sc.frame_set(int(man.get("frame", sc.frame_current)))
    r = sc.render
    check("engine Cycles", r.engine == "CYCLES", r.engine)
    check("GPU device", a.allow_cpu or (sc.cycles.device == "GPU" and man.get("device", "CPU") != "CPU"), f"{sc.cycles.device} / {man.get('device')}")
    check("1080x1920", (r.resolution_x, r.resolution_y) == (1080, 1920), (r.resolution_x, r.resolution_y))
    check("30 fps", r.fps == 30 and r.fps_base == 1.0, r.fps)
    check("AgX view transform", sc.view_settings.view_transform.startswith("AgX"), sc.view_settings.view_transform)
    check("motion blur 180°", r.use_motion_blur and abs(r.motion_blur_shutter - 0.5) < 1e-6, r.motion_blur_shutter)
    check("adaptive sampling + denoise", sc.cycles.use_adaptive_sampling and sc.cycles.use_denoising)
    check("camera is Shot.Camera", sc.camera is not None and sc.camera.name == "Shot.Camera", sc.camera and sc.camera.name)

    required = ["Track.Asphalt", "Track.LineL", "Track.LineR", "Track.WallL", "Track.WallR", "Track.FenceL",
                "Track.FenceR", "Track.FencePostsL", "Track.FencePostsR", "City.Root", "Sun", "Shot.Camera"]
    for n in required:
        check(f"object {n}", n in bpy.data.objects)
    if any(n not in bpy.data.objects for n in required):
        return finish(out_dir)

    cl = CentreLine.from_bundle()
    k = coords.real_metres_per_unit()

    # sun
    s = bpy.data.objects["Sun"]
    beam = (s.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized()
    want = -Vector(sun.sun_direction(*sun.race_sun()))
    ang = math.degrees(beam.angle(want))
    check("sun direction = race time", s.type == "LIGHT" and s.data.type == "SUN" and ang < 0.5, f"{ang:.2f}°")

    # city scale
    root = bpy.data.objects["City.Root"]
    check("City.Root scale", all(abs(c - k) < 1e-4 for c in root.scale), tuple(root.scale))
    for prefix, h, tol in (("flame-towers", 190.0, 6.0), ("maiden-tower", 29.5, 2.0)):
        objs = find(prefix)
        if not objs:
            check(f"{prefix} present", False)
            continue
        lo, hi = world_bbox(objs[0].children_recursive)
        check(f"{prefix} height", abs((hi.z - lo.z) - h) <= tol, f"{hi.z - lo.z:.1f} m (want {h}±{tol})")

    # asphalt
    pts, normals, uv = world_verts(bpy.data.objects["Track.Asphalt"])
    up = sum(1 for n in normals if n.z > 0.7) / max(1, len(normals))
    check("asphalt faces up", up >= 0.99, f"{up:.3f}")
    tree = kd(pts)
    frames = [cl.frame(i / 60 + 0.004) for i in range(60)]
    worst = 0.0
    for fr in frames:
        for lat in (-fr.half_left_m, fr.half_right_m):
            worst = max(worst, tree.find(Vector(cl.point(fr.f, lat)))[2])
    check("asphalt reaches both edges", worst <= 0.30, f"worst {worst:.2f} m")
    beyond = 0
    for fr in frames:
        for lat in (-(fr.half_left_m + 0.4), fr.half_right_m + 0.4):
            if tree.find(Vector(cl.point(fr.f, lat)))[2] < 0.3:
                beyond += 1
    check("asphalt stops at the edges", beyond == 0, f"{beyond} points beyond the edge")
    if uv:
        us = [c.x for c in uv]
        span = max(us) - min(us)
        check("asphalt UV u = metres / tile", abs(span - cl.length_m / layout.ASPHALT_TILE_M) < 2.0, f"{span:.1f}")
    else:
        check("asphalt UVMap", False)

    # walls and fences: position and clearance
    for side, sign in (("L", -1), ("R", 1)):
        wpts, _, _ = world_verts(bpy.data.objects[f"Track.Wall{side}"])
        wt = kd(wpts)
        far = max(wt.find(Vector(cl.point(fr.f, sign * ((fr.half_left_m if sign < 0 else fr.half_right_m) + layout.WALL_GAP_M), layout.WALL_HEIGHT_M)))[2] for fr in frames)
        check(f"wall {side} at the edge, full height", far <= 0.6, f"worst {far:.2f} m")
        # a wall vertex closer to a centre point than its half-width + gap is on the asphalt. Hits near the
        # wall's own stretch of track are errors; hits from a different stretch (the lap passes close to
        # itself) are reported as overlapping sections (CONTRACT.md §7), not as a wall error.
        own = other = 0
        for fr in cl.frames(10.0):
            half = min(fr.half_left_m, fr.half_right_m)
            t = Vector(fr.tangent)
            for co, _, _ in wt.find_range(Vector(fr.pos) + Vector((0, 0, 0.5)), half + layout.WALL_GAP_M - 0.05):
                # beside this frame (along-track offset < 2 m) = the wall stands on this stretch's asphalt;
                # anything else comes from another stretch of the lap passing close by
                in_overlap = any(a <= fr.f <= b for a, b in KNOWN_OVERLAP_F)
                if abs((co - Vector(fr.pos)).dot(t)) < 2.0 and not in_overlap:
                    own += 1
                else:
                    other += 1
        check(f"wall {side} clear of the track", own == 0, f"{own} vertices on their own stretch of asphalt")
        RESULTS.append({"check": f"wall {side} overlapping sections (info)", "ok": True, "detail": f"{other} vertices"})
        print(f"INFO  wall {side} near another stretch of track: {other} vertices (CONTRACT.md §7)")
        fpts, _, _ = world_verts(bpy.data.objects[f"Track.Fence{side}"])
        ft = kd(fpts)
        far = max(ft.find(Vector(cl.point(fr.f, sign * ((fr.half_left_m if sign < 0 else fr.half_right_m) + layout.WALL_GAP_M + layout.FENCE_SETBACK_M), layout.FENCE_TOP_M)))[2] for fr in frames)
        check(f"fence {side} top in place", far <= 0.6, f"worst {far:.2f} m")

    # materials: track and city surfaces must be textured
    flat = sorted({m.name for o in bpy.data.objects if o.type == "MESH" and (o.name.startswith("Track.") or under(o, root))
                   for m in [s.material for s in o.material_slots] if not textured(m)})
    check("track/city materials textured", not flat, ", ".join(flat[:12]))

    # cars
    cars = [o for o in bpy.data.objects if re.fullmatch(r"Car\.\d+", o.name)]
    want_cars = man.get("cars", {})
    check("cars present", len(cars) >= max(1, len(want_cars)), [c.name for c in cars])
    rp = RealPositions.load()
    t_race = man.get("race_time_s")
    centre_tree = kd([Vector(fr.pos) for fr in cl.frames(0.5)])
    allf = cl.frames(0.5)
    boxes = []
    for car in cars:
        n = int(car.name.split(".")[1])
        wheels = [f"{car.name}.Wheel{w}" for w in ("FL", "FR", "RL", "RR")]
        check(f"{car.name} wheels split", all(w in bpy.data.objects for w in wheels))
        meshes = [o for o in car.children_recursive if o.type == "MESH"]
        lo, hi = world_bbox(meshes)
        loc = car.matrix_world.translation
        fr = allf[centre_tree.find(loc)[1]]
        lat = (loc - Vector(fr.pos)).dot(Vector(fr.right))
        check(f"{car.name} on the road", abs(lo.z - fr.pos[2]) <= 0.06, f"gap {lo.z - fr.pos[2]:+.3f} m")
        check(f"{car.name} inside the track", -fr.half_left_m + 0.9 <= lat <= fr.half_right_m - 0.9, f"lateral {lat:+.2f} m")
        for w in wheels:
            if w in bpy.data.objects:
                wz = bpy.data.objects[w].matrix_world.translation.z - fr.pos[2]
                check(f"{w} hub height", abs(wz - layout.WHEEL_RADIUS_M) <= 0.06, f"{wz:.3f} m")
        if t_race is not None:
            p = car_pose(cl, rp, n, float(t_race))
            d = (loc - Vector(p.position)).length if p else 1e9
            check(f"{car.name} at its real position", d <= 0.05, f"{d:.3f} m")
        boxes.append((car.name, lo, hi))
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            (na, la, ha), (nb, lb, hb) = boxes[i], boxes[j]
            overlap = la.x < hb.x and lb.x < ha.x and la.y < hb.y and lb.y < ha.y
            check(f"{na} / {nb} no overlap", not overlap)

    # the render
    png = out_dir / f"{a.shot}_f{man.get('frame')}.png"
    check("render exists", png.exists(), png)
    if png.exists():
        img = bpy.data.images.load(str(png))
        w, h = img.size
        pct = man.get("percent", 100)
        check("render size", (w, h) == (1080 * pct // 100, 1920 * pct // 100), (w, h))
        buf = array("f", [0.0]) * (w * h * 4)
        img.pixels.foreach_get(buf)
        rnd = random.Random(1)
        lum, clip = [], 0
        for _ in range(20000):
            i = rnd.randrange(w * h) * 4
            r_, g_, b_ = buf[i], buf[i + 1], buf[i + 2]
            lum.append(0.2126 * r_ + 0.7152 * g_ + 0.0722 * b_)
            clip += max(r_, g_, b_) >= 0.999
        mean = sum(lum) / len(lum)
        sd = math.sqrt(sum((x - mean) ** 2 for x in lum) / len(lum))
        check("render not blank", sd > 0.08, f"stdev {sd:.3f}")
        check("render exposure", 0.12 < mean < 0.8, f"mean {mean:.3f}")
        check("render highlights not blown", clip / 20000 < 0.02, f"{100 * clip / 20000:.1f}% clipped")
    return finish(out_dir)


def finish(out_dir):
    out_dir.mkdir(parents=True, exist_ok=True)
    failed = [r for r in RESULTS if not r["ok"]]
    (out_dir / "audit.json").write_text(json.dumps({"passed": not failed, "results": RESULTS}, indent=1))
    print(f"\n{len(RESULTS) - len(failed)}/{len(RESULTS)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []))
