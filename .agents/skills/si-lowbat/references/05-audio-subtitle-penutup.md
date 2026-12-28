# 05 — Audio, Subtitle, Sampul, Watermark & Penutup

## Alur naskah & audio

1. Siapkan `public/epNN/suara.mp3` (narasi) dan `src/episodes/epNN/naskah.txt`.
   - `naskah.txt` berisi teks narasi; satu baris/paragraf boleh berisi beberapa
     kalimat; `...` tidak dianggap akhir kalimat; tanda `*kata*` = highlight kuning.
2. Analisis energi suara:

   ```bash
   node scripts/analisis-suara.mjs epNN
   ```

   Menghasilkan `src/episodes/epNN/suara-data.json`:
   `{ "fps": 30, "frames": <jumlah frame>, "amp": [0..1, ...] }`
   (RMS per frame dinormalisasi ke persentil 95; FPS 30).
3. Generate subtitle & timing:

   ```bash
   node scripts/buat-subtitle.mjs epNN
   ```

   Menghasilkan `src/episodes/epNN/naskah.ts` berisi
   `export const NASKAH: [number, number, string][]` — satu baris per kalimat,
   waktu mulai/selesai dalam detik, dipetakan dari jeda hening + panjang huruf.
   Periksa hasilnya terhadap audio; sesuaikan manual bila perlu.
4. Jika naskah diubah setelah generate, generate ulang atau edit `naskah.ts`
   dengan hati-hati dan cek ulang `MULAI_SHOT`.

## Aturan audio di `Adegan.tsx`

```tsx
<Audio src={staticFile("epNN/suara.mp3")} />       // narasi volume default
<AudioEfek mulaiShot={MULAI_SHOT} />               // musik 0.12 + efek 0.5 tiap shot
```

- `musik.mp3` volume **0.12** (di `AudioEfek`).
- `efek.mp3` volume **0.5**, diputar lewat `<Sequence from={frameMulai}
  durationInFrames={20}>` untuk **setiap** `frameMulai` di `MULAI_SHOT`.
- Jangan menggeser timing audio saat menambah ekor atau penutup. Semua `Sequence`
  tetap memakai `MULAI_SHOT` yang sama.
- Jangan menambah track musik/efek lain tanpa diminta.

## Subtitle (`src/Subtitle.tsx`)

- Render: `<Subtitle naskah={NASKAH} />` di akhir `Adegan` (setelah dunia, HUD,
  teks komik, kilat), lalu `<Watermark />` boleh sesudahnya.
- Gaya: `position: absolute; top: 1380; left: 0; right: 0; display: flex;
  justify-content: center; padding: 0 48px; pointer-events: none`.
- Teks: `maxWidth: 984`, font global, `fontSize: 68`, `fontWeight: 700`,
  `lineHeight: 1.2`, `textAlign: center`, putih `#FFFFFF`, `textShadow`
  `0 4px 0 #000, 3px 3px 0 #000, -3px 3px 0 #000, 0 0 16px rgba(0,0,0,0.9)`.
- Pemecahan: maksimal **4 kata** per potongan; durasi potongan dibagi proporsional
  jumlah kata; kata bertanda `*...*` diwarnai `#FACC15`, bintang tidak ditampilkan.
- Bila dua baris tumpang tindih, baris yang paling baru mulai diprioritaskan.
- Subtitle **tidak boleh tertutup** apa pun: semua overlay (KilatPutih, HUD, teks
  komik, speed lines, efek) harus berada di belakang subtitle atau di luar area
  `y >= 1380`. Jangan menaruh elemen penting di area subtitle.
- Jangan mengubah posisi `top: 1380` atau ukuran font subtitle tanpa persetujuan
  user dan pengecekan seluruh episode.

## Durasi, ekor CTA, dan timing

- `suara-data.json` → `frames` = durasi suara asli.
- `sutradara.ts`: `DURASI_EPISODE = suara.frames + ekor` (ep01: `EKOR_SHOT18 = 60`,
  jadi 1164 + 60 = 1224 frame).
