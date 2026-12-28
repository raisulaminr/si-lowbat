import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

/**
 * Memotong public/ep02/vo/icul-mama.wav per baris naskah ep02.
 * Titik potong ditentukan manual dari analisis jeda (silencedetect + RMS),
 * dengan padding pendek di awal/akhir dan fade linear agar tidak klik.
 * Baris 03 dan 12 sengaja mempertahankan jeda internalnya.
 */
const SUMBER = 'public/ep02/vo/icul-mama.wav';
const TUJUAN = 'public/ep02/vo/potongan';

const POTONGAN = [
  {baris: '01', mulai: 0.0, selesai: 2.3},
  {baris: '02', mulai: 2.96, selesai: 4.99},
  {baris: '03', mulai: 5.74, selesai: 8.51},
  {baris: '04', mulai: 9.46, selesai: 11.95},
  {baris: '05', mulai: 12.57, selesai: 17.21},
  {baris: '06', mulai: 17.92, selesai: 21.34},
  {baris: '07', mulai: 21.402, selesai: 25.305},
  {baris: '08', mulai: 25.56, selesai: 26.5},
  {baris: '10', mulai: 26.86, selesai: 27.905},
  {baris: '11a', mulai: 28.63, selesai: 29.305},
  {baris: '11b', mulai: 30.66, selesai: 31.82},
  {baris: '12', mulai: 32.53, selesai: 37.595},
  {baris: '13', mulai: 38.2, selesai: 39.37},
  {baris: '14', mulai: 40.14, selesai: 41.55},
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
  return {fmt, data};
};

const tulisWav = (path, fmt, pcm) => {
  if (fmt.length !== 16) throw new Error('Hanya mendukung fmt PCM 16 byte');
  const kepala = Buffer.alloc(44);
  kepala.write('RIFF', 0, 'ascii');
  kepala.writeUInt32LE(36 + pcm.length, 4);
  kepala.write('WAVE', 8, 'ascii');
  kepala.write('fmt ', 12, 'ascii');
  kepala.writeUInt32LE(16, 16);
  fmt.copy(kepala, 20);
  kepala.write('data', 36, 'ascii');
  kepala.writeUInt32LE(pcm.length, 40);
  writeFileSync(path, Buffer.concat([kepala, pcm]));
};

const {fmt, data} = bacaWav(SUMBER);
const kanal = fmt.readUInt16LE(2);
const sampleRate = fmt.readUInt32LE(4);
const bit = fmt.readUInt16LE(14);
if (bit !== 16) throw new Error('Hanya mendukung PCM 16-bit');
const bingkai = kanal * 2;
const totalBingkai = Math.floor(data.length / bingkai);

mkdirSync(TUJUAN, {recursive: true});
console.log(`Sumber: ${SUMBER} (${(totalBingkai / sampleRate).toFixed(3)} dtk, ${sampleRate} Hz, ${kanal} ch)`);
console.log('baris | mulai  | selesai | durasi | file');
for (const p of POTONGAN) {
  const a = Math.max(0, Math.round(p.mulai * sampleRate));
  const b = Math.min(totalBingkai, Math.round(p.selesai * sampleRate));
  const pcm = Buffer.from(data.subarray(a * bingkai, b * bingkai));
  const jumlah = b - a;
  const sampel = jumlah * kanal;
  const fadeIn = Math.min(Math.round(0.008 * sampleRate), Math.floor(jumlah / 4));
  const fadeOut = Math.min(Math.round(0.02 * sampleRate), Math.floor(jumlah / 4));
  for (let i = 0; i < sampel; i++) {
    const f = Math.floor(i / kanal);
    let faktor = 1;
    if (f < fadeIn) faktor = Math.min(faktor, f / fadeIn);
    if (f >= jumlah - fadeOut) faktor = Math.min(faktor, (jumlah - 1 - f) / fadeOut);
    if (faktor < 1) {
      pcm.writeInt16LE(Math.round(pcm.readInt16LE(i * 2) * faktor), i * 2);
    }
  }
  const nama = `baris${p.baris}.wav`;
  tulisWav(`${TUJUAN}/${nama}`, fmt, pcm);
  console.log(
    `${p.baris.padEnd(5)} | ${p.mulai.toFixed(3)} | ${p.selesai.toFixed(3)}  | ${(jumlah / sampleRate).toFixed(3)}  | ${TUJUAN}/${nama}`,
  );
}
