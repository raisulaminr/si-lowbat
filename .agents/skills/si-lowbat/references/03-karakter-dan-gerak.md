# 03 — Karakter, Pose, Gerak & Karakter Baru

## Icul — anatomi & komponen `Tokoh`

`src/Tokoh.tsx` mengekspor `Tokoh` sebagai grup SVG (`<g>`) dalam koordinat dunia.
Titik `(x, y)` adalah **pinggul** Icul. Semua ukuran lokal:

| Bagian | Nilai lokal |
|---|---|
| Pusat kepala | `(0, -300)` (`KEPALA_ABOVE_ROOT = 300`) |
| Radius kepala | `95` (elips, bisa melebar saat pipi menggembung) |
| Tebal garis | badan `16`, kepala `14`, hoodie `12` |
| Bahu | `(±72, -150)` |
| Lengan atas / bawah | `86` + `86` |
| Pinggul kiri/kanan | `(±30, 8)` |
| Paha / betis | `100` + `104` |
| Ikon baterai | pusat `(0, -453)` (di atas kepala), kotak 96×48 + kutub |
| Tinggi total (tanpa ikon) | dari ±`-403` (atas kepala) sampai ±`+212` (telapak) di lokal |
| Warna | Kepala `BIRU_TUA` + outline `PUTIH`; hoodie `KUNING_HOODIE` + outline `PUTIH`; anggota badan garis `PUTIH`; tali & kantung putih |

Props `Tokoh`:

| Prop | Default | Fungsi |
|---|---|---|
| `x`, `y` | 540, 1100 | Posisi pinggul di dunia |
| `skala` | 1 | Skala seluruh badan |
| `pose` | `diam` | Pose sendi (`Pose`) |
| `putar` | 0 | Rotasi seluruh badan derajat, poros pinggul |
| `hadap` | `"kanan"` | `"kiri"` = cermin horizontal |
| `gepeng` | 1 | Squash/stretch vertikal (volume terjaga; `skalaX = skala/gepeng`) |
| `naik` | 0 | Geser seluruh tokoh ke atas (dipertahankan untuk kompatibilitas; gunakan `tapak` + `naik`) |
| `mulut` | 0 | 0..1 bukaan mulut; di Adegan default `amp[frame]` |
| `mata` | true | Terbuka/terpejam |
| `miring` | 0 | Kemiringan kepala derajat |
| `panik` | 0 | 0..1 mata membelalak + pupil |
| `membiru` | 0 | 0..1 warna wajah membiru (menahan napas) |
| `pipi` | 0 | 0..1 pipi menggembung |
| `baterai` | 100 | Level 0..100 (merah jika `<=10` atau kedip) |
| `bateraiKedip` | false | Isi merah berkedip tiap 8 frame (`floor(frame/8)%2`) |
| `tampilBaterai` | true | Sembunyikan ikon saat perlu |
| `hanyaMata` | false | Mode gelap: hanya sepasang mata |

Aturan ekspresi:
- Mulut bicara mengikuti suara: `const mulutSuara = jepit(amp[Math.min(frame, amp.length-1)] ?? 0)`.
  Jangan mengunci mulut kecuali untuk ekspresi cerita (mis. menahan napas `0.05`,
  kaget `0.8`). Umumnya `let mulut = mulutSuara;` lalu override per shot.
- Kedip: `const mataKedip = frame % 90 >= 4;` (terpejam 4 frame tiap 90 frame).
- Lengan saat bicara: `hitungEnvelope(frame, amp)` (naik cepat 0.45, turun 0.16) lalu
  `poseDasar = campurPose(diam, campurPose(santai1, santai2, ayunan), envelope)`
  dengan `ayunan = (Math.sin(frame / 11) + 1) / 2`.
- Kepala miring halus: `miringDasar = Math.sin(frame / 12) * 3`, ditambah variasi per shot.
- `baterai` di ep01: mulai 1%, tetap 1% merah berkedip setelah listrik mati; jangan
  menampilkan 100% hijau bila cerita belum mengisi.

## Grounding: kaki & lantai

`LANTAI_Y = 1300` (koordinat dunia); subtitle di layar `top = 1380`.

