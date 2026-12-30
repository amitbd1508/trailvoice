// Builds public/parks/<id>.json from OpenStreetMap (ODbL). Run: npm run data
import { writeFile } from 'node:fs/promises';
const PARKS = {
  yellowstone: { bbox: [44.1, -111.16, 45.06, -109.85], boundary: 'Yellowstone National Park' },
  yosemite: { bbox: [37.49, -119.89, 38.19, -119.19], boundary: 'Yosemite National Park' },
  zion: { bbox: [37.13, -113.24, 37.51, -112.85], boundary: 'Zion National Park' },
  'florida-keys': { bbox: [24.5, -81.86, 25.3, -80.24], sea: true },
  'grand-canyon': { bbox: [35.94, -112.33, 36.3, -111.78], boundary: 'Grand Canyon National Park' },
};
const only = process.argv.slice(2);
const R = 6371000, rad = Math.PI / 180;
const dist = (a, b) => { const x = (b[0] - a[0]) * rad * Math.cos((a[1] + b[1]) / 2 * rad), y = (b[1] - a[1]) * rad; return Math.hypot(x, y) * R; };
const len = l => l.slice(1).reduce((s, p, i) => s + dist(l[i], p), 0);
function simplify(l, tol) {
  if (l.length < 3) return l;
  const [a, b] = [l[0], l.at(-1)], k = Math.cos(a[1] * rad);
  const dx = (b[0] - a[0]) * k, dy = b[1] - a[1], q = dx * dx + dy * dy;
  let m = 0, at = 0;
  for (let i = 1; i < l.length - 1; i++) {
    const px = (l[i][0] - a[0]) * k, py = l[i][1] - a[1];
    const t = q ? Math.max(0, Math.min(1, (px * dx + py * dy) / q)) : 0;
    const d = Math.hypot(px - t * dx, py - t * dy); if (d > m) { m = d; at = i; }
  }
  return m < tol ? [a, b] : [...simplify(l.slice(0, at + 1), tol).slice(0, -1), ...simplify(l.slice(at), tol)];
}
const round = l => l.map(p => [+p[0].toFixed(5), +p[1].toFixed(5)]);
const geom = g => g.map(p => [p.lon, p.lat]);
function rings(lines, openMin = Infinity) {
  const left = lines.map(l => [...l]), out = [], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (left.length) {
    let r = left.pop(), grew = true;
    while (!same(r[0], r.at(-1)) && grew) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const l = left[i];
        if (same(l[0], r.at(-1))) r = r.concat(l.slice(1));
        else if (same(l.at(-1), r.at(-1))) r = r.concat(l.reverse().slice(1));
        else if (same(l.at(-1), r[0])) r = l.concat(r.slice(1));
        else if (same(l[0], r[0])) r = l.reverse().concat(r.slice(1));
        else continue;
        left.splice(i, 1); grew = true; break;
      }
    }
    if (r.length > 3 && same(r[0], r.at(-1))) out.push(r);
    else if (len(r) > openMin) out.push([...r, r[0]]); // mainland coast runs off the map: close it beyond the edge
  }
  return out;
}
const HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
async function query(q) {
  for (let n = 0; n < 8; n++) {
    try {
      const r = await fetch(HOSTS[n % 2], { method: 'POST', signal: AbortSignal.timeout(150000), headers: { 'User-Agent': 'trailvoice-build/1.0', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent('[out:json][timeout:120];' + q) });
      if (r.ok) { const j = await r.json(); if (!j.remark) return j.elements; console.warn(j.remark); } else console.warn('retry', HOSTS[n % 2], r.status);
    } catch (e) { console.warn('retry', HOSTS[n % 2], e.cause?.cause?.message || e.message); }
    await new Promise(f => setTimeout(f, 8000 + 4000 * n));
  }
  throw new Error('Overpass failed');
}
const kind = t => t.amenity === 'toilets' ? 'restroom' : t.amenity === 'fuel' ? 'gas'
  : /^(restaurant|cafe|fast_food)$/.test(t.amenity) ? 'food' : t.amenity === 'drinking_water' ? 'water'
  : t.tourism === 'camp_site' ? 'camp' : t.tourism === 'information' ? 'visitor' : t.tourism === 'viewpoint' ? 'view' : t.highway === 'trailhead' ? 'trailhead' : 'sight';
for (const [id, p] of Object.entries(PARKS)) {
  if (only.length && !only.includes(id)) continue;
  const b = p.bbox.join(',');
  const lines = await query(`(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified)$"](${b});way["highway"~"^(path|footway|bridleway)$"]["name"](${b});way["waterway"="river"]["name"](${b}););out tags geom;`);
  const water = await query(`(way["natural"="water"]["name"](${b});relation["natural"="water"]["name"](${b}););out geom;`);
  const bound = p.boundary ? await query(`relation["name"="${p.boundary}"]["boundary"];out geom;`) : [];
  const coast = p.sea ? await query(`way["natural"="coastline"](${b});out geom;`) : [];
  const pts = await query(`(nwr["amenity"~"^(toilets|fuel|restaurant|cafe|fast_food|drinking_water)$"](${b});nwr["tourism"~"^(viewpoint|attraction)$"]["name"](${b});nwr["tourism"="camp_site"]["name"](${b});nwr["tourism"="information"]["information"~"^(visitor_centre|office)$"](${b});node["highway"="trailhead"]["name"](${b}););out tags center;`);
  const f = [], trails = new Map();
  const line = (k, l, o = {}) => f.push({ type: 'Feature', properties: { k, ...o }, geometry: { type: 'LineString', coordinates: round(simplify(l, 0.00006)) } });
  for (const e of lines) {
    const t = e.tags, l = geom(e.geometry);
    if (t.waterway) line('river', l, { name: t.name });
    else if (/path|footway|bridleway/.test(t.highway)) { line('trail', l, { name: t.name }); const r = trails.get(t.name) || { name: t.name, m: 0, at: l[0] }; r.m += len(l); trails.set(t.name, r); }
    else line(/unclassified/.test(t.highway) ? 'minor' : 'road', l, t.name ? { name: t.name } : {});
  }
  const poly = (k, e, tol) => {
    const outer = e.type === 'way' ? [geom(e.geometry)] : rings(e.members.filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry).map(m => geom(m.geometry)));
    for (const r of outer) { const c = round(simplify(r.slice(0, -1), tol)); if (c.length > 3) f.push({ type: 'Feature', properties: { k, name: e.tags.name }, geometry: { type: 'Polygon', coordinates: [[...c, c[0]]] } }); }
  };
  water.forEach(e => poly('lake', e, 0.0001)); bound.forEach(e => poly('park', e, 0.0003));
  for (const r of rings(coast.map(e => geom(e.geometry)), 20000)) { if (len(r) < 250) continue; const c = round(simplify(r.slice(0, -1), 0.00012)); if (c.length > 3) f.push({ type: 'Feature', properties: { k: 'land' }, geometry: { type: 'Polygon', coordinates: [[...c, c[0]]] } }); }
  const seen = new Set(), places = [];
  for (const e of pts) {
    const c = e.center || e, k = kind(e.tags), key = k + (e.tags.name || '') + c.lat.toFixed(3) + c.lon.toFixed(3);
    if (seen.has(key) || /^(no|private)$/.test(e.tags.access || '')) continue; seen.add(key);
    places.push({ id: e.type[0] + e.id, k, name: e.tags.name || '', at: [+c.lon.toFixed(5), +c.lat.toFixed(5)] });
  }
  const tr = [...trails.values()].filter(t => t.m > 400).map(t => ({ name: t.name, km: +(t.m / 1000).toFixed(1), at: round([t.at])[0] })).sort((a, b) => a.name.localeCompare(b.name));
  const out = JSON.stringify({ id, bbox: p.bbox, sea: !!p.sea, built: new Date().toISOString().slice(0, 10), places, trails: tr, map: { type: 'FeatureCollection', features: f } });
  await writeFile(new URL(`../public/parks/${id}.json`, import.meta.url), out);
  console.log(id, (out.length / 1e6).toFixed(2) + ' MB', { features: f.length, park: f.filter(x => x.properties.k === 'park').length, lakes: water.length, trails: tr.length, places: Object.entries(Object.groupBy(places, x => x.k)).map(([a, v]) => a + v.length).join(' ') });
}
