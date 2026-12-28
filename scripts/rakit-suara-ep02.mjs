import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, unlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

/**
 * Merakit public/ep02/suara.mp3 dari potongan VO ep02 sesuai urutan shot.
 * Satu shot = durasi VO + hening; batas shot dibulatkan ke atas ke frame utuh
 * (30 fps) agar audio, NASKAH, dan MULAI_SHOT selalu sejajar.
 */
const FPS = 30;
const SUMBER = 'public/ep02/vo';
const KELUARAN = 'public/ep02/suara.mp3';

/** file: relatif terhadap public/ep02/vo; hening dalam detik setelah VO. */
const SHOT = [
  {shot: 1, file: 'potongan/baris01.wav', hening: 0, baris: '01'},
  {shot: 2, file: 'potongan/baris02.wav', hening: 0, baris: '02'},
  {shot: 3, file: null, hening: 2, baris: '-'},
  {shot: 4, file: 'potongan/baris03.wav', hening: 0, baris: '03'},
  {shot: 5, file: null, hening: 3, baris: '-'},
  {shot: 6, file: 'potongan/baris04.wav', hening: 0.8, baris: '04'},
  {shot: 7, file: 'potongan/baris05.wav', hening: 0, baris: '05'},
  {shot: 8, file: 'potongan/baris06.wav', hening: 1.5, baris: '06'},
  {shot: 9, file: 'potongan/baris07.wav', hening: 0, baris: '07'},
  {shot: 10, file: null, hening: 2, baris: '-'},
  {shot: 11, file: 'potongan/baris08.wav', hening: 0, baris: '08'},
  {shot: 12, file: 'hp.wav', hening: 0, baris: '09'},
  {shot: 13, file: 'potongan/baris10.wav', hening: 1, baris: '10'},
  {shot: 14, file: null, hening: 2.5, baris: '-'},
  {shot: 15, file: 'potongan/baris11a.wav', hening: 0, baris: '11a'},
  {shot: 16, file: 'potongan/baris11b.wav', hening: 0, baris: '11b'},
  {shot: 17, file: null, hening: 1.5, baris: '-'},
  {shot: 18, file: 'potongan/baris12.wav', hening: 2, baris: '12'},
  {shot: 19, file: 'potongan/baris13.wav', hening: 0, baris: '13'},
  {shot: 20, file: 'potongan/baris14.wav', hening: 0, baris: '14'},
  {shot: 21, file: null, hening: 2, baris: '-'},
];

const bacaWav = (path) => {
  const b = readFileSync(path);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`Bukan WAV: ${path}`);
  }
  let o = 12;
  let fmt = null;
  let data = null;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4);
    const sz = b.readUInt32LE(o + 4);
    const isi = b.subarray(o + 8, o + 8 + sz);
    if (id === 'fmt ') fmt = isi;
    if (id === 'data') data = isi;
    o += 8 + sz + (sz % 2);
  }
  if (!fmt || !data) throw new Error(`WAV tidak lengkap: ${path}`);
  const kanal = fmt.readUInt16LE(2);
  const sampleRate = fmt.readUInt32LE(4);
  const bit = fmt.readUInt16LE(14);
  if (kanal !== 1 || bit !== 16) throw new Error(`Format tidak didukung: ${path}`);
  return {fmt, data, sampleRate, bingkai: Math.floor(data.length / 2)};
};

const potongan = SHOT.map((s) => {
  if (!s.file) return {...s, pcm: null, sampleRate: null, durasi: 0, frames: Math.round(s.hening * FPS)};
  const wav = bacaWav(join(SUMBER, s.file));
  const durasi = wav.bingkai / wav.sampleRate;
  const frames = Math.ceil((durasi + s.hening) * FPS - 1e-9);
  return {...s, ...wav, pcm: wav.data, durasi, frames};
});

const sampleRate = potongan.find((p) => p.sampleRate)?.sampleRate ?? 24000;
if (potongan.some((p) => p.sampleRate && p.sampleRate !== sampleRate)) {
  throw new Error('Sample rate potongan tidak seragam');
}
const perFrame = sampleRate / FPS;
if (!Number.isInteger(perFrame)) throw new Error(`Sample rate ${sampleRate} tidak habis dibagi ${FPS} fps`);

// Validasi: setiap potongan VO harus muat di dalam durasi shot-nya.
let mulaiFrame = 0;
for (const p of potongan) {
  if (p.pcm && p.frames * perFrame < p.bingkai) {
    throw new Error(`Potongan shot ${p.shot} (${p.file}) lebih panjang dari slotnya`);
  }
  p.mulaiFrame = mulaiFrame;
  p.selesaiFrame = mulaiFrame + p.frames;
  p.mulaiDetik = mulaiFrame / FPS;
  p.selesaiDetik = p.selesaiFrame / FPS;
  p.selesaiVoDetik = p.pcm ? p.mulaiDetik + p.durasi : p.mulaiDetik;
  mulaiFrame += p.frames;
}
const totalFrame = mulaiFrame;
const totalBingkai = totalFrame * perFrame;

const pcm = Buffer.alloc(totalBingkai * 2);
for (const p of potongan) {
  if (!p.pcm) continue;
  const awal = p.mulaiFrame * perFrame * 2;
  p.pcm.copy(pcm, awal);
}
const kepala = Buffer.alloc(44);
kepala.write('RIFF', 0, 'ascii');
kepala.writeUInt32LE(36 + pcm.length, 4);
kepala.write('WAVE', 8, 'ascii');
kepala.write('fmt ', 12, 'ascii');
kepala.writeUInt32LE(16, 16);
kepala.writeUInt16LE(1, 20);
kepala.writeUInt16LE(1, 22);
kepala.writeUInt32LE(sampleRate, 24);
kepala.writeUInt32LE(sampleRate * 2, 28);
kepala.writeUInt16LE(2, 32);
kepala.writeUInt16LE(16, 34);
kepala.write('data', 36, 'ascii');
kepala.writeUInt32LE(pcm.length, 40);

const tempWav = join(tmpdir(), `ep02-suara-${process.pid}.wav`);
writeFileSync(tempWav, Buffer.concat([kepala, pcm]));
mkdirSync('public/ep02', {recursive: true});
const r = spawnSync(
  'npx',
  ['remotion', 'ffmpeg', '-y', '-v', 'error', '-i', tempWav, '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', String(sampleRate), '-ac', '1', KELUARAN],
  {shell: true, encoding: 'utf8'},
);
unlinkSync(tempWav);
if (r.status !== 0) {
  console.error(r.stderr || r.stdout);
  process.exit(1);
}

console.log(`Total: ${totalFrame} frame (${(totalFrame / FPS).toFixed(3)} dtk), ${sampleRate} Hz, ${totalBingkai} sampel`);
console.log('shot | baris | file                   | mulaiF | frame | mulai  | selesai | VO     | hening');
for (const p of potongan) {
  const heningAktual = p.selesaiDetik - p.selesaiVoDetik;
  console.log(
    `${String(p.shot).padStart(4)} | ${p.baris.padEnd(5)} | ${String(p.file ?? '-').padEnd(22)} | ${String(p.mulaiFrame).padStart(6)} | ${String(p.frames).padStart(5)} | ${p.mulaiDetik.toFixed(3).padStart(6)} | ${p.selesaiDetik.toFixed(3).padStart(7)} | ${(p.pcm ? p.durasi.toFixed(3) : '0.000').padStart(6)} | ${heningAktual.toFixed(3)}`,
  );
}
