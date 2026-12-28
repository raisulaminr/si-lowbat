import {readFileSync, writeFileSync} from 'node:fs';

const ep = process.argv[2];
if (!ep) {
  console.error('Tulis nomor episode, contoh: node scripts/buat-subtitle.mjs ep01');
  process.exit(1);
}
const dir = `src/episodes/${ep}`;
const {fps, amp} = JSON.parse(readFileSync(`${dir}/suara-data.json`, 'utf8'));
const teks = readFileSync(`${dir}/naskah.txt`, 'utf8').replace(/<[^>]*>/g, '').replace(/^\uFEFF/, '');

// Pecah jadi kalimat (tanda "..." tidak dianggap akhir kalimat)
const kalimat = teks
  .replace(/\.\.\./g, '…')
  .split(/\r?\n/)
  .flatMap((b) => b.match(/[^.!?]+[.!?]*/g) ?? [])
  .map((k) => k.trim())
  .filter(Boolean);

const bunyi = amp.map((a) => a > 0.06);
const awal = bunyi.indexOf(true);
const akhir = bunyi.lastIndexOf(true) + 1;
if (awal < 0 || kalimat.length === 0) {
  console.error('Suara atau naskah kosong.');
  process.exit(1);
}

// Jumlah frame bersuara sebelum frame tertentu
const kum = [0];
for (const b of bunyi) kum.push(kum[kum.length - 1] + (b ? 1 : 0));
const total = kum[akhir];

// Cari jeda hening (minimal 4 frame)
let jeda = [];
for (let f = awal, m = -1; f < akhir; f++) {
  if (!bunyi[f] && m < 0) m = f;
  if (bunyi[f] && m >= 0) {
    if (f - m >= 4) jeda.push({mulai: m, selesai: f});
    m = -1;
  }
}

// Perkiraan posisi tiap batas kalimat dari panjang hurufnya
const huruf = kalimat.map((k) => k.replace(/[^\p{L}\p{N}]/gu, '').length);
const semua = huruf.reduce((a, b) => a + b, 0);
let jalan = 0;
const target = huruf.slice(0, -1).map((h) => ((jalan += h) / semua) * total);

// Kalau jeda terlalu sedikit, tambahkan titik perkiraan
if (jeda.length < target.length) {
  for (const t of target) {
    const f = kum.findIndex((v) => v >= t);
    jeda.push({mulai: f, selesai: f});
  }
  jeda.sort((a, b) => a.mulai - b.mulai);
}

// Pilih jeda yang paling cocok dan tetap berurutan
const biaya = (i, j) =>
  (kum[jeda[j].mulai] - target[i]) ** 2 - Math.min(jeda[j].selesai - jeda[j].mulai, 30) * fps * 2;
const tabel = target.map(() => new Array(jeda.length).fill(Infinity));
const asal = target.map(() => new Array(jeda.length).fill(-1));
target.forEach((_, i) => {
  let terbaik = i === 0 ? 0 : Infinity, dari = -1;
  for (let j = 0; j < jeda.length; j++) {
    if (i > 0 && j > 0 && tabel[i - 1][j - 1] < terbaik) {
      terbaik = tabel[i - 1][j - 1];
      dari = j - 1;
    }
    tabel[i][j] = terbaik + biaya(i, j);
    asal[i][j] = dari;
  }
});
const pilih = [];
if (target.length) {
  const akhirBaris = tabel[target.length - 1];
  let j = akhirBaris.indexOf(Math.min(...akhirBaris));
  for (let i = target.length - 1; i >= 0; i--) {
    pilih[i] = jeda[j];
    j = asal[i][j];
  }
}

const detik = (f) => Math.round((f / fps) * 100) / 100;
const data = kalimat.map((k, i) => [
  detik(i === 0 ? awal : pilih[i - 1].selesai),
  detik(i === kalimat.length - 1 ? akhir : pilih[i].mulai),
  k.replace(/…/g, '...'),
]);
const isi = data.map((d) => `  ${JSON.stringify(d)},`).join('\n');
writeFileSync(`${dir}/naskah.ts`, `export const NASKAH: [number, number, string][] = [\n${isi}\n];\n`);
for (const [a, b, k] of data) console.log(a.toFixed(2), '-', b.toFixed(2), k);
