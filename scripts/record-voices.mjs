// Records every story with Kokoro (Apache-2.0), an open text-to-speech model that runs on this computer.
// Setup: npm i --no-save kokoro-js, and have ffmpeg installed. Run: node scripts/record-voices.mjs [area-id]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { PARKS, VOICES } from '../src/content.ts';
// KOKORO_DIR may point at a folder with its own node_modules, to keep the model out of this project.
const lib = f => process.env.KOKORO_DIR ? pathToFileURL(`${process.env.KOKORO_DIR}/node_modules/${f}`).href : f;
const { KokoroTTS } = await import(process.env.KOKORO_DIR ? lib('kokoro-js/dist/kokoro.js') : 'kokoro-js');
if (process.env.KOKORO_DIR) (await import(lib('@huggingface/transformers/dist/transformers.node.mjs'))).env.cacheDir = process.env.KOKORO_DIR + '/models';
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const RATE = 24000, dir = 'public/voices', index = `${dir}/index.json`;
const done = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
for (const p of PARKS.filter(p => !process.argv[2] || p.id === process.argv[2])) for (const v of VOICES) for (const s of p.stories) {
  const out = `${dir}/${v.id}/${s.id}.m4a`, hash = createHash('sha256').update(s.text).digest('hex').slice(0, 12), key = `${v.id}/${s.id}`;
  if (done[key] === hash && existsSync(out)) continue;
  const parts = [];
  // Sentence by sentence, with a breath between: steadier delivery than one long take.
  for (const line of s.text.match(/[^.!?]+[.!?]+/g)) { const a = await tts.generate(line.trim(), { voice: v.model, speed: v.speed }); parts.push(a.audio, new Float32Array(RATE * (line.length < 40 ? 0.12 : 0.25))); }
  const pcm = Buffer.concat(parts.map(x => Buffer.from(x.buffer, x.byteOffset, x.byteLength))), raw = `${tmpdir()}/tv-${process.pid}.f32`;
  mkdirSync(`${dir}/${v.id}`, { recursive: true }); writeFileSync(raw, pcm);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', String(RATE), '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', out]);
  rmSync(raw); done[key] = hash; writeFileSync(index, JSON.stringify(done, null, 1)); console.log(key, (pcm.length / 4 / RATE).toFixed(1) + 's');
}