- `MULAI_SHOT` dari `NASKAH`; `BATAS_SHOT = [...MULAI_SHOT, DURASI_EPISODE]`.
- Ekor CTA (ep01 shot 18) memperpanjang shot terakhir dan subtitle terakhir
  **tanpa menggeser** waktu mulai/selesai baris lain maupun audio. Gerakan tokoh
  dan kamera di ekor harus tetap hidup (tidak membeku) dan overlay CTA tetap tampil.
- Penutup 15 frame ditambahkan **setelah** `DURASI_EPISODE` di `Root.tsx`.

## Penutup 15 frame

- `Sampul.tsx` mengekspor `export const DURASI_PENUTUP = 15;`.
- Di `Adegan.tsx`, setelah `const frame = useCurrentFrame();`:

  ```tsx
  if (frame >= DURASI_EPISODE) {
    return (
      <AbsoluteFill style={{ backgroundColor: BIRU_TUA, fontFamily: HURUF, overflow: "hidden" }}>
        <Sampul />
        <Watermark />
      </AbsoluteFill>
    );
  }
  ```

- `Root.tsx`: `durationInFrames={durasiEp01 + DURASI_PENUTUP}` (ep01: 1224 + 15 = 1239).
- Tidak ada pergeseran waktu suara/subtitle: `suara.mp3`, `musik.mp3`, `efek.mp3`,
  dan `NASKAH` tetap memakai timing semula; frame penutup hanya tambahan di ujung.
- `Still sampul-ep01` tetap menampilkan `Sampul` tanpa watermark (watermark dipasang
  di `Adegan`), atau sesuaikan bila user meminta lain.

## Spesifikasi `Sampul.tsx` (1080×1920)

Wajib:
- Latar kamar (`LapisanBelakang` + `LapisanTengah`) diredupkan, dengan **cahaya merah
  di belakang tokoh** (radial gradient merah + sinar memancar + cincin).
- Tokoh Icul **besar sekitar separuh tinggi layar** (ep01: `x=540`, `y=1300`,
  `skala=1.42` → tinggi ±863 px tanpa ikon, ±963 px dengan ikon baterai; kaki ±1594),
  pose `kaget`, `mulut={0.8}`, `baterai={1}`, `mata`, `miring={-6}`, `bateraiKedip`.
- Judul **"BATERAI 1%"** sangat besar, kuning (`#FFD21F`), garis tepi hitam tebal
  (`#0B1020`, stroke 22–30, `paintOrder="stroke"`, `strokeLinejoin="round"`), miring
  **-4 derajat**, dengan bayangan offset gelap. Ep01: dua baris "BATERAI" (font 150)
  dan "1%" (font 286) dalam grup `translate(540 498) rotate(-4)`.
- Teks kecil **"Si Lowbat · Eps 1"** (ep01: pil gelap `#0B1020` opacity 0.78 di
  `y=268`, teks putih font 35 weight 800 letterSpacing 4).
- **Semua elemen penting di antara `y = 260` dan `y = 1600`** (label, judul, tokoh,
  ikon baterai, kaki, bayangan utama).
- Untuk episode baru: ganti nomor episode / teks teaser sesuai brief user, tetapi
  pertahankan aturan komposisi, palet, outline, dan rentang y yang sama kecuali
  diminta lain.

## Watermark (`src/Watermark.tsx`)

```tsx
<div style={{
  position: "absolute",
  left: 40,
  top: 160,
  width: 100,
  height: 100,
  borderRadius: "50%",
  overflow: "hidden",
  opacity: 0.7,
  pointerEvents: "none",
}}>
  <Img src={staticFile("logo-studio.png")}
       style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
</div>
```

- File: `public/logo-studio.png` (logo Studio Lowbat).
- Ukuran 100×100 px, dipotong bulat, opacity `0.7`, posisi kiri atas `(x=40, y=160)`.
- Dipasang di `Adegan.tsx` (baik di episode utama maupun penutup), **bukan** di dalam
  `Sampul.tsx` agar Still sampul tetap bersih.