```ts
const turunKaki = (pose: Pose): number => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const satuKaki = (pinggul: number, lutut: number) =>
    8 + 100 * Math.cos(rad(pinggul)) + 104 * Math.cos(rad(pinggul + lutut));
  return Math.max(satuKaki(pose.pinggulKiri, pose.lututKiri),
                  satuKaki(pose.pinggulKanan, pose.lututKanan));
};
const tapak = (pose: Pose, gepeng = 1, naik = 0): number =>
  LANTAI_Y - naik - turunKaki(pose) * gepeng;
```

- `y = yPaksa ?? tapak(pose, gepeng, naik)` — pakai `tapak` untuk semua gerak normal.
- `yPaksa` hanya untuk gerak khusus yang sudah dihitung (mis. guling: `yPaksa` dihitung
  dari `cos(putar)^2`; tergeletak; muncul dari bawah layar).
- Bayangan lantai: ellipse di `(x, yBayangan)`, default `rx = Math.max(70, 172*skala - naik*1.5)`,
  `opacity = Math.max(0.06, 0.3 - naik*0.0055)`, `yBayangan = LANTAI_Y - 2`.
  Saat tokoh terbang/berguling boleh override `rxBayangan/xBayangan/yBayangan/opBayangan`.
- Jangan pernah membiarkan telapak kaki melewati `y = 1300` (kecuali mode gelap/mata).

## Pose (`src/pose.ts`)

`Pose` = 8 sudut (derajat): `bahuKiri`, `sikuKiri`, `bahuKanan`, `sikuKanan`,
`pinggulKiri`, `lututKiri`, `pinggulKanan`, `lututKanan`. Sudut positif memutar ujung
anggota ke arah kiri layar (SVG Y ke bawah).

Pose tersedia: `diam`, `jalan1`, `jalan2`, `lompat`, `lari1`–`lari4`, `ancang`,
`lompat_naik`, `lompat_puncak`, `mendarat`, `guling`, `ngumpet`, `jinjit`, `raih`,
`menang`, `bingung`, `lemas`, `tergeletak`, `tekan`, `tahanNapas`, `tunjukBawah`,
`kaget`, `santai1`, `santai2`.

Helper:
- `campurPose(a, b, t)` — interpolasi linear semua sendi.
- `poseBertahap(t, [{ mulai, pose, transisi? }, ...])` — pilih pose bertahap dengan
  transisi halus (default 4 frame).
- `halus(k)` smoothstep, `transisi(t, mulai, selesai)`, `lerp(a, b, k)`.

## Gerak (`src/gerak.ts`)

### `siklusLari(frame)`

- Urutan pose `[lari1, lari2, lari3, lari4]`, ganti pose tiap **3 frame** (siklus 12
  frame), `langkah = floor(frame/3) % 4`, `fase = floor(frame) % 12`.
- `naik`: `[0,1,3,5,6,7,9,11,12] → [0,0,14,26,2,0,14,26,2]` (dua pantulan per siklus,
  puncak 26).
- `gepeng`: `[0,1,3,5,6,7,9,11,12] → [0.95,0.93,1.02,1.07,0.95,0.93,1.02,1.07,0.95]`.
- Dipakai untuk lari di tempat/dunia yang bergeser (`geser`), arah hadap sesuai sumbu X.

### `lompatan(t, dasar = diam)`

- Konstanta: `DURASI_ANCANG = 6`, `DURASI_UDARA = 18`, `DURASI_MENDARAT = 8`,
  `DURASI_LOMPAT = 32`, `TINGGI_LOMPAT = 280`.
- Fase:
  - `0..6`: ancang-ancang, pose `dasar → ancang`, gepeng `1 → 0.72`.
  - `6..24`: udara, `u = (t-6)/18`, `naik = 4 * 280 * u * (1-u)` (puncak 280 di `u=0.5`),
    pose `ancang → lompat_naik → lompat_puncak → mendarat`, gepeng `[0.78,1.14,1,1.06,0.92]`.
  - `24..32`: mendarat, pose `mendarat → dasar`, `gepeng = lerp(0.66, 1, spring(...))`.
  - `>32`: `dasar`, `naik 0`, `gepeng 1`.
