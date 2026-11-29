// Merge a built circuit model's ~100 textured primitives into a handful of draw calls.
//
// The source models' textures tile (UVs far outside 0..1), so a plain atlas would break them.
// Instead every texture is packed into one atlas image (with wrap-around padding) and each
// vertex carries the rectangle of its own texture (`_ATLASRECT`: u0, v0, du, dv). The app
// samples `rect.xy + fract(uv) * rect.zw` with explicit gradients (ModelEnvironment.tsx patches
// MeshStandardMaterial for materials whose extras say `ghostlapAtlas`), so tiling still works.
//
// Groups after merging: opaque textured, cut-out textured (alpha test), untextured (colour
// only), plus whatever the caller keeps apart (water, the backing sheet).
import sharp from 'sharp';

const PAD = 4;

function nextPow2(v) {
  let p = 1;
  while (p < v) p *= 2;
  return p;
}

/** shelf packing of [w, h] boxes into a W x H sheet; returns positions or null */
function pack(sizes, W, H) {
  const order = sizes.map((s, i) => i).sort((a, b) => sizes[b][1] - sizes[a][1] || sizes[b][0] - sizes[a][0]);
  const pos = new Array(sizes.length);
  let x = 0, y = 0, rowH = 0;
  for (const i of order) {
    const [w, h] = sizes[i];
    if (x + w > W) {
      x = 0;
      y += rowH;
      rowH = 0;
    }
    if (w > W || y + h > H) return null;
    pos[i] = [x, y];
    x += w;
    rowH = Math.max(rowH, h);
  }
  return pos;
}

/** uv transform of a TextureInfo's KHR_texture_transform (offset, rotation, scale), or null */
function uvTransform(info) {
  const t = info?.getExtension?.('KHR_texture_transform');
  if (!t) return null;
  const [ox, oy] = t.getOffset();
  const [sx, sy] = t.getScale();
  const r = t.getRotation();
  if (ox === 0 && oy === 0 && sx === 1 && sy === 1 && r === 0) return null;
  const c = Math.cos(r), s = Math.sin(r);
  return (u, v) => {
    const a = u * sx, b = v * sy;
    return [c * a + s * b + ox, -s * a + c * b + oy];
  };
}

/**
 * @param doc gltf-transform Document (one mesh `mesh` holding the circuit's primitives)
 * @param mesh the circuit mesh
 * @param keep (primitive) => true for primitives to leave as they are (water, backing sheet)
 * @param maxSize atlas edge limit (px)
 */
