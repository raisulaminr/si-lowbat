---
name: si-lowbat
description: Panduan lengkap membuat animasi serial Si Lowbat di Remotion (vertikal 1080x1920, 30 fps) — gaya visual, karakter Icul dan karakter baru, latar, kamera, efek, HUD, audio, subtitle, sampul, watermark, penutup, alur kerja episode baru, dan QA. Wajib dibaca sebelum membuat atau mengubah episode Si Lowbat.
---

# si-lowbat

Skill ini adalah sumber aturan untuk seluruh produksi serial animasi vertikal **Si Lowbat**.
Semua episode memakai kanvas **1080×1920**, **30 fps**, Remotion, dan gaya kartun komik
2D dengan garis tebal, warna biru malam + kuning hoodie + aksen merah/cyan.

Folder skill: `.opencode/skills/si-lowbat/`. ID skill: `si-lowbat`.
Semua path di skill ini relatif terhadap root proyek (`D:\Studio-Lowbat\05_produksi\si-lowbat`).

## WAJIB: tanyakan sebelum eksekusi

1. **Jangan mulai membuat episode baru (ep02, ep03, dst.) sebelum bertanya ke user.**
   Tanyakan dan tunggu jawaban untuk hal yang belum ada di brief:
   - naskah final dan file audio `public/epNN/suara.mp3` (atau lokasi asetnya),
   - daftar lokasi baru / perubahan lokasi,
   - **karakter baru**: nama, peran, deskripsi visual, ukuran relatif terhadap Icul,
     warna, ciri khas, ekspresi/gerak, ikon status, properti, dan apakah ikut di sampul,
   - durasi ekor/CTA, judul/isi sampul episode, dan efek khusus yang diminta.
2. **Karakter baru dijelaskan oleh user saat pembuatan animasi.** Jangan mengarang
   karakter, nama, desain, atau kepribadian baru. Setelah user menjelaskan, rangkum
   spesifikasinya, catat di `references/06-karakter-katalog.md`, baru buat komponennya.
3. Jika user meminta perubahan kecil pada episode yang sudah ada dan brief-nya sudah
   jelas, boleh langsung dikerjakan tanpa bertanya.
4. Sebelum mengubah komponen bersama (`src/Tokoh.tsx`, `src/latar/*`, `src/gerak.ts`,
   `src/pose.ts`, `src/Efek.tsx`, `src/Subtitle.tsx`, `src/Watermark.tsx`), pastikan
   perubahan kompatibel dengan episode yang sudah ada dan verifikasi ulang ep01.

## Peta file proyek

| Path                         | Isi                                                                                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/Root.tsx`               | Registrasi `Composition` `epNN` dan `Still` `sampul-epNN`                                                                                      |
| `src/episodes/epNN/`         | Semua file khusus episode: `naskah.txt`, `naskah.ts`, `suara-data.json`, `sutradara.ts`, `Adegan.tsx`, `Hud.tsx`, `properti.tsx`, `Sampul.tsx` |
| `src/Tokoh.tsx`              | Karakter utama Icul (SVG `<g>` world-space, props lengkap)                                                                                     |
| `src/pose.ts`                | Library pose sendi Icul + `campurPose`                                                                                                         |
| `src/gerak.ts`               | `siklusLari`, `lompatan`, konstanta durasi/tinggi lompat                                                                                       |
| `src/Subtitle.tsx`           | Subtitle otomatis dari `NASKAH`                                                                                                                |
| `src/Efek.tsx`               | Speed lines, debu, keringat, teks komik, kilat putih, getaran, `AudioEfek`                                                                     |
| `src/Watermark.tsx`          | Logo studio bulat 100px, opacity 0.7, di (40, 160)                                                                                             |
| `src/latar/`                 | Latar 3 lapis per lokasi: `Kamar.tsx`, `Lorong.tsx`, `KamarSebelah.tsx`                                                                        |
| `src/warna.ts`               | Palet bersama: `BIRU_TUA`, `BIRU_TUA_TERANG`, `KUNING_HOODIE`, `PUTIH`                                                                         |
| `public/epNN/suara.mp3`      | Narasi episode                                                                                                                                 |
| `public/musik.mp3`           | Musik latar bersama (volume 0.12)                                                                                                              |
| `public/efek.mp3`            | Efek suara bersama (volume 0.5, 20 frame per shot)                                                                                             |
| `public/logo-studio.png`     | Logo watermark                                                                                                                                 |
| `scripts/analisis-suara.mjs` | Analisis amplitudo suara → `suara-data.json`                                                                                                   |
| `scripts/buat-subtitle.mjs`  | Pecah `naskah.txt` + energi suara → `naskah.ts`                                                                                                |

## Aturan inti (non-negotiable)

- **Frame-driven & deterministik.** Semua animasi dihitung dari `useCurrentFrame()`,
  `interpolate`, `spring`, `Easing`. Dilarang CSS `animation`/`transition`, `Date.now()`,
  timer, atau `Math.random()` (gunakan pola `index`/`mod`/`Math.sin` untuk variasi).
- **Tanpa package tambahan.** Gunakan hanya dependensi yang sudah ada (Remotion 4.0.551,
  `@remotion/media`, React 19, TypeScript). Jangan menambah library animasi/ikon.
- **Satu episode satu folder** `src/episodes/epNN/`; daftarkan di `Root.tsx` sebagai
  `Composition` `epNN` dan `Still` `sampul-epNN`.
- **Font global:** `'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif`.
  Teks HUD/komik/judul memakai weight 800–900; subtitle weight 700.
