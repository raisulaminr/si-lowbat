# 02 — Arsitektur Remotion & Struktur Kode

## Stack & batasan teknis

- Remotion `4.0.551`, `@remotion/media` untuk audio, React 19, TypeScript 5.9.
- Jangan menambah package baru. Jangan memakai CSS animation/transition atau
  `Math.random()`; semua animasi dari frame.
- Perintah penting: `npm run dev` (Studio), `npm run lint` (`eslint src && tsc`),
  `npx tsc --noEmit`, `npx eslint src`.
- Remotion `Composition` didaftarkan di `src/Root.tsx`; entry point `src/index.ts`
  memanggil `registerRoot(RemotionRoot)`.

## Struktur folder

```text
src/
  index.ts
  Root.tsx
  warna.ts
  Tokoh.tsx
  pose.ts
  gerak.ts
  Subtitle.tsx
  Efek.tsx
  Watermark.tsx
  latar/
    Kamar.tsx
    Lorong.tsx
    KamarSebelah.tsx
  episodes/
    ep01/
      naskah.txt
      naskah.ts
      suara-data.json
      sutradara.ts
      Adegan.tsx
      Hud.tsx
      properti.tsx
      Sampul.tsx
    ep02/ ...
public/
  musik.mp3
  efek.mp3
  logo-studio.png
  ep01/suara.mp3
  ep02/suara.mp3
scripts/
  analisis-suara.mjs
  buat-subtitle.mjs
```

## Registrasi di `Root.tsx`

```tsx
import { Adegan, durasiEp01, fpsEp01 } from "./episodes/ep01/Adegan";
import { DURASI_PENUTUP, Sampul } from "./episodes/ep01/Sampul";

<Composition
  id="ep01"
  component={Adegan}
  durationInFrames={durasiEp01 + DURASI_PENUTUP}
  fps={fpsEp01}
  width={1080}
  height={1920}
/>
<Still id="sampul-ep01" component={Sampul} width={1080} height={1920} />
```

Untuk episode baru: tambahkan `Composition id="epNN"` dan `Still id="sampul-epNN"`
tanpa mengubah komposisi episode lama.

## File per episode

### `naskah.txt` & `naskah.ts`

- `naskah.txt`: teks narasi; satu paragraf per baris; `...` dipertahankan; tag
  `<...>` dihapus saat generate; tanda `*kata*` akan menjadi highlight kuning.
- `scripts/analisis-suara.mjs epNN` → `suara-data.json`:
  `{ fps: 30, frames, amp: number[] }` (amp 0..1 per frame dari RMS suara).
- `scripts/buat-subtitle.mjs epNN` → `naskah.ts`:
  `export const NASKAH: [number, number, string][] = [[mulaiDetik, selesaiDetik, teks], ...]`.
- Satu baris `NASKAH` = satu shot. Jangan mengubah `naskah.ts` manual kecuali
  penyesuaian timing yang disengaja dan dicek terhadap audio.

### `sutradara.ts`

```ts
export const FPS = suara.fps;
export const EKOR_SHOT18 = 60; // khusus ep01, ekor CTA
export const DURASI_EPISODE = suara.frames + EKOR_SHOT18;
export const MULAI_SHOT = NASKAH.map(([mulai]) => Math.round(mulai * FPS));
export const BATAS_SHOT = [...MULAI_SHOT, DURASI_EPISODE];
export const shotPadaFrame = (frame: number): number => ...
export type Lokasi = "kamar-icul" | "lorong" | "kamar-sebelah"; // tambah lokasi baru di sini
export const LOKASI_SHOT: Lokasi[] = [ ... ]; // satu entri per shot
export type Kamera = { zoom: number; x: number; y: number; rot: number; layarY: number };
export const hitungKamera = (shot, t, durasi, f: FokusAktor, frame): Kamera => { switch (shot) { ... } };
```

- `shotPadaFrame` mengembalikan indeks shot terakhir yang `BATAS_SHOT[i] <= frame`.
- `hitungKamera` wajib punya `case` untuk setiap shot (boleh `default` untuk terakhir).
- `napasKamera(t, frame)` memberi gerak halus konstan (`x`, `y`, `rot`, `zoom`).
- Bila menambah shot/lokasi: perbarui `LOKASI_SHOT`, `BATAS_SHOT` (otomatis dari NASKAH),
  `case` kamera, dan blok lokasi di `Adegan.tsx`.

