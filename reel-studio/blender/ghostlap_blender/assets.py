"""Asset manifest and downloader. Every file the pipeline uses that is not in the repo is listed here.

Rules (CONTRACT.md §3): licence CC0 or CC-BY-4.0 only; https URLs; the sha256 and size are
pinned from a real download (a mismatch on a later download is an error, not an update);
`category` must cover every entry of REQUIRED_CATEGORIES.
"""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import NamedTuple
import urllib.request

from . import paths

ALLOWED_LICENCES = ("CC0-1.0", "CC-BY-4.0")

REQUIRED_CATEGORIES = (
    "hdri",
    "asphalt",
    "asphalt_worn",
    "concrete_barrier",
    "road_paint",
    "kerb_paint",
    "paving",
    "facade_stone",
    "facade_plaster",
    "glass",
    "grass",
    "tree",
)


class Asset(NamedTuple):
    category: str
    #: file name under paths.ASSETS_DIR (may include one sub-folder, e.g. "asphalt/asphalt_02_diff_4k.jpg")
    file: str
    url: str
    sha256: str
    size: int
    title: str
    author: str
    licence: str
    source_page: str


MANIFEST: list[Asset] = [
    Asset('hdri', 'hdri/kloofendal_48d_partly_cloudy_puresky_8k.exr', 'https://dl.polyhaven.org/file/ph-assets/HDRIs/exr/8k/kloofendal_48d_partly_cloudy_puresky_8k.exr', '102b29e13c4ffb3a369f932f49626250079c58333b861de0d910eccfb8441bc5', 290870780, 'Kloofendal 48d Partly Cloudy (Pure Sky) (exr)', 'Greg Zaal, Jarod Guest', 'CC0-1.0', 'https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky'),
    Asset('asphalt', 'asphalt/asphalt_02_diff_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_02/asphalt_02_diff_4k.jpg', 'd1601354507b6c4a46aa741b9134f9f23f738596a2bdcd20792e50ca554018e0', 11654128, 'Asphalt 02 (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_02'),
    Asset('asphalt', 'asphalt/asphalt_02_rough_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_02/asphalt_02_rough_4k.jpg', '62e0461c25fe1cb411abf8ef3afaf080e16bf96ef7fd2acd180e9867ce95aabd', 8506335, 'Asphalt 02 (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_02'),
    Asset('asphalt', 'asphalt/asphalt_02_nor_gl_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_02/asphalt_02_nor_gl_4k.jpg', '7b62b8f4eb9b365e403a06152e4fadaabf51b584b0a3bf9dbae28632edee5791', 17407651, 'Asphalt 02 (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_02'),
    Asset('asphalt_worn', 'asphalt_worn/asphalt_04_diff_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_04/asphalt_04_diff_4k.jpg', '8bdcf7db4ca716160802c32d548e0c342d11ea50eeea97791fde9cb957cc8616', 17095862, 'Asphalt 04 (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_04'),
    Asset('asphalt_worn', 'asphalt_worn/asphalt_04_rough_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_04/asphalt_04_rough_4k.jpg', '11d90ad425289e7d8a6ea52dbf2c335c4191f78648eef42e3d038fe8f31f429e', 10653459, 'Asphalt 04 (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_04'),
    Asset('asphalt_worn', 'asphalt_worn/asphalt_04_nor_gl_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/asphalt_04/asphalt_04_nor_gl_4k.jpg', '5ff28cbd81475580706f4fdba64a4656c0ddec697411f575ee1dfcb888714add', 18878597, 'Asphalt 04 (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/asphalt_04'),
    Asset('concrete_barrier', 'concrete_barrier/concrete_floor_02_diff_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/concrete_floor_02/concrete_floor_02_diff_4k.jpg', 'a583f2b42e921e9e85be823cc5fd59e32ab4a94a7866e196287e6651d12187d5', 12425225, 'Concrete Floor 02 (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/concrete_floor_02'),
    Asset('concrete_barrier', 'concrete_barrier/concrete_floor_02_rough_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/concrete_floor_02/concrete_floor_02_rough_4k.jpg', '23fa5c56214a85996cfebaa7892c9a4760567c95cef24dd21cc86d0c13aadd92', 4998341, 'Concrete Floor 02 (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/concrete_floor_02'),
    Asset('concrete_barrier', 'concrete_barrier/concrete_floor_02_nor_gl_4k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/concrete_floor_02/concrete_floor_02_nor_gl_4k.jpg', '44f00d992ff7104d95a170481145d6aeb50ee7f581066077e2871a743797486e', 3668559, 'Concrete Floor 02 (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/concrete_floor_02'),
    Asset('road_paint', 'road_paint/painted_concrete_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/painted_concrete/painted_concrete_diff_2k.jpg', '558ae59b4b9d159f24686e4ee0a768ea89cbc02f08ede82b91445d57850748b8', 4055196, 'Painted Concrete (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/painted_concrete'),
    Asset('road_paint', 'road_paint/painted_concrete_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/painted_concrete/painted_concrete_rough_2k.jpg', '136ef5e95e17a8103a2bf311c5f55008a1ca56e57bf5904160491f0a7cde0b65', 1926276, 'Painted Concrete (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/painted_concrete'),
    Asset('kerb_paint', 'kerb_paint/painted_brick_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/painted_brick/painted_brick_diff_2k.jpg', 'd76623127649e0878aecdfe8159bb3f6ec3b89d1b9160b6fd6036fc33737e842', 3268112, 'Painted Brick (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/painted_brick'),
    Asset('kerb_paint', 'kerb_paint/painted_brick_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/painted_brick/painted_brick_rough_2k.jpg', '0d720475709282bf70b16962f074b308f01beff83483eab6cbc3de896ce2ed30', 1379423, 'Painted Brick (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/painted_brick'),
    Asset('paving', 'paving/cobblestone_floor_04_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/cobblestone_floor_04/cobblestone_floor_04_diff_2k.jpg', '82be42e9e666d8da3da306cd47505e0940260389394ff68f74073261577252ac', 2261344, 'Cobblestone Floor 04 (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/cobblestone_floor_04'),
    Asset('paving', 'paving/cobblestone_floor_04_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/cobblestone_floor_04/cobblestone_floor_04_rough_2k.jpg', '0a115827914a1cd8773ee8aed84f69417171d501c376882f04b74ec3c898b052', 1697046, 'Cobblestone Floor 04 (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/cobblestone_floor_04'),
    Asset('paving', 'paving/cobblestone_floor_04_nor_gl_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/cobblestone_floor_04/cobblestone_floor_04_nor_gl_2k.jpg', '6b0846bd7f9bb6f9092da7144ac12960118d1c7721ccceaca7a17c8f1e68f0ff', 2937425, 'Cobblestone Floor 04 (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/cobblestone_floor_04'),
    Asset('facade_stone', 'facade_stone/sandstone_blocks_05_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/sandstone_blocks_05/sandstone_blocks_05_diff_2k.jpg', '46c0be03ddf94e2eee4cc4ce3aa5526dedfcb85f41e78ea95017640164596602', 2302231, 'Sandstone Blocks 05 (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/sandstone_blocks_05'),
    Asset('facade_stone', 'facade_stone/sandstone_blocks_05_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/sandstone_blocks_05/sandstone_blocks_05_rough_2k.jpg', 'b610b74693219169f970fba609376ab8a449c2e3b515d5ec3d2269fe080bcf33', 803972, 'Sandstone Blocks 05 (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/sandstone_blocks_05'),
    Asset('facade_stone', 'facade_stone/sandstone_blocks_05_nor_gl_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/sandstone_blocks_05/sandstone_blocks_05_nor_gl_2k.jpg', 'df63ca75c87476f8ba0c6a3fab3fb841d590da2e5877a753815f20e1f091da1e', 4187323, 'Sandstone Blocks 05 (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/sandstone_blocks_05'),
    Asset('facade_plaster', 'facade_plaster/plastered_wall_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_diff_2k.jpg', 'c9f3235d6b28b249dd3c7e6346483f1f6ae11e62b4a81d0397936ff756dfcb1f', 2434531, 'Plastered Wall (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/plastered_wall'),
    Asset('facade_plaster', 'facade_plaster/plastered_wall_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_rough_2k.jpg', 'be5c23b7d473bf1dea6d3a39b3e0537d5cf9eb990b4148566d20a35dc0902e54', 1475662, 'Plastered Wall (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/plastered_wall'),
    Asset('facade_plaster', 'facade_plaster/plastered_wall_nor_gl_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_nor_gl_2k.jpg', 'de20f536b1ec428c6de32267b317bbf538ecfa5c42398743f1b702a0f8434071', 4505457, 'Plastered Wall (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/plastered_wall'),
    Asset('glass', 'glass/metal_plate_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/metal_plate/metal_plate_diff_2k.jpg', '864c9a653acd1f5034c9bbe7f955b18cc9687a81bbdfa805e7a2319939676910', 2670774, 'Metal Plate (Reflective) (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/metal_plate'),
    Asset('glass', 'glass/metal_plate_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/metal_plate/metal_plate_rough_2k.jpg', '3cdc139df4ec5b304dd986278c1fb026c67c42e6623f0ee5caa7f373d51c7bef', 3045988, 'Metal Plate (Reflective) (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/metal_plate'),
    Asset('grass', 'grass/aerial_grass_rock_diff_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/aerial_grass_rock/aerial_grass_rock_diff_2k.jpg', '1a2ddfa4652adbe00447b940c40019d46f4b88245bc1b341cdf622c2110b7bc5', 2624635, 'Aerial Grass Rock (Diffuse)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/aerial_grass_rock'),
    Asset('grass', 'grass/aerial_grass_rock_rough_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/aerial_grass_rock/aerial_grass_rock_rough_2k.jpg', 'fc0fff40e3378f2f54d225db6e3e566a8563bb2c143eef0f09b543c9d4698776', 1495844, 'Aerial Grass Rock (Rough)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/aerial_grass_rock'),
    Asset('grass', 'grass/aerial_grass_rock_nor_gl_2k.jpg', 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/aerial_grass_rock/aerial_grass_rock_nor_gl_2k.jpg', 'c6aa14b042ce243f93a6ca807f46a085711c23ad316b104578e92df7770ee285', 3799025, 'Aerial Grass Rock (nor_gl)', 'Rob Tuytel', 'CC0-1.0', 'https://polyhaven.com/a/aerial_grass_rock'),
    Asset('tree', 'tree/jacaranda_tree_2k.gltf', 'https://dl.polyhaven.org/file/ph-assets/Models/gltf/2k/jacaranda_tree/jacaranda_tree_2k.gltf', '5c98732eae5a139f3883eca22766c7a523f37c2629cea1d74fd16e43cbf8a472', 9526, 'Jacaranda Tree (gltf)', 'Poly Haven', 'CC0-1.0', 'https://polyhaven.com/a/jacaranda_tree'),
]


def fetch(asset: Asset, assets_dir: Path = paths.ASSETS_DIR) -> Path:
    """Download `asset` if missing (to a .part file, then rename), verify size and sha256
    (ValueError on mismatch; the bad file is deleted) and return its path. Idempotent."""
    dest = assets_dir / asset.file
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not dest.exists():
        part = dest.with_suffix(dest.suffix + ".part")
        urllib.request.urlretrieve(asset.url, part)
        part.replace(dest)

    actual_size = dest.stat().st_size
    actual_sha = hashlib.sha256(dest.read_bytes()).hexdigest()
    if actual_size != asset.size or actual_sha != asset.sha256:
        dest.unlink(missing_ok=True)
        raise ValueError(f"Asset verification failed for {asset.file}: size={actual_size}/{asset.size}, sha={actual_sha}/{asset.sha256}")
    return dest


def write_credits(assets_dir: Path = paths.ASSETS_DIR) -> Path:
    """Write assets_dir/CREDITS.md: one line per asset with title, author, licence, source_page, file."""
    assets_dir.mkdir(parents=True, exist_ok=True)
    out = assets_dir / "CREDITS.md"
    lines = ["# Blender Assets Credits\n\n"]
    for a in MANIFEST:
        lines.append(f"- **{a.title}** by {a.author} ({a.licence}) — {a.source_page} (`{a.file}`)\n")
    out.write_text("".join(lines), encoding="utf-8")
    return out