- **Warna utama:** `BIRU_TUA #0B1F3F`, `BIRU_TUA_TERANG #15386B`,
  `KUNING_HOODIE #FFC83D`, `PUTIH #FFFFFF`. Aksen: merah `#EF4444` (lowbat),
  cyan `#38BDF8/#22D3EE`, kuning highlight `#FACC15/#FFD21F`, oranye `#FB923C`.
- **Lantai & kaki:** `LANTAI_Y = 1300` adalah batas telapak kaki di koordinat dunia.
  Hitung posisi pinggul dengan `tapak(pose, gepeng, naik)` agar kaki terendah tidak
  melewati `y = 1300`. Pengecualian hanya gerak khusus yang dihitung eksplisit
  (`yPaksa` saat berguling/tergeletak) dan tetap tidak boleh menutupi subtitle.
- **Area subtitle:** `<Subtitle>` berada di `top: 1380`, dirender paling atas (di atas
  dunia, HUD, efek, kilat; watermark boleh di atasnya karena di pojok kiri atas).
  Tidak boleh ada teks komik, HUD, properti, atau efek yang menutupi area subtitle.
  `KilatPutih` dan teks komik selalu dirender **sebelum** `<Subtitle>`.
- **Satu shot = satu baris naskah** (`NASKAH[i]`), dengan `mulai`/`selesai` dalam detik
  dan `MULAI_SHOT = NASKAH.map(([mulai]) => Math.round(mulai * FPS))`.
- **Audio tidak boleh bergeser.** `suara.mp3` diputar penuh; `musik.mp3` volume `0.12`;
  `efek.mp3` volume `0.5` selama `20` frame di awal tiap shot lewat `Sequence`
  (`AudioEfek mulaiShot={MULAI_SHOT}`). Ekor cerita atau penutup tidak boleh
  menggeser timing audio/subtitle.
- **Penutup 15 frame:** `DURASI_PENUTUP = 15` (di `Sampul.tsx`); mulai frame
  `DURASI_EPISODE` tampilkan `<Sampul />` + `<Watermark />`; durasi `Composition` di
  `Root.tsx` = `durasiEpNN + DURASI_PENUTUP`.
- **Watermark:** `public/logo-studio.png`, dibungkus bulat 100×100 px, opacity `0.7`,
  posisi `left: 40`, `top: 160`; dipasang di `Adegan.tsx` (bukan di dalam `Sampul`).
- **Kamera hanya menggerakkan dunia.** HUD, teks komik, speed lines, flash, subtitle,
  dan watermark berada di luar transform kamera.
- **Kebersihan akhir:** `npx tsc --noEmit` dan `npx eslint src` harus bersih; still uji
  `out/cek-*.png` dihapus setelah verifikasi. Jangan commit kecuali diminta.

## Alur kerja episode baru (ringkas)

1. **Tanya user dulu** (lihat bagian WAJIB di atas) dan tunggu jawaban.
2. Baca referensi yang relevan (lihat tabel di bawah).
3. Siapkan aset: `public/epNN/suara.mp3`, `src/episodes/epNN/naskah.txt`. Jalankan
   `node scripts/analisis-suara.mjs epNN` lalu `node scripts/buat-subtitle.mjs epNN`;
   periksa hasil `naskah.ts` terhadap audio.
4. Buat `sutradara.ts` (`MULAI_SHOT`, `BATAS_SHOT`, `LOKASI_SHOT`, `hitungKamera`,
   ekor bila perlu), `Adegan.tsx` (satu `switch(shot)`), `Hud.tsx`, `properti.tsx`,
   `Sampul.tsx`; tambahkan latar/karakter baru bila dijelaskan user.
5. Daftarkan `Composition epNN` dan `Still sampul-epNN` di `Root.tsx` dengan durasi
   `durasiEpNN + DURASI_PENUTUP`.
6. Implementasi bertahap per shot, lalu QA dengan still di tiap shot dan momen penting.
7. Jalankan `npx tsc --noEmit` dan `npx eslint src`, bersihkan file uji, laporkan.

## Referensi (baca sesuai kebutuhan)

| File                                      | Kapan dibaca                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| `references/01-gaya-visual.md`            | Menentukan palet, tipografi, garis, layout, HUD, komik, sampul                |
| `references/02-arsitektur-remotion.md`    | Menyusun struktur file, Root, Adegan, layer, dan komponen bersama             |
| `references/03-karakter-dan-gerak.md`     | Menganimasikan Icul, pose, lari, lompat, grounding, menambah karakter baru    |
| `references/04-kamera-latar-efek.md`      | Membuat latar, kamera per shot, getaran, dan efek                             |
| `references/05-audio-subtitle-penutup.md` | Audio, naskah/subtitle, ekor CTA, sampul, watermark, penutup                  |
| `references/06-karakter-katalog.md`       | Catatan karakter: Icul + template karakter baru yang dijelaskan user          |
| `references/07-qa-dan-render.md`          | Sebelum menyatakan selesai: perintah render still, checklist QA, jebakan umum |
| `references/08-contoh-ep01.md`            | Referensi implementasi episode 1 (19 shot, frame, lokasi, keputusan gaya)     |
