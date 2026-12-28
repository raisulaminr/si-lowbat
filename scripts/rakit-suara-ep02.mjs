import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

/**
 * Merakit public/ep02/suara.mp3 dari 16 klip VO ep02 (potongan/*.mp3).
 * Tiap klip di-decode ke 24 kHz mono, dipangkas hening awal/akhirnya dengan
 * sisa pad 0,06 dtk + fade pendek, lalu diletakkan di awal shot.
 * Satu shot = durasi VO + hening; batas shot dibulatkan ke atas ke frame utuh
 * (30 fps) agar audio, NASKAH, dan MULAI_SHOT selalu sejajar.
 */
const FPS = 30;
const SUMBER = 'public/ep02/vo';
const KELUARAN = 'public/ep02/suara.mp3';
const NASKAH_TS = 'src/episodes/ep02/naskah.ts';
const SAMPLE_RATE = 24000;
const PAD = 0.06;
const FADE_MASUK = 0.008;
const FADE_KELUAR = 0.02;
const AMBANG = 0.02;

/** file: relatif terhadap public/ep02/vo; hening dalam detik setelah VO. */
const SHOT = [
  {shot: 1, file: 'potongan/1.mp3', hening: 0, teks: 'Tenang. Gue hafal banget kamar ini.'},
  {shot: 2, file: 'potongan/2.mp3', hening: 0, teks: 'Jangan. Jangan, jangan, jangan...'},
  {shot: 3, file: null, hening: 2, teks: ''},
  {shot: 4, file: 'potongan/3.mp3', hening: 0, teks: 'Bukan gue. Oke, gue.'},
  {shot: 5, file: null, hening: 3, teks: ''},
  {shot: 6, file: 'potongan/4.mp3', hening: 0.8, teks: 'Alex... sejak kapan nama lo MAMA?'},
  {shot: 7, file: 'potongan/5.mp3', hening: 0, teks: 'Misi baru. Rebut HP Mama. Sebelum DIBACA.'},
  {shot: 8, file: 'potongan/6.mp3', hening: 1.5, teks: 'Lantai adalah lava. Lava yang TAJAM.'},
  {shot: 9, file: 'potongan/7.mp3', hening: 0, teks: 'Perasaan tadi jemurannya nggak segede ini.'},
  {shot: 10, file: null, hening: 2, teks: ''},
  {shot: 11, file: 'potongan/8.mp3', hening: 0, teks: 'RAISUL!'},
  {shot: 12, file: 'potongan/9.mp3', hening: 0, teks: 'Wajah tidak dikenali. Tapi mirip.'},
  {shot: 13, file: 'potongan/10.mp3', hening: 1, teks: 'Lo balik... demi gue.'},
  {shot: 14, file: null, hening: 2.5, teks: ''},
  {shot: 15, file: 'potongan/11a.mp3', hening: 0, teks: 'Misi selesai.'},
  {shot: 16, file: 'potongan/11b.mp3', hening: 0, teks: '...Untuk SAYA?'},
  {shot: 17, file: null, hening: 1.5, teks: ''},
  {shot: 18, file: 'potongan/12.mp3', hening: 2, teks: 'Lex, gawat. Gue mecahin gelas kesayangan Mama.'},
  {shot: 19, file: 'potongan/13.mp3', hening: 0, teks: 'RAISUL!'},
  {shot: 20, file: 'potongan/14.mp3', hening: 0, teks: 'Typo, Ma.'},
  {shot: 21, file: 'potongan/15.mp3', hening: 0.8, teks: ''},
];

