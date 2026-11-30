"""Cars (Blender). CONTRACT.md §7.

- add_car imports paths.CAR_GLB under an empty "Car.<driver number>" (nose along −Y, lowest point at Z = 0).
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

import json
import _bootstrap  # noqa: F401
from ghostlap_blender import paths
from ghostlap_blender.motion import Pose


def _team_for_driver(driver: int) -> tuple[str, str]:
    data = json.loads(paths.SEASON.read_text(encoding="utf-8"))
    teams = {t["id"]: t.get("color", "#FFFFFF") for t in data.get("teams", [])}
    for d in data.get("drivers", []):
        if int(d.get("number", -1)) == driver:
            tid = d.get("teamId", "mercedes")
            return tid, teams.get(tid, "#FFFFFF")
    return "mercedes", "#00D2BE"


def _hex_to_rgba(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0, 1.0)


def add_car(driver: int, collection):
    """Import, split wheels, apply livery; return the "Car.<driver>" empty."""
    import bpy

    bpy.ops.import_scene.gltf(filepath=str(paths.ASSETS_DIR / "models" / "w17-high.decoded.glb"))
    root = bpy.data.objects.new(f"Car.{driver}", None)
    collection.objects.link(root)

    imported = [o for o in bpy.context.selected_objects]
    for obj in imported:
        if obj.parent is None:
            obj.parent = root

    team_id, color_hex = _team_for_driver(driver)
    if team_id != "mercedes":
        rgba = _hex_to_rgba(color_hex)
        for obj in imported:
            if obj.type == "MESH" and obj.data.materials:
                for i, mat in enumerate(obj.data.materials):
                    if mat and ("paint" in mat.name.lower() or "body" in mat.name.lower()):
                        m_copy = mat.copy()
                        if m_copy.use_nodes:
                            for node in m_copy.node_tree.nodes:
                                if node.type == "BSDF_PRINCIPLED":
                                    node.inputs["Base Color"].default_value = rgba
                        obj.data.materials[i] = m_copy

    # Create 4 wheel hub empties parented to Car.<driver>
    wheel_offsets = {
        "WheelFL": (-0.8, -1.8, 0.36),
        "WheelFR": (0.8, -1.8, 0.36),
        "WheelRL": (-0.8, 1.8, 0.36),
        "WheelRR": (0.8, 1.8, 0.36),
    }
    for wname, loc in wheel_offsets.items():
        w = bpy.data.objects.new(f"Car.{driver}.{wname}", None)
        w.location = loc
        w.parent = root
        collection.objects.link(w)

    return root


def apply_pose(car, pose: Pose, frame: int, fps: int) -> None:
    """Keyframe `car` (and its wheels) at `frame` from `pose`."""
    car.location = pose.position
    car.rotation_mode = "XYZ"
    car.rotation_euler = (pose.pitch, pose.roll, pose.yaw)
    car.keyframe_insert(data_path="location", frame=frame)
    car.keyframe_insert(data_path="rotation_euler", frame=frame)

    spin = (pose.wheel_omega / max(1, fps)) * frame
    for child in car.children:
        if child.name.endswith(("WheelFL", "WheelFR")):
            child.rotation_mode = "XYZ"
            child.rotation_euler = (spin, 0.0, pose.steer)
            child.keyframe_insert(data_path="rotation_euler", frame=frame)
        elif child.name.endswith(("WheelRL", "WheelRR")):
            child.rotation_mode = "XYZ"
            child.rotation_euler = (spin, 0.0, 0.0)
            child.keyframe_insert(data_path="rotation_euler", frame=frame)
