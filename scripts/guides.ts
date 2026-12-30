import type { Plugin } from 'vite';
import { PARKS } from '../src/content';
import { CHECKED, HELP, SPOTS, byPrice, cost, directions, tel } from '../src/plan';
const SITE = 'https://trailvoice-tours.web.app/';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const COPY: Record<string, { title: string; about: string }> = {
  'florida-keys': { title: 'Florida Keys road trip guide: things to do with prices, state park camping and hidden gems', about: 'State parks from Key Largo to Key West, with campsite booking links, hours, fees, park maps, phone numbers and quieter places to stop along US-1.' },
  yellowstone: { title: 'Yellowstone camping guide: campground booking, phone numbers and quieter stops', about: 'How to book Yellowstone campgrounds, the official park map, road and geyser phone lines, and two quieter walks.' },
  yosemite: { title: 'Yosemite camping guide: campground booking, phone numbers and quieter walks', about: 'How to book Yosemite campgrounds, park maps and phone numbers, and quieter walks in Wawona and Hetch Hetchy.' },
  zion: { title: 'Zion camping guide: Watchman, South and Lava Point booking, plus Kolob Canyons', about: 'How to book the three Zion campgrounds, the official park map, phone numbers, and the quieter Kolob Canyons side of the park.' },
};
const css = ':root{color-scheme:light dark}body{font:17px/1.6 system-ui,sans-serif;max-width:68ch;margin:0 auto;padding:28px 20px 60px}h1{line-height:1.15}h2{margin-top:44px}h3{margin:30px 0 4px}p{margin:6px 0}a{display:inline-block;min-height:32px;margin-right:14px}.go{background:#0b5c4a;color:#fff;padding:10px 20px;border-radius:8px;font-weight:700;text-decoration:none}';
/** Plain pages that search engines and link previews can read, built from the same facts as the app. */
export function page(id: string) {
  const p = PARKS.find(x => x.id === id)!, c = COPY[id], url = `${SITE}guide/${id}.html`, all = SPOTS.filter(s => s.area === id);
  const spot = (s: typeof all[number]) => `<h3 id="${s.id}">${esc(s.name)}</h3>${s.alert ? `<p><strong>${esc(s.alert)}</strong></p>` : ''}<p>${esc(s.about)}</p>${[['Hours', s.hours], [s.act ? 'Prices' : 'Entry', s.fee], ['Camping', s.camp], ['Good to know', s.tip]].filter(x => x[1]).map(x => `<p><strong>${x[0]}:</strong> ${esc(x[1]!)}</p>`).join('')}<p>${(s.book ?? []).map(b => `<a href="${esc(b.url)}">${esc(b.label)}</a>`).join('')}${s.map ? `<a href="${esc(s.map)}">Park map</a>` : ''}<a href="${esc(directions(s.to))}">Directions</a><a href="${esc(s.site)}">Official page</a></p>${(s.phones ?? []).map(t => `<p>${esc(t.label)}: <a href="${tel(t.num)}">${t.num}</a>${t.note ? ` (${esc(t.note)})` : ''}</p>`).join('')}`;
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: c.title, itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': s.park ? 'Park' : 'TouristAttraction', name: s.name, description: s.about, url: `${url}#${s.id}`, geo: { '@type': 'GeoCoordinates', latitude: s.at[1], longitude: s.at[0] }, ...(s.phones?.[0] ? { telephone: '+1-' + s.phones[0].num } : {}) } })) };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.title)}</title><meta name="description" content="${esc(c.about)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.about)}"><meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}share.png"><link rel="icon" href="../icon-192.png"><style>${css}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>
<h1>${esc(c.title)}</h1><p>${esc(c.about)}</p><p><a class="go" href="../">Open the free audio tour</a></p>
${all.some(s => s.act) ? `<h2>Things to do, cheapest first</h2><p>Prices are for one adult, before tax.</p>${byPrice(all.filter(s => s.act)).map(s => s.gem ? `<h3>${esc(s.name)}</h3><p>${cost(s)}. ${esc(s.about)} <a href="#${s.id}">Details</a></p>` : spot(s)).join('')}` : ''}
<h2>Parks and camping</h2>${all.filter(s => s.park).map(spot).join('')}
<h2>Hidden gems</h2>${all.filter(s => s.gem && !s.park).map(spot).join('')}${all.some(s => s.gem && s.park) ? `<p>Also quieter than most: ${all.filter(s => s.gem && s.park).map(s => `<a href="#${s.id}">${esc(s.name)}</a>`).join('')}</p>` : ''}
<h2>Emergency and after hours</h2><p>In an emergency, call <a href="tel:911">911</a>. ${esc(HELP[id].note)}</p>${HELP[id].phones.map(t => `<p>${esc(t.label)}: <a href="${tel(t.num)}">${t.num}</a>${t.late ? ' (24 hours)' : ''}${t.note ? `, ${esc(t.note)}` : ''}</p>`).join('')}
<h2>Stories along the way</h2><p>The free audio tour has ${p.stories.length} stories: ${p.stories.map(s => esc(s.title)).join(', ')}.</p>
<p>Checked against official pages on ${CHECKED}. Details change, so confirm before you go. Trailvoice is independent and not affiliated with any park. <a href="../privacy.html">Privacy policy</a></p></body></html>`;
}
export const guides = (): Plugin => ({ name: 'guides', generateBundle() {
  for (const p of PARKS) this.emitFile({ type: 'asset', fileName: `guide/${p.id}.html`, source: page(p.id) });
  this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...PARKS.map(p => `guide/${p.id}.html`)].map(u => `<url><loc>${SITE}${u}</loc><lastmod>${CHECKED}</lastmod></url>`).join('')}</urlset>` });
  this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n` });
} });
