// Copies GhostLap's own W17 model (CC-BY 4.0, credited in public/models/CREDITS.md at the
// repo root) into the reel's public folder, so the repo keeps a single copy of it.
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const src = path.resolve(here, '../../public/models/w17-high.glb');
const dst = path.resolve(here, '../public/models/f1-car.glb');
fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.copyFileSync(src, dst);
console.log(`copied ${path.relative(process.cwd(), src)} -> ${path.relative(process.cwd(), dst)} (${(fs.statSync(dst).size / 1e6).toFixed(2)} MB)`);
