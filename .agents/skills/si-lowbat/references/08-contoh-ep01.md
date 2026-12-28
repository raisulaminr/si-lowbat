# 08 — Referensi Implementasi: Episode 1 (`ep01`)

Dokumen ini adalah **contoh nyata** penerapan aturan skill, bukan angka yang
harus di-hardcode untuk episode lain. Episode baru memakai aturannya sendiri
sesuai naskah, audio, dan brief user.

## Ringkasan episode

| Item | Nilai |
|---|---|
| ID komposisi | `ep01` |
| Still sampul | `sampul-ep01` |
| Jumlah shot | 19 (satu shot per baris `NASKAH`) |
| Durasi suara (`suara.frames`) | 1164 frame (38,8 detik) |
| Ekor CTA (`EKOR_SHOT18`) | 60 frame |
| Durasi konten (`DURASI_EPISODE`) | 1224 frame (40,8 detik) |
| Penutup (`DURASI_PENUTUP`) | 15 frame |
| Total `Composition` | 1239 frame (41,3 detik) |
| Resolusi / FPS | 1080×1920 / 30 fps |
| File episode | `src/episodes/ep01/{naskah.txt,naskah.ts,suara-data.json,sutradara.ts,Adegan.tsx,Hud.tsx,properti.tsx,Sampul.tsx}` |
| Aset | `public/ep01/suara.mp3`, `public/musik.mp3`, `public/efek.mp3`, `public/logo-studio.png` |

## Peta shot

`MULAI_SHOT` dihitung dari `Math.round(mulai * 30)`; batas akhir shot adalah
awal shot berikutnya, dan shot terakhir berakhir di `DURASI_EPISODE`.

| Shot | Mulai | Selesai | Durasi | Lokasi | Naskah | Aksi utama |
|---:|---:|---:|---:|---|---|---|
| 0 | 0 | 90 | 90 | kamar-icul | Lo punya *sepuluh* detik sebelum HP lo mati. | Panik di tempat; pose kaget → bingung → raih; keringat penuh |
| 1 | 90 | 160 | 70 | kamar-icul | Baterai gue tinggal *satu* persen. | Menunjukkan baterai, percaya diri, lalu lemas |
| 2 | 160 | 212 | 52 | lorong | Charger ada di kamar sebelah. | Mengintip, menunjuk ujung lorong, melangkah mantap |
| 3 | 212 | 286 | 74 | lorong | Jaraknya lima meter. | Lari cepat ke kanan; garis kecepatan + keringat |
| 4 | 286 | 393 | 107 | lorong | Rasanya *lima* *kilometer*. | Lari bolak-balik; lompat 2× tinggi + salto 360°; kamera ikut naik |
| 5 | 393 | 423 | 30 | kamar-icul | Gue matiin data. | Menekan tombol HP raksasa; layar meredup |
| 6 | 423 | 455 | 32 | kamar-icul | Gue turunin layar. | Mendorong layar HP turun sampai gelap; badan mengempis |
| 7 | 455 | 572 | 117 | kamar-icul | Gue bahkan berhenti *bernapas*. | Menahan napas; muka membiru, pipi menggembung, mulut terkunci |
| 8 | 572 | 606 | 34 | lorong | Lompat lewat cucian. | Lari, salto melewati gunung cucian, mendarat + debu |
| 9 | 606 | 695 | 89 | lorong | Guling lewat sandal. | Lari, berguling dua putaran melewati sandal, mendarat |
| 10 | 695 | 783 | 88 | lorong | Hindari *Mama* yang mau nyuruh ke warung. | Kaget, ngumpet gemetar, mengintip saat bayangan Mama lewat |
| 11 | 783 | 812 | 29 | kamar-sebelah | Charger dapet! | Melayang lambat meraih charger di stopkontak |
| 12 | 812 | 870 | 58 | kamar-sebelah | Colok! | Menancapkan charger, ledakan cahaya, kilat, getaran, pose menang |
| 13 | 870 | 906 | 36 | kamar-sebelah | Selamat! | Lompat kecil, pose menang; baterai tetap 1% merah |
| 14 | 906 | 999 | 93 | kamar-sebelah | Terus kenapa nggak ngisi? | Berhenti mendadak; pose menang → bingung |
| 15 | 999 | 1050 | 51 | kamar-sebelah | Oh. | Membeku; bingung → kaget sadar → lunglai |
| 16 | 1050 | 1098 | 48 | kamar-sebelah | *Listriknya* *mati*. | Lampu berkedip lalu gelap; hanya mata terlihat, jatuh tergeletak |
| 17 | 1098 | 1148 | 50 | kamar-sebelah | Lo pernah se-apes ini? | Tergeletak → bangun duduk → menatap penonton bingung |
| 18 | 1148 | 1224 | 76 | kamar-sebelah | Cerita di komen. | Muncul dari bawah layar, menunjuk bawah berulang selama ekor 60 frame |

- Total 19 shot; lokasi: `kamar-icul` shot 0,1,5,6,7 (5 shot); `lorong` shot
  2,3,4,8,9,10 (6 shot); `kamar-sebelah` shot 11–18 (8 shot).