### `Adegan.tsx` — pola utama

Urutan eksekusi komponen:

1. `const frame = useCurrentFrame();`
2. **Penutup:** jika `frame >= DURASI_EPISODE`, langsung `return` `<AbsoluteFill>`
   berisi `<Sampul />` + `<Watermark />` (tanpa menggeser audio/subtitle karena
   semua timing memakai `DURASI_EPISODE`).
3. Hitung `mulutSuara = jepit(amp[frame] ?? 0)`, `mataKedip = frame % 90 >= 4`,
   `miringDasar = Math.sin(frame / 12) * 3`, `envelope = hitungEnvelope(frame, amp)`,
   `poseDasar = campurPose(diam, campurPose(santai1, santai2, ayunan), envelope)`.
4. `shot = shotPadaFrame(frame)`, `mulai = MULAI_SHOT[shot]`, `t = frame - mulai`,
   `durasi = BATAS_SHOT[shot + 1] - mulai`, `lokasi = LOKASI_SHOT[shot]`.
5. Deklarasi state lokal shot (lihat daftar di bawah), lalu `switch (shot)` yang
   mengisi `pose`, `x`, `yPaksa`, `skala`, `putar`, `hadap`, `gepeng`, `naik`, `panik`,
   `membiru`, `pipi`, `mulut`, `mata`, `miring`, `baterai`, `bateraiKedip`,
   `geser`, `gelap`, `kilat`, `judulOpasitas`, properti aktif, `debu`, `benturan`,
   `kecepatan`, `arahKecepatan`, `keringat`, `teksKomik`.
6. `const y = yPaksa ?? tapak(pose, gepeng, naik);`
7. Hitung `faceX/faceY/mataX/mataY` dari `putar` + `KEPALA_ABOVE_ROOT`, lalu
   `hitungKamera(...)` dan `getaran = hitungGetaran(t, benturan)`.
8. `transformKamera = translate(540 + getaran.x, kamera.layarY + getaran.y) rotate(kamera.rot + getaran.rot) scale(kamera.zoom) translate(-kamera.x, -kamera.y)`.
9. Render `AbsoluteFill` + audio + SVG utama + overlay.

Urutan layer di JSX (dari belakang ke depan):

```text
<AbsoluteFill>
  <Audio src={staticFile("epNN/suara.mp3")} />
  <AudioEfek mulaiShot={MULAI_SHOT} />              // musik 0.12 + efek 0.5 tiap shot
  <svg viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
    <g transform={transformKamera}>                 // semua koordinat dunia
      latar belakang + tengah (sesuai lokasi)
      properti dunia belakang tokoh
      bayangan tokoh (ellipse lantai)
      <Tokoh ... />
      efek dunia di depan tokoh (keringat, debu, ledakan)
      latar depan (LapisanDepan / LorongDepan / KamarSebelahDepan)
      jika gelap: rect #020617 + <Tokoh hanyaMata />
    </g>
    <GarisKecepatan ... />                          // screen-space
    <HudSvg ... />                                  // screen-space, di luar kamera
    {teksKomik.map(... <TeksKomik />)}               // screen-space, di bawah subtitle
  </svg>
  <HudTeks ... />                                   // HTML, di luar kamera
  <KilatPutih kekuatan={kilat} />                   // overlay sebelum subtitle
  <Subtitle naskah={NASKAH} />                      // selalu paling atas untuk teks
  <Watermark />                                     // pojok kiri atas
</AbsoluteFill>
```

### `Hud.tsx`

- `HudTeks` (HTML): judul episode (`top: 54`), hitung mundur, kartu "1%",
  papan jarak "5 M"/"5 KM", bar napas, "MAMA!", lencana status, tanda tanya,
  teks CTA.
- `HudSvg` (SVG): konfeti, panah, ikon komentar, dsb.
- Semua animasi HUD memakai `t` (frame relatif shot), `frame`, atau `durasi`;
  boleh `interpolate`/`spring`; tanpa CSS transition.
- HUD di luar kamera sehingga tidak ikut zoom/getar.

### `properti.tsx`

