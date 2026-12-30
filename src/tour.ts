import type { Story } from './content';
export type LngLat = [number, number];
export type Fix = { at: LngLat; heading: number | null; speed: number | null };
const rad = Math.PI / 180;
export function metres(a: LngLat, b: LngLat) {
  const h = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function bearing(a: LngLat, b: LngLat) {
  const d = (b[0] - a[0]) * rad, y = Math.sin(d) * Math.cos(b[1] * rad);
  const x = Math.cos(a[1] * rad) * Math.sin(b[1] * rad) - Math.sin(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos(d);
  return (Math.atan2(y, x) / rad + 360) % 360;
}
export const turn = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
export const miles = (m: number) => m < 160 ? `${Math.round(m * 3.281 / 50) * 50} ft` : `${(m / 1609.344).toFixed(m < 16000 ? 1 : 0)} mi`;
/** True when the position is on this area's map, or within about 15 miles of it. `bbox` is south, west, north, east. */
export const inside = (at: LngLat, bbox: number[]) => { const m = 0.25; return at[1] > bbox[0] - m && at[0] > bbox[1] - m && at[1] < bbox[2] + m && at[0] < bbox[3] + m; };
/** A story starts about 25 s before you arrive if it lies ahead, or whenever you are inside its reach. */
export function due(stories: Story[], fix: Fix, played: Set<string>): Story | null {
  const lead = Math.min(1200, (fix.speed ?? 0) * 25), moving = (fix.speed ?? 0) > 3 && fix.heading !== null;
  const hits = stories.filter(s => !played.has(s.id)).map(s => ({ s, d: metres(fix.at, s.at) })).filter(({ s, d }) =>
    d <= s.r || (moving && d <= s.r + lead && turn(bearing(fix.at, s.at), fix.heading!) < 60));
  return hits.sort((a, b) => a.d - b.d)[0]?.s ?? null;
}
/** Nearest unplayed story, preferring those ahead when a heading is known. */
export function next(stories: Story[], fix: Fix, played: Set<string>) {
  return stories.filter(s => !played.has(s.id)).map(s => {
    const d = metres(fix.at, s.at), behind = fix.heading !== null && turn(bearing(fix.at, s.at), fix.heading) > 100;
    return { s, d, score: behind ? d * 4 : d };
  }).sort((a, b) => a.score - b.score)[0] ?? null;
}
