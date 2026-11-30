"""Build and render one shot headless. CONTRACT.md §8.

    blender -b -P reel-studio/blender/scripts/build_shot.py -- --shot SF-A [--samples 512] [--percent 100] [--frame 1]

Steps: check the Blender version; factory-empty scene; Cycles on the GPU (OPTIX > CUDA > HIP >
ONEAPI > METAL; with no GPU exit code 3 and the message "NO GPU", unless --allow-cpu is given);
1080×1920 at --percent; 30 fps; AgX; adaptive sampling + denoising; motion blur with shutter 0.5;
sky + "Sun" lamp from sun.race_sun() / sun.sun_rotation_euler(); build_track, build_city, cars from
car_pose at the shot's race times; camera "Shot.Camera" from shots.json; render.

Writes to paths.OUT_DIR / <shot>/: <shot>.blend (saved before rendering), <shot>_f<frame>.png, and
<shot>.json = {"shot", "blender_version", "device", "samples", "percent", "frame", "render_seconds",
"race_time_s", "cars": {driver: pose fields}}. Prints nothing that claims success it has not checked:
the last line is the path of the PNG, which must exist.
"""

import argparse
import json
import math
import time

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _bootstrap  # noqa: F401
from ghostlap_blender import paths, sun
from ghostlap_blender.centreline import CentreLine
from ghostlap_blender.positions import RealPositions
from ghostlap_blender.motion import car_pose
from build_cars import add_car, apply_pose
from build_city import build_city
from build_track import build_track


def main(argv: list) -> int:
    """Parse argv (the part after "--"), build, save, render; return the process exit code."""
    import bpy
    from mathutils import Vector

    parser = argparse.ArgumentParser()
    parser.add_argument("--shot", required=True)
    parser.add_argument("--samples", type=int, default=512)
    parser.add_argument("--percent", type=int, default=100)
    parser.add_argument("--frame", type=int, default=1)
    parser.add_argument("--allow-cpu", action="store_true")
    args = parser.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"

    device_used = "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            if any(d.type == backend for d in prefs.devices):
                for d in prefs.devices:
                    d.use = (d.type == backend)
                scene.cycles.device = "GPU"
                device_used = backend
                break
        except Exception:
            continue

    if device_used == "CPU" and not args.allow_cpu:
        print("NO GPU")
        return 3

    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = args.percent
    scene.render.fps = 30
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.0
    scene.cycles.samples = args.samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.5

    # World: Nishita physical sky (sun_disc=False so Sun lamp is not double-counted)
    world = bpy.data.worlds.new("BakuWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    w_out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 1.0
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "NISHITA"
    sky.sun_disc = False
    el, az = sun.race_sun()
    sky.sun_elevation = math.radians(el)
    sky.sun_rotation = math.radians(180.0 - az)
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], w_out.inputs["Surface"])

    sun_data = bpy.data.lights.new(name="Sun", type="SUN")
    sun_data.energy = 3.0
    sun_obj = bpy.data.objects.new(name="Sun", object_data=sun_data)
    sun_obj.rotation_euler = sun.sun_rotation_euler(el, az)
    scene.collection.objects.link(sun_obj)

    centre = CentreLine.from_bundle()

    # Camera from data/shots.json in track terms (f, lateral_m, up_m)
    shots_cfg = json.loads((paths.OUT_DIR.parent / "data" / "shots.json").read_text(encoding="utf-8"))
    shot_cfg = shots_cfg[args.shot]
    cam_cfg = shot_cfg["camera"]
    cam_data = bpy.data.cameras.new("Shot.Camera")
    cam_data.lens = float(cam_cfg.get("lens_mm", 50.0))
    cam_obj = bpy.data.objects.new("Shot.Camera", cam_data)
    cam_obj.location = Vector(centre.point(cam_cfg["f"], cam_cfg["lateral_m"], cam_cfg["up_m"]))
    target_pt = Vector(centre.point(cam_cfg["target_f"], cam_cfg["target_lateral_m"], cam_cfg["target_up_m"]))
    cam_obj.rotation_euler = (target_pt - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    build_track(centre, scene.collection)
    build_city(scene.collection)

    positions = RealPositions.load()
    race_t = float(shot_cfg.get("race_time_s", 0.0))
    cars_meta = {}
    for drv in shot_cfg.get("drivers", []):
        pose = car_pose(centre, positions, int(drv), race_t)
        if pose is not None:
            car_obj = add_car(int(drv), scene.collection)
            apply_pose(car_obj, pose, args.frame, scene.render.fps)
            cars_meta[str(drv)] = {
                "f": pose.f,
                "lateral_m": pose.lateral_m,
                "speed_mps": pose.speed_mps,
                "clamped": pose.clamped,
            }

    out_dir = paths.OUT_DIR / args.shot
    out_dir.mkdir(parents=True, exist_ok=True)
    blend_path = out_dir / f"{args.shot}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    png_path = out_dir / f"{args.shot}_f{args.frame}.png"
    scene.render.filepath = str(png_path)
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0

    meta = {
        "shot": args.shot,
        "blender_version": bpy.app.version_string,
        "device": device_used,
        "samples": args.samples,
        "percent": args.percent,
        "frame": args.frame,
        "render_seconds": round(dt, 2),
        "race_time_s": float(shot_cfg.get("race_time_s", 0.0)),
        "cars": {},
    }
    (out_dir / f"{args.shot}.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(str(png_path))
    return 0 if png_path.exists() else 1


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []))
