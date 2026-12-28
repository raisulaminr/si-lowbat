import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const ep = process.argv[2];
if (!ep) {
  console.error('Tulis nomor episode, contoh: ep01');
  process.exit(1);
}
const FPS = 30;
const r = spawnSync('npx', ['remotion', 'ffmpeg', '-v', 'error', '-i', `public/${ep}/suara.mp3`,
  '-ac', '1', '-ar', '8000', '-f', 'wav', '-acodec', 'pcm_s16le', '-'],
  {maxBuffer: 1024 * 1024 * 512, shell: true});
if (r.status !== 0) {
  console.error(String(r.stderr));
  process.exit(1);
}
const wav = r.stdout;
const awal = wav.indexOf('data') + 8;
const jumlah = Math.floor((wav.length - awal) / 2);
const per = Math.round(8000 / FPS);
const frames = Math.ceil((jumlah / 8000) * FPS);
const keras = [];
for (let f = 0; f < frames; f++) {
  let s = 0, n = 0;
  const mulai = Math.floor((f * 8000) / FPS);
  for (let i = mulai; i < Math.min(mulai + per, jumlah); i++) {
    s += (wav.readInt16LE(awal + i * 2) / 32768) ** 2;
    n++;
  }
  keras.push(Math.sqrt(s / Math.max(n, 1)));
}
const puncak = [...keras].sort((a, b) => a - b)[Math.floor(frames * 0.95)] || 1;
const amp = keras.map((v) => Math.round(Math.min(1, v / puncak) * 100) / 100);
writeFileSync(`src/episodes/${ep}/suara-data.json`, JSON.stringify({fps: FPS, frames, amp}));
console.log('Durasi:', (frames / FPS).toFixed(1), 'detik');