export async function atlasMerge(doc, mesh, keep, maxSize) {
  const buffer = doc.getRoot().listBuffers()[0];
  const groups = { opaque: [], cutout: [], plain: [] };
  for (const p of mesh.listPrimitives()) {
    if (keep(p)) continue;
    const mat = p.getMaterial();
    const tex = mat?.getBaseColorTexture();
    const uv = p.getAttribute('TEXCOORD_0');
    if (tex && uv) groups[mat.getAlphaMode() === 'OPAQUE' ? 'opaque' : 'cutout'].push(p);
    else groups.plain.push(p);
  }

  // decode every texture once
  const textures = [...new Set([...groups.opaque, ...groups.cutout].map((p) => p.getMaterial().getBaseColorTexture()))];
  const decoded = new Map();
  for (const t of textures) {
    const img = sharp(Buffer.from(t.getImage())).ensureAlpha();
    const meta = await img.metadata();
    decoded.set(t, { w: meta.width, h: meta.height, img: Buffer.from(t.getImage()) });
  }

  // pack (shrinking everything until it fits maxSize x maxSize)
  let k = 1, place = null, W = 0, H = 0, sizes = [];
  for (let attempt = 0; attempt < 12 && !place; attempt++) {
    sizes = textures.map((t) => {
      const d = decoded.get(t);
      return [Math.max(8, Math.round(d.w * k)) + 2 * PAD, Math.max(8, Math.round(d.h * k)) + 2 * PAD];
    });
    const area = sizes.reduce((s, [w, h]) => s + w * h, 0);
    W = Math.min(maxSize, nextPow2(Math.ceil(Math.sqrt(area * 1.15))));
    for (H = W / 2; H <= W && !place; H *= 2) place = pack(sizes, W, H);
    if (!place) k *= 0.85;
  }
  if (!place) throw new Error('atlas: textures do not fit');
  H /= 2;

  // composite: each texture with PAD px of wrap-around border (keeps filtering seamless when tiled)
  const layers = [];
  const rect = new Map();
  for (const [i, t] of textures.entries()) {
    const [bw, bh] = sizes[i];
    const iw = bw - 2 * PAD, ih = bh - 2 * PAD;
    const tile = await sharp(decoded.get(t).img).ensureAlpha().resize(iw, ih, { fit: 'fill' }).raw().toBuffer();
    const padded = Buffer.alloc(bw * bh * 4);
    for (let y = 0; y < bh; y++) {
      const sy = (((y - PAD) % ih) + ih) % ih;
      for (let x = 0; x < bw; x++) {
        const sx = (((x - PAD) % iw) + iw) % iw;
        tile.copy(padded, (y * bw + x) * 4, (sy * iw + sx) * 4, (sy * iw + sx) * 4 + 4);
      }
    }
    const [x, y] = place[i];
    layers.push({ input: padded, raw: { width: bw, height: bh, channels: 4 }, left: x, top: y });
    rect.set(t, [(x + PAD) / W, (y + PAD) / H, iw / W, ih / H]);
  }
  const atlasPng = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toBuffer();
  const atlasTex = doc.createTexture('circuit-atlas').setImage(new Uint8Array(atlasPng)).setMimeType('image/webp');

  const material = (name, alpha) => {
    const m = doc
      .createMaterial(name)
      .setBaseColorTexture(atlasTex)
      .setMetallicFactor(0)
      .setRoughnessFactor(0.9)
      .setDoubleSided(true)
      .setExtras({ ghostlapAtlas: true });
    if (alpha) m.setAlphaMode('MASK').setAlphaCutoff(0.5);
    return m;
  };

  /** concatenate primitives into one, with per-vertex colour (material factor) and atlas rect */
  const merge = (prims, mat, withAtlas) => {
    if (!prims.length) return null;
    let nv = 0, ni = 0;
    for (const p of prims) {
      nv += p.getAttribute('POSITION').getCount();
      ni += p.getIndices().getCount();
    }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3);
    const UV = withAtlas ? new Float32Array(nv * 2) : null;
    const R = withAtlas ? new Uint16Array(nv * 4) : null;
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    const v = [0, 0, 0, 0];
    for (const p of prims) {
      const m = p.getMaterial();
      const f = m?.getBaseColorFactor() ?? [1, 1, 1, 1];
      const pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL'), col = p.getAttribute('COLOR_0');
      const n = pos.getCount();
      const info = withAtlas ? m.getBaseColorTextureInfo() : null;
      const xf = withAtlas ? uvTransform(info) : null;
      const r = withAtlas ? rect.get(m.getBaseColorTexture()) : null;
      const uvA = withAtlas ? p.getAttribute('TEXCOORD_0') : null;
      for (let i = 0; i < n; i++) {
        pos.getElement(i, v);
        P.set([v[0], v[1], v[2]], (vo + i) * 3);
        if (nor) {
          nor.getElement(i, v);
          N.set([v[0], v[1], v[2]], (vo + i) * 3);
        } else N[(vo + i) * 3 + 1] = 1;
        let cr = f[0], cg = f[1], cb = f[2];
        if (col) {
          col.getElement(i, v);
          cr *= v[0];
          cg *= v[1];
          cb *= v[2];
        }
        C.set([cr, cg, cb], (vo + i) * 3);
        if (withAtlas) {
          uvA.getElement(i, v);
          const [u, w] = xf ? xf(v[0], v[1]) : [v[0], v[1]];
          UV[(vo + i) * 2] = u;
          UV[(vo + i) * 2 + 1] = w;
          for (let c = 0; c < 4; c++) R[(vo + i) * 4 + c] = Math.round(r[c] * 65535);
        }
      }
      const idx = p.getIndices();
      for (let i = 0; i < idx.getCount(); i++) I[io + i] = idx.getScalar(i) + vo;
      vo += n;
      io += idx.getCount();
    }
    const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer);
    const np = doc.createPrimitive().setMaterial(mat);
    np.setAttribute('POSITION', acc('VEC3', P));
    np.setAttribute('NORMAL', acc('VEC3', N));
    np.setAttribute('COLOR_0', acc('VEC3', C));
    if (withAtlas) {
      np.setAttribute('TEXCOORD_0', acc('VEC2', UV));
      np.setAttribute('_ATLASRECT', acc('VEC4', R).setNormalized(true));
    }
    np.setIndices(acc('SCALAR', I));
    return np;
  };

  const plainMat = doc.createMaterial('circuit-plain').setMetallicFactor(0).setRoughnessFactor(0.9).setDoubleSided(true);
  const made = [
    merge(groups.opaque, material('circuit-atlas', false), true),
    merge(groups.cutout, material('circuit-atlas-cutout', true), true),
    merge(groups.plain, plainMat, false),
  ].filter(Boolean);
  for (const p of [...groups.opaque, ...groups.cutout, ...groups.plain]) {
    mesh.removePrimitive(p);
    p.dispose();
  }
  for (const p of made) mesh.addPrimitive(p);
  return { atlas: [W, H], merged: groups.opaque.length + groups.cutout.length + groups.plain.length, primitives: mesh.listPrimitives().length };
}
