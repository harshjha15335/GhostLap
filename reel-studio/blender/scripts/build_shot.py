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

import _bootstrap  # noqa: F401


def main(argv: list) -> int:
    """Parse argv (the part after "--"), build, save, render; return the process exit code."""
    raise NotImplementedError


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []))