/** Decode klip mp3 menjadi PCM 16-bit mono 24 kHz. */
const decode = (path) => {
  const r = spawnSync(
    'npx',
    ['remotion', 'ffmpeg', '-v', 'error', '-i', path,
      '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 'wav', '-acodec', 'pcm_s16le', '-'],
    {maxBuffer: 1024 * 1024 * 256, shell: true},
  );
  if (r.status !== 0) {
    console.error(String(r.stderr));
    throw new Error(`Gagal decode: ${path}`);
  }
  const wav = r.stdout;
  const tanda = wav.indexOf('data');
  if (tanda < 0) throw new Error(`WAV tidak lengkap: ${path}`);
  const data = wav.subarray(tanda + 8);
  return data.subarray(0, Math.floor(data.length / 2) * 2);
};

/** Pangkas hening awal/akhir dengan ambang 2% puncak, beri pad + fade. */
const rapikan = (pcm) => {
  const jumlah = pcm.length / 2;
  let puncak = 0;
  for (let i = 0; i < jumlah; i++) {
    const v = Math.abs(pcm.readInt16LE(i * 2));
    if (v > puncak) puncak = v;
  }
  const ambang = puncak * AMBANG;
  let awal = 0;
  while (awal < jumlah && Math.abs(pcm.readInt16LE(awal * 2)) < ambang) awal++;
  let akhir = jumlah - 1;
  while (akhir > awal && Math.abs(pcm.readInt16LE(akhir * 2)) < ambang) akhir--;
  const padSampel = Math.round(PAD * SAMPLE_RATE);
  const a = Math.max(0, awal - padSampel);
  const b = Math.min(jumlah, akhir + 1 + padSampel);
  const hasil = Buffer.from(pcm.subarray(a * 2, b * 2));
  const n = b - a;
  const fadeIn = Math.min(Math.round(FADE_MASUK * SAMPLE_RATE), Math.floor(n / 4));
  const fadeOut = Math.min(Math.round(FADE_KELUAR * SAMPLE_RATE), Math.floor(n / 4));
  for (let i = 0; i < n; i++) {
    let faktor = 1;
    if (i < fadeIn) faktor = Math.min(faktor, i / fadeIn);
    if (i >= n - fadeOut) faktor = Math.min(faktor, (n - 1 - i) / fadeOut);
    if (faktor < 1) {
      hasil.writeInt16LE(Math.round(hasil.readInt16LE(i * 2) * faktor), i * 2);
    }
  }
  return {pcm: hasil, awal, akhir, jumlah};
};

const potongan = SHOT.map((s) => {
  if (!s.file) {
    return {...s, pcm: null, durasi: 0, frames: Math.round(s.hening * FPS)};
  }
  const mentah = decode(join(SUMBER, s.file));
  const {pcm} = rapikan(mentah);
  const durasi = pcm.length / 2 / SAMPLE_RATE;
  const frames = Math.ceil((durasi + s.hening) * FPS - 1e-9);
  return {...s, pcm, durasi, frames};
});

const perFrame = SAMPLE_RATE / FPS;
let mulaiFrame = 0;
for (const p of potongan) {
  if (p.pcm && p.frames * perFrame < p.pcm.length / 2) {
    throw new Error(`Potongan shot ${p.shot} (${p.file}) lebih panjang dari slotnya`);
  }
  p.mulaiFrame = mulaiFrame;
  p.selesaiFrame = mulaiFrame + p.frames;
  p.mulaiDetik = p.mulaiFrame / FPS;
  p.selesaiDetik = p.selesaiFrame / FPS;
  p.selesaiVoDetik = p.pcm ? p.mulaiDetik + p.durasi : p.mulaiDetik;
  mulaiFrame += p.frames;
}
const totalFrame = mulaiFrame;
const totalBingkai = totalFrame * perFrame;

const pcm = Buffer.alloc(totalBingkai * 2);
for (const p of potongan) {
  if (!p.pcm) continue;
  p.pcm.copy(pcm, p.mulaiFrame * perFrame * 2);
}

// Tulis WAV sementara lalu encode ke MP3 24 kHz mono 32k.
const kepala = Buffer.alloc(44);
kepala.write('RIFF', 0, 'ascii');
kepala.writeUInt32LE(36 + pcm.length, 4);
kepala.write('WAVE', 8, 'ascii');
kepala.write('fmt ', 12, 'ascii');
kepala.writeUInt32LE(16, 16);
kepala.writeUInt16LE(1, 20);
kepala.writeUInt16LE(1, 22);
kepala.writeUInt32LE(SAMPLE_RATE, 24);
kepala.writeUInt32LE(SAMPLE_RATE * 2, 28);
kepala.writeUInt16LE(2, 32);
kepala.writeUInt16LE(16, 34);
kepala.write('data', 36, 'ascii');
kepala.writeUInt32LE(pcm.length, 40);

const tempWav = join(tmpdir(), `ep02-suara-${process.pid}.wav`);
writeFileSync(tempWav, Buffer.concat([kepala, pcm]));
mkdirSync('public/ep02', {recursive: true});
const r = spawnSync(
  'npx',
  ['remotion', 'ffmpeg', '-y', '-v', 'error', '-i', tempWav, '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', String(SAMPLE_RATE), '-ac', '1', KELUARAN],
  {shell: true, encoding: 'utf8'},
);
if (r.status !== 0) {
  console.error(r.stderr || r.stdout);
  process.exit(1);
}

// Tulis naskah.ts dengan timing baru (2 desimal, MULAI_SHOT membulatkan ke frame).
const bulat = (v) => Math.round(v * 100) / 100;
const esc = (t) => t.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const barisNaskah = potongan.map((p) => {
  const mulai = bulat(p.mulaiDetik);
  const selesai = bulat(p.pcm ? p.selesaiVoDetik : p.selesaiDetik);
  return `  [${mulai},${selesai},"${esc(p.teks)}"],`;
});
writeFileSync(
  NASKAH_TS,
  `export const NASKAH: [number, number, string][] = [\n${barisNaskah.join('\n')}\n];\n`,
);

console.log(`Total: ${totalFrame} frame (${(totalFrame / FPS).toFixed(3)} dtk), ${SAMPLE_RATE} Hz, ${totalBingkai} sampel`);
console.log('shot | file             | mulaiF | frame | mulai  | selesai | VO     | hening');
for (const p of potongan) {
  const heningAktual = p.selesaiDetik - p.selesaiVoDetik;
  console.log(
    `${String(p.shot).padStart(4)} | ${String(p.file ?? '-').padEnd(16)} | ${String(p.mulaiFrame).padStart(6)} | ${String(p.frames).padStart(5)} | ${p.mulaiDetik.toFixed(3).padStart(6)} | ${p.selesaiDetik.toFixed(3).padStart(7)} | ${(p.pcm ? p.durasi.toFixed(3) : '0.000').padStart(6)} | ${heningAktual.toFixed(3)}`,
  );
}
