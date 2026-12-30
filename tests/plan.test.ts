import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { page } from '../scripts/guides';
import { PARKS } from '../src/content';
import { HELP, SPOTS, byPrice, cost, directions, matches, spotText, tel } from '../src/plan';
const OFFICIAL = /^https:\/\/(www\.floridastateparks\.org|reserve\.floridastateparks\.org|www\.recreation\.gov|www\.nps\.gov|pigeonkey\.net|dolphins\.org|turtlehospital\.org|theaterofthesea\.com|pennekamppark\.com|keywestbutterfly\.ecwid\.com|www\.(?:drytortugas|keywestaquarium|conchtourtrain)\.com|www\.(?:kwahs|melfisher|trumanlittlewhitehouse)\.org)\//;
describe('trip planning', () => {
  it('has unique ids, and every place is inside its map', () => {
    expect(new Set(SPOTS.map(s => s.id)).size).toBe(SPOTS.length);
    for (const s of SPOTS) { const [a, b, c, d] = JSON.parse(readFileSync(`public/parks/${s.area}.json`, 'utf8')).bbox; expect(s.at[1] > a && s.at[1] < c && s.at[0] > b && s.at[0] < d, s.id).toBe(true); expect(s.park || s.gem || s.act, s.id).toBeTruthy(); }
  });
  it('sends booking and maps only to official sites over https', () => {
    for (const s of SPOTS) { for (const b of s.book ?? []) expect(b.url).toMatch(OFFICIAL); if (s.map) expect(s.map).toMatch(OFFICIAL); expect(s.site).toMatch(/^https:/); }
  });
  it('never offers a booking button for a closed campground', () => { for (const s of SPOTS.filter(s => /all camping.*closed/i.test(s.alert ?? ''))) expect(s.book, s.id).toBeUndefined(); });
  it('has dialable phone numbers, and a phone for every park', () => {
    for (const p of [...SPOTS.flatMap(s => s.phones ?? []), ...Object.values(HELP).flatMap(h => h.phones)]) { expect(p.num).toMatch(/^[2-9]\d\d-[2-9]\d\d-\d{4}$/); expect(tel(p.num)).toMatch(/^tel:\+1\d{10}$/); }
    for (const s of SPOTS.filter(s => s.park)) expect(s.phones?.length, s.id).toBeGreaterThan(0);
    expect(tel('911')).toBe('tel:911');
  });
  it('lists activities cheapest first, with unknown prices last and never called free', () => {
    const l = byPrice(SPOTS.filter(s => s.act)), known = l.filter(s => s.price !== undefined);
    expect(l.length).toBeGreaterThan(20); expect(l[0].price).toBe(0); expect(l.slice(0, known.length)).toEqual(known);
    for (const s of l) { expect(s.fee, s.id).toBeTruthy(); if (s.price) expect(s.fee, s.id).toContain('$' + (Number.isInteger(s.price) ? s.price : s.price.toFixed(2))); if (s.price === undefined) expect(cost(s)).toBe(''); }
  });
  it('covers every area with a park, a hidden gem and help', () => { for (const p of PARKS) { const l = SPOTS.filter(s => s.area === p.id); expect(l.some(s => s.park && s.book)).toBe(true); expect(l.some(s => s.gem)).toBe(true); expect(HELP[p.id]).toBeDefined(); } });
  it('finds places by plain words, in any order', () => {
    const find = (q: string) => SPOTS.filter(s => s.area === 'florida-keys' && matches(spotText(s), q)).map(s => s.id);
    expect(find('camping beach')).toEqual(expect.arrayContaining(['bahia', 'curry'])); expect(find('SHIPWRECK snorkel')).toContain('sanpedro'); expect(find('zzz')).toEqual([]);
  });
  it('builds escaped directions and guide pages', () => {
    expect(directions('A & B')).toContain('destination=A%20%26%20B');
    for (const p of PARKS) { const h = page(p.id); expect(h).toContain('<h1>'); for (const s of SPOTS.filter(s => s.area === p.id)) expect(h).toContain(`id="${s.id}"`); }
  });
});
