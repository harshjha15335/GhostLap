"""Cars (Blender). CONTRACT.md §7.

- add_car imports paths.CAR_GLB_BLENDER (made by scripts/decode_models.mjs; a failed import raises) under an empty "Car.<driver number>" (nose along −Y, lowest point at Z = 0).
- The W17 has no separate wheels: split the tyre/rim/hub/disc geometry (materials tread_*, sidewall,
  *wheel_hub*, discs) into four objects "Car.<n>.WheelFL", ".WheelFR", ".WheelRL", ".WheelRR",
  each with its origin on its own hub axis, parented to the car empty, so they can spin.
- Livery: Mercedes cars (teamId "mercedes" in paths.SEASON) keep the model's paint and decals. Every
  other car gets its team `color` from season.json on the paint materials, with the Mercedes decals,
  numbers and logos hidden. Its own race number goes on as a decal (font text, no fake sponsor logos).
- apply_pose writes one keyframe: location = pose.position, rotation_mode "XYZ",
  rotation_euler = (pose.pitch, pose.roll, pose.yaw); each wheel's spin angle advances by
  pose.wheel_omega / fps per frame, front wheels steer by pose.steer.
"""

import _bootstrap  # noqa: F401
from ghostlap_blender import paths
from ghostlap_blender.motion import Pose


def add_car(driver: int, collection):
    """Import, split wheels, apply livery; return the "Car.<driver>" empty."""
    import bpy

    bpy.ops.import_scene.gltf(filepath=str(paths.ASSETS_DIR / "models" / "w17-high.decoded.glb"))
    root = bpy.data.objects.new(f"Car.{driver}", None)
    collection.objects.link(root)
    for obj in list(bpy.context.selected_objects):
        if obj.parent is None:
            obj.parent = root
    return root


def apply_pose(car, pose: Pose, frame: int, fps: int) -> None:
    """Keyframe `car` (and its wheels) at `frame` from `pose`."""
    car.location = pose.position
    car.rotation_mode = "XYZ"
    car.rotation_euler = (pose.pitch, pose.roll, pose.yaw)
    car.keyframe_insert(data_path="location", frame=frame)
    car.keyframe_insert(data_path="rotation_euler", frame=frame)
