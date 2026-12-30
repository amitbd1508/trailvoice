import { Capacitor, registerPlugin } from '@capacitor/core';
import type { BackgroundGeolocationPlugin } from '@capacitor-community/background-geolocation';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { Fix } from './tour';
export const native = Capacitor.isNativePlatform();
const Geo = registerPlugin<BackgroundGeolocationPlugin>('BackgroundGeolocation');

export async function watch(on: (f: Fix) => void, fail: (m: string) => void): Promise<() => void> {
  if (native) {
    const id = await Geo.addWatcher({ backgroundTitle: 'Tour is running', backgroundMessage: 'Listening for the next stop.', requestPermissions: true, distanceFilter: 15 }, (p, e) => {
      if (e) return fail(e.code === 'NOT_AUTHORIZED' ? 'Location is off for Trailvoice. Turn it on in your phone’s settings.' : 'Can’t get your location right now.');
      if (p) on({ at: [p.longitude, p.latitude], heading: p.bearing, speed: p.speed });
    });
    return () => { void Geo.removeWatcher({ id }); };
  }
  if (!navigator.geolocation) { fail('This browser can’t share your location.'); return () => {}; }
  const id = navigator.geolocation.watchPosition(p => on({ at: [p.coords.longitude, p.coords.latitude], heading: Number.isFinite(p.coords.heading) ? p.coords.heading : null, speed: p.coords.speed }),
    e => fail(e.code === 1 ? 'Location is blocked. Allow it for this site in your browser settings, then start again.' : 'Still looking for a GPS signal.'), { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  return () => navigator.geolocation.clearWatch(id);
}

// One shared player: iPhones only let a player start by itself after a tap has started it once.
const player = new Audio(); player.preload = 'auto';
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
export function unlock() {
  player.src = SILENCE; void player.play().catch(() => {});
  if (!native && window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(' '));
}
const url = (voice: string, id: string) => `voices/${voice}/${id}.m4a`;
/** Saves an area's recordings so they play with no signal. Phone apps already contain them. */
export async function keep(voice: string, ids: string[], on: (n: number) => void) {
  if (native) return on(ids.length);
  const c = await caches.open('tv-voices'); let n = 0;
  for (const id of ids) { const u = url(voice, id); if (!await c.match(u)) { const r = await fetch(u); if (!r.ok || !/audio|mp4/.test(r.headers.get('content-type') ?? '')) throw new Error(u); await c.put(u, r); } on(++n); }
}
async function recorded(voice: string, id: string, rate: number, mine: number): Promise<boolean> {
  let blob = '';
  try {
    const hit = 'caches' in window && !native ? await (await caches.open('tv-voices')).match(url(voice, id)) : undefined;
    if (hit) blob = URL.createObjectURL(await hit.blob());
    if (mine !== job) return true;
    player.src = blob || url(voice, id); player.playbackRate = player.defaultPlaybackRate = rate;
    return await new Promise<boolean>(done => {
      player.onended = () => done(true); player.onerror = () => done(false); player.onpause = () => { if (mine !== job) done(true); };
      player.play().catch(() => done(mine !== job));
    });
  } catch { return false; } finally { player.onended = player.onerror = player.onpause = null; if (blob) URL.revokeObjectURL(blob); }
}
let job = 0;
export async function say(text: string, rate: number, voice = '', id = ''): Promise<'done' | 'stopped' | 'silent'> {
  const mine = ++job;
  // With the phone locked, iOS won't start web audio, so the app uses the system voice there.
  if (voice && !(native && document.hidden)) { if (await recorded(voice, id, rate, mine)) return mine === job ? 'done' : 'stopped'; if (mine !== job) return 'stopped'; }
  if (native) { try { await TextToSpeech.stop(); await TextToSpeech.speak({ text, lang: 'en-US', rate, category: 'playback' }); } catch { return mine === job ? 'silent' : 'stopped'; } return mine === job ? 'done' : 'stopped'; }
  const synth = window.speechSynthesis; if (!synth) return 'silent';
  synth.cancel(); let spoke = false;
  // One utterance per sentence: long utterances are cut off in some browsers.
  for (const part of text.match(/[^.!?]+[.!?]+/g) ?? [text]) {
    if (mine !== job) return 'stopped';
    await new Promise<void>(done => {
      const u = new SpeechSynthesisUtterance(part.trim()); u.lang = 'en-US'; u.rate = rate;
      const v = synth.getVoices().filter(x => x.lang.startsWith('en') && x.localService); u.voice = v.find(x => /premium|enhanced|natural/i.test(x.name)) ?? v.find(x => x.lang === 'en-US' && x.default) ?? null;
      const t = setTimeout(done, 25000); u.onstart = () => { spoke = true; }; u.onend = () => { clearTimeout(t); done(); }; u.onerror = e => { console.warn('speech', e.error); clearTimeout(t); done(); }; synth.speak(u);
    });
  }
  return mine !== job ? 'stopped' : spoke ? 'done' : 'silent';
}
export function hush() { job++; player.pause(); if (native) void TextToSpeech.stop(); else window.speechSynthesis?.cancel(); }

let lock: WakeLockSentinel | null = null;
export async function awake(on: boolean) { try { if (on) lock = await navigator.wakeLock?.request('screen') ?? null; else { await lock?.release(); lock = null; } } catch { /* not supported or low battery */ } }
