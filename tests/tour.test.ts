import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARKS, VOICES } from '../src/content';
import { bearing, due, inside, metres, next, turn } from '../src/tour';
const st = (id: string, lon: number, r = 300) => ({ id, title: id, at: [lon, 25] as [number, number], r, text: '' });
const none = new Set<string>();
describe('tour engine', () => {
  it('measures distance and direction', () => {
    expect(metres([-80, 25], [-80, 26])).toBeGreaterThan(111000); expect(metres([-80, 25], [-80, 26])).toBeLessThan(111400);
    expect(bearing([-80, 25], [-79, 25])).toBeCloseTo(90, 0); expect(turn(350, 10)).toBe(20);
  });
  it('starts early for a stop ahead, not for one behind', () => {
    const s = [st('a', -80)], at: [number, number] = [-80.007, 25]; // about 700 m west
    expect(due(s, { at, heading: 90, speed: 25 }, none)?.id).toBe('a');
    expect(due(s, { at, heading: 270, speed: 25 }, none)).toBeNull();
    expect(due(s, { at, heading: null, speed: null }, none)).toBeNull();
  });
  it('never repeats a story and picks the closest', () => {
    const s = [st('a', -80), st('b', -80.001)], fix = { at: [-80, 25] as [number, number], heading: null, speed: 0 };
    expect(due(s, fix, none)?.id).toBe('a'); expect(due(s, fix, new Set(['a']))?.id).toBe('b'); expect(due(s, fix, new Set(['a', 'b']))).toBeNull();
  });
  it('knows when someone is nowhere near the area', () => {
    const keys = [24.5, -81.86, 25.3, -80.24];
    expect(inside([-81.06, 24.72], keys)).toBe(true); expect(inside([-80.3, 25.45], keys)).toBe(true); expect(inside([-87.6, 41.9], keys)).toBe(false);
  });
  it('prefers the next stop ahead', () => {
    expect(next([st('back', -80.01), st('front', -79.98)], { at: [-80, 25], heading: 90, speed: 20 }, none)?.s.id).toBe('front');
  });
});
describe.each(PARKS)('$name content', p => {
  const d = JSON.parse(readFileSync(`public/parks/${p.id}.json`, 'utf8'));
  it('has unique, readable stories inside its map', () => {
    expect(new Set(p.stories.map(s => s.id)).size).toBe(p.stories.length);
    for (const s of p.stories) {
      expect(s.at[1]).toBeGreaterThan(d.bbox[0]); expect(s.at[0]).toBeGreaterThan(d.bbox[1]); expect(s.at[1]).toBeLessThan(d.bbox[2]); expect(s.at[0]).toBeLessThan(d.bbox[3]);
      expect(s.text.split(' ').length).toBeGreaterThan(35); expect(s.text.split(' ').length).toBeLessThan(110);
    }
  });
  it('has an up-to-date recording by every narrator', () => {
    const index = JSON.parse(readFileSync('public/voices/index.json', 'utf8'));
    const stale = VOICES.flatMap(v => p.stories.filter(s => index[`${v.id}/${s.id}`] !== createHash('sha256').update(s.text).digest('hex').slice(0, 12) || !existsSync(`public/voices/${v.id}/${s.id}.m4a`)).map(s => `${v.id}/${s.id}`));
    expect(stale).toEqual([]);
  });
  it('can be triggered from a mapped road', () => {
    const pts = d.map.features.filter((f: any) => /road|minor/.test(f.properties.k)).flatMap((f: any) => f.geometry.coordinates.flatMap((c: any, i: number, a: any[]) => {
      const n = a[i + 1]; if (!n) return [c]; const k = Math.ceil(metres(c, n) / 150); return Array.from({ length: k }, (_, j) => [c[0] + (n[0] - c[0]) * j / k, c[1] + (n[1] - c[1]) * j / k]);
    }));
    const unreachable = p.stories.filter(s => !pts.some((c: any) => metres(c, s.at) <= s.r)).map(s => s.title);
    expect(unreachable).toEqual([]);
  });
});