- **Jangan mengubah konstanta global** untuk efek satu shot; kalikan `naik`/percepat
  waktu di `case` shot tersebut (contoh ep01: shot 8 salto `naik * 2`; shot 4 lompat
  `naik * 2`, `tLompat = (t - 14) * 1.2`, `putar = 360 * halus(udara)`; shot 13 hop
  memakai `4 * 86 * v * (1 - v)`).
- Rotasi badan saat salto: `putar = 360 * halus(udara)`, atau 720 untuk guling.
- Kamera yang mengikuti lompatan memakai `f.naik`: `y = dasarY - f.naik * faktor`
  (ep01: shot 4 faktor 0.6; shot 8 faktor 0.32; shot 13 faktor 0.4).

## Menambah karakter baru (episode lanjutan)

**Alur wajib:**

1. **Tanya user lebih dulu** sebelum membuat/menulis kode karakter baru. Minta
   penjelasan: nama, peran dalam cerita, deskripsi visual (bentuk kepala/badan,
   pakaian, warna, aksen, outline), tinggi/proporsi relatif terhadap Icul, ekspresi
   dan gerak khas, ikon/status di atas kepala (bila ada), properti yang dibawa,
   apakah muncul di sampul, dan apakah punya file suara/animasi mulut sendiri.
2. Jangan mengarang detail yang tidak dijelaskan. Bila ada yang ambigu, tanyakan
   singkat; jangan menebak desain final.
3. Setelah dijelaskan, tulis spesifikasinya di `references/06-karakter-katalog.md`
   (tambahkan entri baru; jangan hapus entri lama) dan konfirmasi ringkas ke user
   bila perlu.
4. Implementasikan sebagai komponen SVG `<g>` world-space:
   - Jika hanya untuk satu episode: `src/episodes/epNN/karakter.tsx` (atau di
     `properti.tsx` bila sekadar siluet/properti statis).
   - Jika akan dipakai lintas episode: `src/karakter/NamaKarakter.tsx`.
   - Koordinat lokal: titik referensi bawah/tengah yang konsisten; terima props
     `x`, `y`, `skala`, state ekspresi/animasi (`putar`, `hadap`, `mulut`, dsb.).
   - Gaya visual wajib mengikuti `01-gaya-visual.md`: garis tebal, ujung bulat,
     palet `warna.ts` + aksen yang dijelaskan user, bentuk flat, mudah dibaca.
   - Tambahkan bayangan lantai di `Adegan.tsx` sebelum menggambar karakter.
   - Atur urutan layer di `Adegan.tsx` (di belakang/depan Icul sesuai cerita) dan
     bila perlu di belakang lapis depan latar.
   - Jika karakter ikut shot tertentu, tambahkan state di `switch(shot)` dan
     animasikan dari `t`/`frame` (tanpa CSS animation/random).
5. Verifikasi dengan still di shot tempat karakter muncul (dan sampul bila ikut)
   sebelum menyatakan selesai.

**Template komponen karakter baru:**

```tsx
import React from "react";

export type KarakterBaruProps = {
  x: number;
  y: number;
  skala?: number;
  /** state animasi dari Adegan, semuanya frame-driven */
  t: number;
  // mis. mulut?: number; ekspresi?: "diam" | "marah" | "kaget";
};

/** Karakter baru: [deskripsi singkat dari user]. Koordinat dunia Ep NN. */
export const KarakterBaru: React.FC<KarakterBaruProps> = ({
  x,
  y,
  skala = 1,
  t,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${skala})`}>
      {/* bentuk-bentuk SVG dengan outline tebal konsisten */}
    </g>
  );
};
```

**Aturan modifikasi komponen bersama terkait karakter:**

- Boleh mengubah `src/Tokoh.tsx`, `src/pose.ts`, `src/gerak.ts` dengan hati-hati;
  pertahankan kompatibilitas mundur untuk ep01.
- Prop baru wajib opsional dengan default yang mempertahankan tampilan lama.
- Jangan mengubah nama/ekspor yang sudah dipakai episode lama tanpa memperbarui
  semua pemanggil dan memverifikasi ulang.
