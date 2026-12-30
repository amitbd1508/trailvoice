import '@fontsource-variable/overpass/wght.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { App as NativeApp } from '@capacitor/app';
import { PARKS, VOICES, type Park, type Story } from './content';
import { bearing, due, inside, metres, miles, next, turn, type Fix, type LngLat } from './tour';
import { CHECKED, HELP, SPOTS, byPrice, cost, directions, matches, spotText, tel, type Phone, type Spot } from './plan';
import { awake, hush, keep, native, say, unlock, watch } from './native';

type Place = { id: string; k: string; name: string; at: LngLat };
type Trail = { name: string; km: number; at: LngLat };
type Data = { bbox: number[]; sea: boolean; places: Place[]; trails: Trail[]; map: GeoJSON.FeatureCollection };
maplibregl.setWorkerUrl(workerUrl);
const KINDS: Record<string, string> = { restroom: 'Restroom', gas: 'Gas', food: 'Food', water: 'Water', visitor: 'Visitor center', camp: 'Campground', view: 'Viewpoint', trailhead: 'Trailhead', sight: 'Sight' };
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get<T>(k: string, d: T): T { try { return JSON.parse(localStorage.getItem('tv.' + k) ?? '') as T; } catch { return d; } }, set(k: string, v: unknown) { try { localStorage.setItem('tv.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };

let installed = native || matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
let park: Park = PARKS.find(p => p.id === store.get('park', '')) ?? PARKS[0];
let data: Data | null = null, map: maplibregl.Map | null = null, me: maplibregl.Marker | null = null;
let fix: Fix | null = null, stop: (() => void) | null = null, demo = 0, follow = true, talking: Story | null = null, filter = 'stories', shown = '';
let heard = new Set<string>(store.get<string[]>('heard', []));
let rate = store.get('rate', 1), voice = store.get('voice', VOICES[0].id);

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const points = (l: { at: LngLat; name: string; id: string }[]) => ({ type: 'FeatureCollection' as const, features: l.map(p => ({ type: 'Feature' as const, properties: { id: p.id, name: p.name }, geometry: { type: 'Point' as const, coordinates: p.at } })) });
function style(d: Data): maplibregl.StyleSpecification {
  const c = { sea: css('--sea'), land: css('--land'), out: css('--out'), road: css('--road'), edge: css('--edge'), trail: css('--trail'), ink: css('--ink'), accent: css('--accent') };
  const is = (k: string): any => ['==', ['get', 'k'], k], w = (a: number, b: number): any => ['interpolate', ['exponential', 1.5], ['zoom'], 8, a, 16, b];
  const label = (size: number, color: string): any => ({ paint: { 'text-color': color, 'text-halo-color': c.land, 'text-halo-width': 1.6 }, layout: { 'text-field': ['get', 'name'], 'text-size': size, 'text-font': ['Overpass Variable'] } });
  return { version: 8, sources: { base: { type: 'geojson', data: d.map, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' }, stories: { type: 'geojson', data: points([]) }, places: { type: 'geojson', data: points([]) } }, layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': d.sea ? c.sea : c.out } },
    { id: 'land', type: 'fill', source: 'base', filter: ['in', ['get', 'k'], ['literal', ['land', 'park']]], paint: { 'fill-color': c.land } },
    { id: 'lake', type: 'fill', source: 'base', filter: is('lake'), paint: { 'fill-color': c.sea } },
    { id: 'river', type: 'line', source: 'base', filter: is('river'), paint: { 'line-color': c.sea, 'line-width': w(0.8, 5) } },
    { id: 'trail', type: 'line', source: 'base', filter: is('trail'), minzoom: 9, paint: { 'line-color': c.trail, 'line-width': w(0.6, 3), 'line-dasharray': [2, 1.5] } },
    { id: 'minor', type: 'line', source: 'base', filter: is('minor'), minzoom: 10, paint: { 'line-color': c.edge, 'line-width': w(0.4, 5) } },
    { id: 'edge', type: 'line', source: 'base', filter: is('road'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': c.edge, 'line-width': w(3, 14) } },
    { id: 'road', type: 'line', source: 'base', filter: is('road'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': c.road, 'line-width': w(1.6, 10) } },
    { id: 'roadname', type: 'symbol', source: 'base', filter: is('road'), minzoom: 12, paint: label(12, c.ink).paint, layout: { ...label(12, c.ink).layout, 'symbol-placement': 'line' } },
    { id: 'lakename', type: 'symbol', source: 'base', filter: is('lake'), minzoom: 11, ...label(12, c.ink) },
    { id: 'trailname', type: 'symbol', source: 'base', filter: is('trail'), minzoom: 13, paint: label(12, c.ink).paint, layout: { ...label(12, c.ink).layout, 'symbol-placement': 'line' } },
    { id: 'places', type: 'circle', source: 'places', paint: { 'circle-color': c.ink, 'circle-radius': 6, 'circle-stroke-color': c.land, 'circle-stroke-width': 2 } },
    { id: 'placename', type: 'symbol', source: 'places', minzoom: 11, paint: label(13, c.ink).paint, layout: { ...label(13, c.ink).layout, 'text-anchor': 'top', 'text-offset': [0, 0.7], 'text-optional': true } as any },
    { id: 'stories', type: 'circle', source: 'stories', paint: { 'circle-color': c.accent, 'circle-radius': 9, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 } },
    { id: 'storyname', type: 'symbol', source: 'stories', minzoom: 8, paint: label(14, c.ink).paint, layout: { ...label(14, c.ink).layout, 'text-anchor': 'top', 'text-offset': [0, 0.9] } as any },
  ] };
}

async function open(p: Park) {
  end(); park = p; store.set('park', p.id); data = null; fix = null;
  $('area').textContent = p.name; $('sub').textContent = p.state; document.title = `${p.name} audio tour · Trailvoice`;
  type = ''; const any = SPOTS.some(s => s.area === p.id && s.act); document.querySelector<HTMLElement>('#tabs [data-k=acts]')!.hidden = !any; $('plan').textContent = any ? 'Things to do' : 'Parks and camping'; if (!any && filter === 'acts') { filter = 'stories'; document.querySelectorAll<HTMLElement>('#tabs button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === filter))); }
  document.documentElement.style.setProperty('--accent', p.hue); card(); shown = drawn = ''; $('list').innerHTML = '<p class="note">Loading the map…</p>';
  try {
    const r = await fetch(`parks/${p.id}.json`); if (!r.ok) throw new Error(String(r.status));
    const d = await r.json() as Data; if (park !== p) return; data = d; draw();
    void save();
  } catch { if (park === p) { shown = drawn = ''; $('list').innerHTML = '<p class="note">This area hasn’t been saved to your phone yet. Connect to the internet once, then try again.</p>'; } }
  list();
}
// On phones the sign covers the lower map, so centre on the part still visible.
const lift = (): [number, number] => innerWidth > 820 ? [0, 0] : [0, -$('sign').offsetHeight / 2 - 10];
const pad = () => innerWidth > 820 ? { top: 60, left: 60, right: 80, bottom: 240 } : { top: 30, left: 40, right: 60, bottom: 220 };
let slow = 0;
function draw(again = true) {
  clearTimeout(slow); if (!data) return; const [s, w, n, e] = data.bbox, ll = new maplibregl.LngLatBounds(); park.stories.forEach(x => ll.extend(x.at)); me = null; map?.remove();
  try { map = new maplibregl.Map({ container: 'map', style: style(data), bounds: ll, fitBoundsOptions: { padding: pad() }, maxBounds: [[w - 4, s - 4], [e + 4, n + 4]], maxZoom: 17, attributionControl: { compact: false }, dragRotate: false }); }
  catch { map = null; $('map').innerHTML = '<p class="note">The map can’t be drawn on this device. Stories still work.</p>'; return; }
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  let touched = false; for (const ev of ['mousedown', 'touchstart', 'wheel'] as const) map.on(ev, () => { touched = true; });
  map.on('resize', () => { if (!touched && !stop && !talking) map?.fitBounds(ll, { padding: pad(), duration: 0 }); });
  // On a weak signal the map can fail to start and stay blank. Try once more, then say so.
  const mine = map; slow = window.setTimeout(function check() { if (map !== mine || mine.loaded()) return; if (document.hidden) { slow = window.setTimeout(check, 5000); return; } if (again) draw(false); else if (!stop && !talking) $('msg').textContent = 'The map is slow to load. Close and reopen the app, or check your signal.'; }, 10000);
  map.on('load', () => { clearTimeout(slow); if (/map is slow/.test($('msg').textContent!)) $('msg').textContent = ''; marks(); if (fix) move(fix); });
  map.on('dragstart', () => { follow = false; $('center').hidden = !fix; });
  map.on('click', ev => { const pin = map!.queryRenderedFeatures([[ev.point.x - 12, ev.point.y - 12], [ev.point.x + 12, ev.point.y + 12]], { layers: ['places'] })[0], card = pin && document.getElementById('s-' + pin.properties.id); if (card) return card.scrollIntoView({ behavior: 'smooth', block: 'center' }); const h = map!.queryRenderedFeatures([[ev.point.x - 14, ev.point.y - 14], [ev.point.x + 14, ev.point.y + 14]], { layers: ['stories'] })[0]; const s = park.stories.find(x => x.id === h?.properties.id); if (s) void tell(s, true); });
}
function marks() {
  const src = (id: string) => map?.getSource(id) as maplibregl.GeoJSONSource | undefined;
  src('stories')?.setData(points(park.stories.map(s => ({ at: s.at, id: s.id, name: s.title }))));
  src('places')?.setData(points(filter === 'acts' || filter === 'parks' || filter === 'gems' ? spots(filter) : filter in KINDS ? data!.places.filter(p => p.k === filter).map(p => ({ ...p, name: p.name || KINDS[p.k] })) : []));
}

let away = false;
const whole = () => { const ll = new maplibregl.LngLatBounds(); park.stories.forEach(x => ll.extend(x.at)); map?.fitBounds(ll, { padding: pad(), duration: 600 }); };
function move(f: Fix) {
  // Someone trying the tour at home would otherwise be shown an empty map: keep the area in view until they are near it.
  const was = away; away = !demo && !!data && !inside(f.at, data.bbox); if (away && !was) whole();
  if (fix && f.heading === null && metres(fix.at, f.at) > 12) f = { ...f, heading: bearing(fix.at, f.at) };
  else if (fix && f.heading === null) f = { ...f, heading: fix.heading };
  fix = f;
  if (map) {
    if (!me) { const el = document.createElement('div'); el.className = 'me'; el.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M20 7 30 30 20 25 10 30Z"/></svg>'; me = new maplibregl.Marker({ element: el, rotationAlignment: 'map' }).setLngLat(f.at).addTo(map); }
    me.setLngLat(f.at).setRotation(f.heading ?? 0);
    if (follow && !away) map.easeTo({ center: f.at, offset: lift(), zoom: Math.max(map.getZoom(), 12), duration: demo ? 180 : 700, easing: t => t });
  }
  if (stop && !talking) { const s = due(park.stories, f, heard); if (s) void tell(s, false); }
  card(); const now = Date.now(); if (now - listed > 4000) list();
}
let listed = 0;
async function tell(s: Story, manual: boolean) {
  hush(); talking = s; card();
  heard.add(s.id);
  if (manual) { map?.easeTo({ center: s.at, offset: lift(), zoom: Math.max(map.getZoom(), 12) }); }
  const how = await say(s.text, rate, voice, s.id); if (talking !== s || how === 'stopped') return;
  // No voice: leave the words up long enough to read, and don't count the story as heard.
  if (how === 'silent') { $('msg').textContent = 'Your phone’s voice didn’t start. Check the volume, or read the story here.'; await new Promise(r => setTimeout(r, 30000)); if (talking !== s) return; }
  else if (!demo) store.set('heard', [...heard]);
  talking = null; card(); list();
}
function quiet() { hush(); talking = null; card(); }

function near(k: string) { return fix && data ? data.places.filter(p => p.k === k).map(p => ({ p, d: metres(fix!.at, p.at) })).sort((a, b) => a.d - b.d)[0] : undefined; }
function side(at: LngLat) { if (!fix || fix.heading === null) return ''; const t = turn(bearing(fix.at, at), fix.heading); return t < 60 ? 'ahead' : t > 120 ? 'behind' : 'to the side'; }
function card() {
  const n = fix ? next(park.stories, fix, heard) : null;
  $('go').textContent = stop ? 'End tour' : 'Start tour'; $('go').classList.toggle('on', !!stop); $('plan').hidden = !!stop || !!talking; $('demo').hidden = (!!stop && !(away && !demo)) || !!talking; $('install').hidden = installed || !!stop || !!talking; $('hush').hidden = !talking;
  const far = !!fix && !!stop && away;
  $('sign').className = talking ? 'talk' : '';
  $('kicker').textContent = talking ? 'Now playing' : !stop ? `${park.stories.length} stories along the road` : far ? 'You’re not there yet' : n ? 'Next stop' : fix ? 'All stories heard' : 'Finding you';
  $('title').textContent = talking ? talking.title : far ? `Your live position will show when you reach ${park.name}` : !stop ? 'Stories start as you reach each place' : n ? n.s.title : fix ? 'Enjoy the rest of the drive' : 'Waiting for a GPS signal';
  $('dist').textContent = !talking && stop && n ? miles(n.d) : ''; $('words').textContent = talking ? talking.text : '';
  $('near').innerHTML = fix && !far ? ['restroom', 'gas', 'food'].map(k => { const x = near(k); return x ? `<li><b>${KINDS[k]}</b> ${miles(x.d)} <span>${side(x.p.at)}</span></li>` : ''; }).join('') : '';
}
const TYPES: Record<string, string> = { '': 'All', water: 'On the water', animals: 'Animals', museum: 'Sights and museums', nature: 'Nature' }; let type = '';
const spots = (k: string) => { const l = SPOTS.filter(s => s.area === park.id && (k === 'parks' ? s.park : k === 'gems' ? s.gem : s.act && (!type || s.act === type))); return k === 'acts' ? byPrice(l) : l; };
function acts() {
  const l = spots('acts'), low = l[0]?.price;
  return `<div id="types">${Object.entries(TYPES).map(([k, v]) => `<button data-type="${k}" aria-pressed="${k === type}">${v}</button>`).join('')}</div><p class="note">Cheapest first. Prices are for one adult, before tax.</p>` + l.map(s => spotCard(s, !!low && s.price === low)).join('');
}
const ext = (url: string, label: string, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
const call = (p: Phone, site = '', to = '') => `<li><a class="call" href="${tel(p.num)}"><b>${esc(p.label)}</b><u>${p.num}</u>${p.note ? `<span>${esc(p.note)}</span>` : ''}${p.late ? '<i>24 hours</i>' : ''}</a>${to ? ext(directions(to), 'Directions', 'mini') : site ? ext(site, 'Website', 'mini') : ''}</li>`;
function spotCard(s: Spot, best = false) {
  const main = s.phones?.[0], fact = (t: string, v?: string) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : '';
  const books = s.book ?? [], first = s.about.match(/^.+?[.](?= |$)/)?.[0] ?? s.about, price = cost(s) || (s.act ? 'Ask' : '');
  return `<article class="spot" id="s-${s.id}"><h3><span>${esc(s.name)}</span><em>${price ? `<b>${price}</b>` : ''}<i data-at="${s.at.join()}"></i></em></h3>${best ? '<p class="best">Cheapest here</p>' : ''}${s.alert ? `<p class="alert">${esc(s.alert)}</p>` : ''}<p>${esc(first)}</p>
    <div class="do">${books.map(b => `<a class="main" href="${esc(b.url)}" target="_blank" rel="noopener" aria-label="${esc(b.label)}, ${esc(s.name)}">${books.length > 1 || /ticket|prices/i.test(b.label) ? esc(b.label) : 'Book'}</a>`).join('')}${main ? `<a href="${tel(main.num)}" aria-label="Call ${esc(s.name)}, ${esc(main.label)}">Call</a>` : ''}${ext(directions(s.to), 'Directions')}</div>
    <details><summary>${s.act && !s.gem ? 'All prices, hours and contacts' : 'Hours, fees, map and contacts'}</summary>${first === s.about ? '' : `<p>${esc(s.about.slice(first.length).trim())}</p>`}<dl>${fact(s.act ? 'Prices' : 'Entry', s.fee)}${fact('Hours', s.hours)}${fact('Camping', s.camp)}${fact('Good to know', s.tip)}</dl>
    <ul class="calls">${(s.phones ?? []).map(p => call(p)).join('')}</ul>${s.park ? after() : ''}<p class="links">${s.map ? ext(s.map, 'Park map', 'mini') : ''}<button data-pin="${s.at.join()}">Show on our map</button>${ext(s.site, 'Official page', 'mini')}</p></details></article>`;
}
const after = () => { const l = HELP[park.id].phones.filter(p => p.late).slice(0, 2); return `<h4>After hours</h4><ul class="calls">${call({ label: 'Emergency', num: '911', late: true })}${l.map(p => call(p)).join('')}</ul>`; };
function helpCard(q = '') {
  const own = [...new Map(SPOTS.filter(s => s.area === park.id && s.park && park.id !== 'florida-keys').flatMap(s => (s.phones ?? []).map(p => [p.num, { ...p, site: s.site, to: '' }] as const))).values()];
  const l = [...HELP[park.id].phones, ...own].filter(p => matches(p.label + ' ' + (p.note ?? '') + ' phone call contact emergency help after hours', q)); if (!l.length) return '';
  const rows = (late: boolean) => l.filter(p => !!p.late === late).map(p => call(p, p.site, p.to)).join('');
  const parks = q || park.id !== 'florida-keys' ? '' : `<h3>Rangers, by park</h3><ul class="calls">${spots('parks').map(s => call({ label: s.name, num: s.phones![0].num })).join('')}</ul>`;
  return `<article class="spot"><h3>Emergency and after hours</h3><p>${esc(HELP[park.id].note)}</p><ul class="calls sos">${call({ label: 'Emergency', num: '911', note: 'police, fire, medical', late: true })}</ul><ul class="calls">${rows(true)}</ul>${rows(false) ? `<h3>Other numbers</h3><ul class="calls">${rows(false)}</ul>` : ''}${parks}</article>`;
}
const checked = () => `<p class="note">Checked against each operator’s or park’s own page on ${new Date(CHECKED + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Prices, hours and closures change, so confirm before you go. Booking pages and park maps need a signal. Open and save the maps before you leave.</p>`;
function list() {
  if (!data) return; listed = Date.now(); const q = $<HTMLInputElement>('q').value.trim().toLowerCase();
  const from = (at: LngLat) => fix ? metres(fix.at, at) : 0, hit = (n: string) => matches(n, q);
  const cards = q ? byPrice(SPOTS.filter(s => s.area === park.id && hit(spotText(s)))).map(s => spotCard(s)).join('') + (/call|phone|contact|emerg|help|hospital|police|sheriff|after|ferry|wildlife|turtle/.test(q) ? helpCard(q) : '') : filter === 'help' ? helpCard() + checked() : filter === 'acts' ? acts() + checked() : filter === 'parks' || filter === 'gems' ? spots(filter).map(s => spotCard(s)).join('') + checked() : '';
  if (cards && !q) {
    // Leave cards in place while driving, so an open one stays open and a tap is never lost. Only distances change.
    const key = park.id + filter + type; if (shown !== key) { $('list').innerHTML = cards; shown = key; }
    return far();
  }
  shown = '';
  let rows: { id: string; name: string; note: string; d: number; play?: boolean; done?: boolean }[];
  if (filter === 'stories') rows = park.stories.filter(s => hit(s.title + ' ' + s.text)).map(s => ({ id: s.id, name: s.title, note: s.text.split('. ')[0] + '.', d: from(s.at), play: true, done: heard.has(s.id) }));
  else if (filter === 'trails') rows = data.trails.map((t, i) => ({ id: 't' + i, name: t.name, note: `${(t.km / 1.609).toFixed(1)} mi mapped`, d: from(t.at) })).filter(r => hit(r.name));
  else rows = data.places.filter(p => p.k === filter).map(p => ({ id: p.id, name: p.name || KINDS[p.k], note: p.name ? KINDS[p.k] : '', d: from(p.at) })).filter(r => hit(r.name));
  if (fix && filter !== 'stories') rows.sort((a, b) => a.d - b.d);
  if (q) rows = [...park.stories.filter(s => hit(s.title + ' ' + s.text)).map(s => ({ id: s.id, name: s.title, note: 'Story', d: from(s.at), play: true, done: heard.has(s.id) })),
    ...data.trails.map((t, i) => ({ id: 't' + i, name: t.name, note: `Trail, ${(t.km / 1.609).toFixed(1)} mi mapped`, d: from(t.at) })).filter(r => hit(r.name + ' trail hike')),
    ...data.places.map(p => ({ id: p.id, name: p.name || KINDS[p.k], note: p.name ? KINDS[p.k] : '', d: from(p.at) })).filter(r => hit(r.name + ' ' + r.note))];
  const more = rows.length > 80 ? `<p class="note">Showing ${fix ? 'the nearest ' : ''}80 of ${rows.length}. Search to narrow it down.</p>` : '';
  const html = cards + (rows.slice(0, 80).map(r => `<button class="row" data-id="${esc(r.id)}"><span><b>${esc(r.name)}</b><small>${esc(r.note)}</small></span><em>${r.done ? 'Heard' : ''} ${fix ? miles(r.d) : r.play && !r.done ? 'Play' : ''}</em></button>`).join('') + more) || `<p class="note">${q ? 'Nothing matches that search. Try a simpler word, such as beach or camping.' : 'None mapped in this area.'}</p>`;
  if (html !== drawn || !$('list').querySelector('.row,.spot')) { const was = [...$('list').querySelectorAll('details[open]')].map(d => d.parentElement!.id); $('list').innerHTML = drawn = html; was.forEach(id => { const d = id && document.getElementById(id)?.querySelector('details'); if (d) d.open = true; }); }
  far();
}
let drawn = '';
/** Writes the distance to each card. */
function far() { document.querySelectorAll<HTMLElement>('#list [data-at]').forEach(e => { e.textContent = fix ? miles(metres(fix.at, e.dataset.at!.split(',').map(Number) as LngLat)) : ''; }); }
function show(at: LngLat) { follow = false; $('center').hidden = !fix; map?.easeTo({ center: at, offset: lift(), zoom: 14 }); scrollTo({ top: 0, behavior: 'smooth' }); }
function pick(k: string) { filter = k; $<HTMLInputElement>('q').value = ''; document.querySelectorAll<HTMLElement>('#tabs button').forEach(x => { x.setAttribute('aria-pressed', String(x.dataset.k === k)); if (x.dataset.k === k) $('tabs').scrollLeft += x.getBoundingClientRect().left - $('tabs').getBoundingClientRect().left - 16; }); $('list').scrollTop = 0; marks(); list(); }

async function begin() {
  follow = true; hush(); unlock();
  $('msg').textContent = native ? '' : 'Keep this screen on and open. Browsers stop location when the phone locks.';
  let cancelled = false; stop = () => { cancelled = true; }; card(); void awake(true);
  const off = await watch(f => { if (!cancelled) { if (/GPS|location right/.test($('msg').textContent!)) $('msg').textContent = ''; move(f); } }, m => { if (cancelled) return; $('msg').textContent = m; if (/blocked|off for|can’t share/.test(m)) end(m); });
  if (cancelled) off(); else stop = () => { cancelled = true; off(); };
}
function end(msg = '') { stop?.(); stop = null; clearInterval(demo); if (demo) heard = new Set(store.get<string[]>('heard', [])); demo = 0; hush(); talking = null; fix = null; me?.remove(); me = null; $('center').hidden = true; away = false; $('msg').textContent = msg; void awake(false); card(); list(); }
function preview() {
  if (!data) return; if (stop) end(); hush(); away = false; follow = true; heard = new Set(); const pts = park.stories.map(s => s.at); let i = 0, t = -0.35; stop = () => {};
  $('msg').textContent = 'Preview: jumping from stop to stop in a straight line, not along the road.';
  unlock();
  const head = bearing(pts[0], pts[1]); map?.jumpTo({ center: pts[0], zoom: 12 });
  demo = window.setInterval(() => {
    if (talking) return; t += 0.012; if (t >= 1) { t = 0; i++; } if (i >= pts.length - 1) return end('End of the preview.');
    const a = pts[i], b = pts[i + 1]; move({ at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], heading: t < 0 ? head : bearing(a, b), speed: 0 });
  }, 200) as unknown as number;
}

/** Keeps the chosen narrator for this area on the phone, and says how far it has got. */
async function save() {
  const p = park, v = voice, t = $('voicenote'); if (!v) { t.textContent = 'Uses the voice built into your phone.'; return; }
  try { await keep(v, p.stories.map(s => s.id), n => { if (park === p && voice === v) t.textContent = n < p.stories.length ? `Saving ${p.name} narration: ${n} of ${p.stories.length}` : `${p.name} narration is saved for use with no signal.`; }); }
  catch { if (park === p && voice === v) t.textContent = 'Narration isn’t fully saved yet. Open this page again with a good connection. Until then your phone’s own voice fills in.'; }
}
$('voices').innerHTML = [...VOICES.map(v => [v.id, v.name]), ['', 'Your phone’s own voice']].map(([id, n]) => `<label><input type="radio" name="voice" id="v-${id || 'phone'}" value="${id}"${id === voice ? ' checked' : ''}><span>${n}</span></label>`).join('');
$('voices').onchange = e => { voice = (e.target as HTMLInputElement).value; store.set('voice', voice); quiet(); void save(); };
$('sample').onclick = () => { const s = park.stories[0]; quiet(); $('sample').textContent = 'Playing…'; void say(s.text, rate, voice, s.id).then(() => { $('sample').textContent = 'Play a sample'; }); };
$<HTMLDialogElement>('info').addEventListener('close', () => { if (!talking) hush(); });
$('areas').innerHTML = PARKS.map(p => `<button data-id="${p.id}" style="--h:${p.hue}"><b>${p.name}</b><span>${p.state}</span><small>${p.blurb}</small><em>${p.stories.length} stories</em></button>`).join('');
$('areas').onclick = e => { const b = (e.target as HTMLElement).closest('button'); if (b) { $<HTMLDialogElement>('picker').close(); void open(PARKS.find(p => p.id === b.dataset.id)!); } };
$('tabs').innerHTML = [['stories', 'Stories'], ['acts', 'Things to do'], ['parks', 'Parks and camping'], ['gems', 'Hidden gems'], ['help', 'Phone numbers'], ['trails', 'Trails'], ...Object.entries(KINDS).filter(([k]) => k !== 'sight').map(([k, v]) => [k, v + (k === 'food' || k === 'gas' || k === 'water' ? '' : 's')])].map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === filter}">${v}</button>`).join('');
$('tabs').onclick = e => { const b = (e.target as HTMLElement).closest('button'); if (b) pick(b.dataset.k!); };
$('plan').onclick = () => { pick(SPOTS.some(s => s.area === park.id && s.act) ? 'acts' : 'parks'); $('browse').scrollIntoView({ behavior: 'smooth' }); };
$('list').onclick = e => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-type]')?.dataset.type; if (t !== undefined) { type = t; marks(); list(); $('list').querySelector<HTMLElement>('#types [aria-pressed=true]')?.focus(); return; } const pin = (e.target as HTMLElement).closest<HTMLElement>('[data-pin]')?.dataset.pin; if (pin) return show(pin.split(',').map(Number) as LngLat); const id = (e.target as HTMLElement).closest<HTMLElement>('.row')?.dataset.id; if (!id || !data) return; const s = park.stories.find(x => x.id === id); if (s) return void tell(s, true); const at = id[0] === 't' ? data.trails[+id.slice(1)]?.at : data.places.find(p => p.id === id)?.at; if (at) show(at); };
$('q').oninput = list; $('go').onclick = () => stop ? end() : void begin(); $('demo').onclick = preview; $('hush').onclick = quiet;
$('center').onclick = () => { follow = true; $('center').hidden = true; if (away) whole(); if (fix) move(fix); };
for (const [b, d] of [['change', 'picker'], ['about', 'info']]) $(b).onclick = () => $<HTMLDialogElement>(d).showModal();
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || (e.target as HTMLElement).closest('[data-close]')) d.close(); }));
$<HTMLSelectElement>('rate').value = String(rate); $('rate').onchange = e => { rate = +(e.target as HTMLSelectElement).value; store.set('rate', rate); };
$('reset').onclick = () => { heard.clear(); store.set('heard', []); list(); card(); $('reset').textContent = 'Stories reset'; };
// Chrome and Edge offer a real install prompt. Everywhere else, show the steps for this phone.
type Prompt = Event & { prompt(): Promise<unknown> }; let offer: Prompt | null = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e as Prompt; });
addEventListener('appinstalled', () => { installed = true; $('keepit').hidden = true; card(); });
$('keepit').hidden = installed;
$('install').onclick = $('install2').onclick = () => {
  if (offer) { const o = offer; offer = null; void o.prompt(); return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  $('inapp').hidden = !/FBAN|FBAV|FB_IAB|Instagram|Messenger/.test(ua);
  $('steps').innerHTML = (ios ? ['Tap <b>Share</b>, the square with an arrow. If you don’t see it, tap the <b>•••</b> menu first.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'] : /Android/.test(ua) ? ['Open your browser’s menu, the <b>⋮</b> in the corner.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b>.'] : ['In Chrome or Edge, click the install icon in the address bar.', 'In Safari on a Mac, choose <b>File</b>, then <b>Add to Dock</b>.']).map(x => `<li>${x}</li>`).join('');
  $<HTMLDialogElement>('info').close(); $<HTMLDialogElement>('get').showModal();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && stop && !demo) void awake(true); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
if (native) { void NativeApp.addListener('backButton', () => { const d = document.querySelector<HTMLDialogElement>('dialog[open]'); if (d) d.close(); else void NativeApp.minimizeApp(); }); $('saved').textContent = 'Everything is stored in the app and works with no signal.'; }
else if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // Switch to a new version as soon as it has downloaded, but never in the middle of a tour or story.
  const had = !!navigator.serviceWorker.controller; let fresh = false;
  const swap = () => { if (fresh && !stop && !talking && !document.querySelector('dialog[open]')) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { fresh = had; swap(); }); setInterval(swap, 5000);
  void navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { $('saved').textContent = 'Saved on this phone. It works with no signal.'; }).catch(() => { $('saved').textContent = 'Couldn’t save for offline use in this browser.'; });
}
void open(park);
