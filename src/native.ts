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

let job = 0;
export async function say(text: string, rate: number): Promise<'done' | 'stopped' | 'silent'> {
  const mine = ++job;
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
export function hush() { job++; if (native) void TextToSpeech.stop(); else window.speechSynthesis?.cancel(); }

let lock: WakeLockSentinel | null = null;
export async function awake(on: boolean) { try { if (on) lock = await navigator.wakeLock?.request('screen') ?? null; else { await lock?.release(); lock = null; } } catch { /* not supported or low battery */ } }