- Frame 1224–1238 (15 frame) adalah penutup `Sampul` + `Watermark`.

## Keputusan produksi penting

1. **Baterai & kontinuitas listrik.** Mulai shot 12, baterai tetap **1% merah
   berkedip** (`bateraiKedip = true`) sampai akhir. Overlay hijau "100%" yang
   sempat ada di shot 12/13 dihapus karena listrik mati; jangan menampilkan status
   "terisi" yang bertentangan dengan cerita.
2. **Shot 4 — lompatan 2× + salto 360°.** Icul lari ke kanan (t 0–34), balik ke
   kiri (t 34–68), lalu ke kanan lagi. Pada `t >= 14`, `lompatan` dipacu
   `PACU_LOMPAT = 1.2`, `naik = lompatan.naik * 2`, dan `putar = 360 * halus(udara)`
   selama fase udara. Kamera mengikuti tinggi lompatan lewat `f.naik * 0.6` di
   `sutradara.ts`. Shot lain tidak ikut diubah.
3. **Shot 18 — ekor CTA 60 frame.** `EKOR_SHOT18 = 60` menambah durasi shot
   terakhir sehingga total konten 1224 frame. Subtitle terakhir
   ("Cerita di komen.") memanjang sampai 40,8 detik; baris lain dan audio tidak
   bergeser. Gerakan menunjuk ke bawah memakai `Math.sin((t - 4) / 7)` agar tetap
   hidup selama ekor.
4. **Kamera.** Dunia berada di dalam `<g transform={transformKamera}>` dengan tiga
   lapis latar; HUD, speed lines, teks komik, kilat, subtitle, watermark di luar
   kamera. Setiap shot punya `case` di `hitungKamera`, dengan gerak napas halus.
5. **Sampul.** `Sampul.tsx` memakai `LapisanBelakang` + `LapisanTengah` kamar,
   diredupkan, dengan cahaya merah besar + 18 sinar di belakang Icul. Icul
   `x=540, y=1300, skala=1.42` (kaki ±1594), pose `kaget`, `mulut 0.8`,
   `baterai 1`, `bateraiKedip`. Judul dua baris **BATERAI** (font 150) dan **1%**
   (font 286) kuning `#FFD21F`, outline `#0B1020` tebal, rotasi `-4°`; label pil
   **Si Lowbat · Eps 1** di `y=268`. Semua elemen penting di `y ≈ 260–1600`.
6. **Watermark.** `Watermark.tsx` memotong bulat `public/logo-studio.png`
   (100×100, radius 50%), opacity 0.7, posisi `left: 40, top: 160`; dipasang di
   `Adegan.tsx` (termasuk saat penutup), bukan di `Sampul.tsx` sehingga Still
   `sampul-ep01` tetap bersih.
7. **Penutup 15 frame.** `DURASI_PENUTUP = 15` diekspor dari `Sampul.tsx`. Di
   `Adegan.tsx`, `frame >= 1224` langsung mengembalikan `<Sampul />` +
   `<Watermark />`; `Root.tsx` memakai `durationInFrames={durasiEp01 + DURASI_PENUTUP}`
   = 1239 frame. Audio dan subtitle tidak bergeser.
8. **Efek.** `src/Efek.tsx` menyediakan `AudioEfek`, `GarisKecepatan`,
   `KepulanDebu`, `KeringatBeterbangan`, `TeksKomik`, `KilatPutih`,
   `hitungGetaran`; semua efek dunia berada di dalam grup kamera, efek layar
   (speed lines, teks komik, kilat) di luar kamera dan sebelum subtitle.
9. **Properti khas ep01** (`src/episodes/ep01/properti.tsx`): `PonselRaksasa`,
   `GunungCucian`, `SandalRaksasa`, `BayanganMama`, `LedakanCahaya`.

## Pelajaran yang digeneralisasi untuk episode berikutnya

- Satu baris naskah = satu shot; timing berasal dari `NASKAH`, bukan hardcode.
- Ekor CTA ditambahkan ke `DURASI_EPISODE` shot terakhir saja; subtitle terakhir
  dan gerakan tokoh diperpanjang tanpa menggeser timeline global.
- Efek cerita besar (salto, lompat tinggi, ledakan) dilakukan dengan memodifikasi
  parameter di `case` shot terkait (pengali `naik`, `putar`, `PACU`, kamera
  `f.naik`), bukan mengubah konstanta global `gerak.ts`.
- Kesalahan kontinuitas (baterai hijau saat listrik mati) diperbaiki dengan
  menghapus overlay yang bertentangan, bukan mengubah naskah/audio.
- Sampul dan penutup berbagi komponen `Sampul`; watermark ditempel di `Adegan`
  agar Still sampul tetap bersih.
- Folder episode lama tidak diubah saat menambah episode baru; `Root.tsx` hanya
  ditambah komposisi/still baru.

## Status implementasi

- Implementasi ep01 sudah lengkap dan terverifikasi (`npx tsc --noEmit`,
  `npx eslint src` bersih).
- Semua still uji sementara sudah dihapus.
- Perubahan belum di-commit (jangan commit tanpa diminta).
- **Episode 2 belum dimulai.** Tunggu brief dan penjelasan karakter baru dari user.