- Kumpulan komponen SVG `<g>` world-space khusus episode (bukan `<svg>` sendiri).
- Contoh ep01: `PonselRaksasa`, `GunungCucian`, `SandalRaksasa`, `BayanganMama`,
  `LedakanCahaya`.
- Terima props posisi `x`, `y`, `skala`, state animasi (`t`, `putar`, `redup`, dll).

### `Sampul.tsx`

- Cover + diekspor `DURASI_PENUTUP = 15`.
- Satu SVG viewBox 1080×1920; memakai `LapisanBelakang`, `LapisanTengah`, `Tokoh`.
- Dipakai sebagai `Still sampul-epNN` dan penutup video (15 frame terakhir).
- Jangan mengimpor `Watermark` di dalam `Sampul`; watermark dipasang di `Adegan`.

## Daftar variabel state shot di `Adegan.tsx`

| Variabel | Arti |
|---|---|
| `pose` | Pose sendi aktif (`Pose`) |
| `x` | Posisi pinggul X di dunia (default 540) |
| `yPaksa` | Paksa posisi pinggul Y (untuk berguling/tergeletak); `null` = pakai `tapak()` |
| `skala` | Skala badan (1 normal) |
| `putar` | Rotasi seluruh badan derajat, poros pinggul |
| `hadap` | `"kanan"` / `"kiri"` (cermin horizontal) |
| `gepeng` | Squash/stretch vertikal, volume terjaga |
| `naik` | Kenaikan badan di atas lantai (piksel lokal) |
| `panik` | 0..1 mata membelalak |
| `membiru` | 0..1 wajah membiru |
| `pipi` | 0..1 pipi menggembung |
| `mulut` | 0..1 bukaan mulut (default `amp[frame]`) |
| `mata` | true terbuka, false terpejam (kedip `frame % 90 < 4`) |
| `miring` | Kemiringan kepala derajat |
| `tampilBaterai` | Tampilkan ikon baterai di atas kepala |
| `baterai` | Level 0..100 |
| `bateraiKedip` | Kedip merah lowbat |
| `geser` | Geseran latar paralaks di dunia |
| `gelap` | 0..1 blackout listrik |
| `kilat` | 0..1 kilat putih |
| `judulOpasitas` | Opasitas judul HUD |
| `rxBayangan`, `opBayangan`, `xBayangan`, `yBayangan` | Override bayangan lantai |
| `debu[]` | Daftar kepulan debu `{ x, y, k, skala }` |
| `benturan[]` | Daftar `Benturan` untuk `hitungGetaran` |
| `kecepatan`, `arahKecepatan` | Kekuatan & arah `GarisKecepatan` |
| `keringat` | 0..1 kekuatan `KeringatBeterbangan` |
| `teksKomik[]` | Daftar teks komik screen-space |

## Komponen bersama: aturan perubahan

- Boleh dimodifikasi dengan hati-hati, tetapi **jangan mengubah perilaku episode
  yang sudah ada tanpa verifikasi ulang** (terutama `Tokoh.tsx`, `pose.ts`,
  `gerak.ts`, `Efek.tsx`, `Subtitle.tsx`, `latar/*`).
- Jika mengubah konstanta global (`LANTAI_Y`, `DURASI_UDARA`, `TINGGI_LOMPAT`,
  ukuran font subtitle, posisi subtitle), cek dampaknya ke semua episode dan
  komponen yang memakainya.
- Bila menambah prop opsional pada `Tokoh`/`Efek`, beri nilai default yang
  mempertahankan tampilan lama.
- Jangan memindahkan file episode lama atau mengubah ID komposisi.
- File baru untuk episode baru diletakkan di `src/episodes/epNN/`; komponen yang
  dipakai lintas episode diletakkan di `src/` (mis. `src/latar/`, `src/karakter/`).

## Konvensi kode

- Komponen fungsi `React.FC<Props>`; helper murni di luar komponen.
- Konstanta `OPSI_JEPIT = { extrapolateLeft: "clamp", extrapolateRight: "clamp" }`.
- Helper umum: `jepit(nilai, min, maks)`, `halus(t)` (smoothstep), `transisi(t, a, b)`,
  `lerp(a, b, k)`, `mod(nilai, pembagi)`.
- Semua impor yang tidak terpakai harus dihapus (TS `noUnusedLocals` aktif).
- `tsc --noEmit` dan `eslint src` wajib bersih.
