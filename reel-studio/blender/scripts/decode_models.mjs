// Decode the meshopt-compressed GLBs for Blender. Complete; auditor-owned (CONTRACT.md §1).
// Blender's glTF importer cannot read EXT_meshopt_compression, which baku-city.glb and w17-high.glb use.
// Uses the repo root's devDependencies, so run `npm install` at the repo root first:
//
//   node reel-studio/blender/scripts/decode_models.mjs
//
// Writes paths.CITY_GLB_BLENDER and paths.CAR_GLB_BLENDER (under assets/, not committed).
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../..');
const JOBS = [
  ['reel-studio/public/models/baku-city.glb', 'reel-studio/blender/assets/models/baku-city.decoded.glb'],
  ['public/models/w17-high.glb', 'reel-studio/blender/assets/models/w17-high.decoded.glb'],
];

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const [src, dst] of JOBS) {
  const doc = await io.read(path.join(ROOT, src));
  for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
  fs.mkdirSync(path.dirname(path.join(ROOT, dst)), { recursive: true });
  await io.write(path.join(ROOT, dst), doc);
  const back = await io.read(path.join(ROOT, dst));
  const used = back.getRoot().listExtensionsUsed().map((e) => e.extensionName);
  if (used.includes('EXT_meshopt_compression')) throw new Error(`${dst} still uses EXT_meshopt_compression`);
  console.log(`${dst}: ${back.getRoot().listMeshes().length} meshes, extensions [${used.join(', ')}]`);
}
