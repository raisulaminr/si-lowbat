# 06 — Katalog Karakter Si Lowbat

Dokumen ini mencatat karakter yang **sudah dijelaskan user**. Jangan mengarang
karakter baru di sini. Setiap karakter baru yang dijelaskan saat produksi episode
harus ditambahkan sebagai entri baru (entri lama tidak dihapus).

## Status katalog

| Karakter | Status | Debut | Komponen |
|---|---|---|---|
| Icul | Karakter utama, desain final | ep01 | `src/Tokoh.tsx` (pose di `src/pose.ts`, gerak di `src/gerak.ts`) |
| Mama | Desain final dijelaskan user untuk ep02 | ep01 (bayangan), ep02 (tampil penuh) | `src/karakter/Mama.tsx` (siluet ep01 tetap `BayanganMama` di `src/episodes/ep01/properti.tsx`) |
| Karakter lain | Belum ada | — | Menunggu penjelasan user saat episode baru |

> Catatan: **Mama** di ep01 hanya muncul sebagai `BayanganMama` (siluet raksasa
> yang melintas di lorong). Siluet itu bukan desain penuh Mama. Desain final Mama
> untuk ep02 dijelaskan user dan dicatat di entri **Mama** di bawah; karakter lain
> tetap belum boleh dikarang.

---

## Icul

### Identitas
- **Nama:** Icul
- **Peran:** Karakter utama; anak berkepala biru tua dengan hoodie kuning dan
  ikon baterai di atas kepala. Selalu kehabisan baterai dan panik mengejar charger.
- **Debut:** ep01, shot 0.
- **Sifat/nada:** panik, ekspresif, komedi berlebihan, *deadpan* saat menyadari
  kesalahannya.

### Desain visual
- **Kepala:** bulat besar, isi/wajah `BIRU_TUA #0B1F3F`, outlined putih tebal.
- **Hoodie:** `KUNING_HOODIE #FFC83D`, bentuk kotak membulat, outlined putih,
  tali dan kantung depan putih.
- **Anggota badan:** lengan dan kaki berupa garis putih tebal (`strokeWidth 16`,
  ujung bulat), tanpa jari/telapak detail.
- **Mata:** oval putih besar dengan pupil gelap; bisa membelalak (`panik`).
- **Mulut:** ellipse gelap yang membuka mengikuti suara (`mulut` 0..1).
- **Ikon status:** baterai di atas kepala, pusat lokal `(0, -453)`, kotak 96×48
  outlined putih 8 px + kutub positif. Warna isi:
  - `<= 10%` atau `bateraiKedip`: merah `#EF4444` (berkedip tiap 8 frame saat
    `bateraiKedip`),
  - normal: gradasi `interpolateColors` merah → kuning → hijau (`0 → 45 → 100`).
- **Proporsi & anchor:** `(x, y)` adalah **pinggul**. Detail ukuran lokal ada di
  `03-karakter-dan-gerak.md`.

### Ekspresi & gerak khas
- Mulut mengikuti amplitudo suara frame tersebut (`amp[frame]`), kecuali dikunci
  untuk cerita (mis. `tahanNapas` mulut `0.05`, `kaget` mulut `0.8`).
- Kedip alami: `frame % 90 >= 4` (melek), 4 frame pertama tiap 90 frame terpejam.
- Lengan bicara memakai `hitungEnvelope(frame, amp)` + campuran `santai1`/`santai2`.
- Kepala miring halus `Math.sin(frame / 12) * 3`.
- Pose khas: `kaget`, `panik` (mata membelalak), `membiru` + `pipi` menggembung
  saat menahan napas, `lemas`, `tergeletak`, `menang`, `tunjukBawah` untuk CTA.
- Gerak besar selalu disertai *squash & stretch* (`gepeng`), keringat, debu, atau
  garis kecepatan.

### Kontinuitas penting
- Di ep01 baterai tetap **1% merah berkedip** setelah listrik mati; jangan
  menampilkan 100% hijau sebelum cerita benar-benar mengisi daya.
- Ikon baterai boleh disembunyikan (`tampilBaterai={false}`) saat salto/guling
  atau saat gelap.

### Sampul
- Di ep01: Icul besar pose `kaget`, `skala 1.42`, `baterai 1`, `bateraiKedip`,
  `mulut 0.8`, berada di tengah dengan kaki sekitar `y = 1594`.

---

## Mama

### Identitas
- **Nama:** Mama
- **Peran dalam cerita:** Ibu Icul; pemilik gelas kaca berlabel **“PUNYA MAMA”**
  dan pemilik HP yang dipakai Icul untuk misi “Tarik Pesan”. Galak saat kesal,
  menjadi sumber komedi di ep02.
- **Debut:** ep01 (hanya siluet `BayanganMama`), tampil penuh di ep02.
- **Kepribadian/nada:** tegas; ekspresi bingung, membaca chat dengan saksama,
  lalu meledak marah saat membaca pesan Icul. (Tidak ada detail kepribadian lain
  yang dijelaskan user; jangan dikarang di luar brief.)

### Desain visual (dari penjelasan user)
- **Bentuk kepala/badan:** tokoh *stickman* dengan ketebalan garis sama seperti
  Icul (`GARIS_BADAN = 16`), tinggi sekitar **0,85× tinggi Icul**; sol sepatu/
  sandal selalu di `LANTAI_Y = 1300`.
- **Pakaian/aksesori:**
  - **Hijab pink `#F9A8D4`** menutup kepala dan bahu, siluet jelas dan berbeda
    dari Icul.
  - **Daster ungu longgar `#8B5CF6`**.
  - **Sandal rumah** (sandal tertutup, bukan sandal jepit).
  - **Kacamata bulat berframe putih**; lensa memantulkan cahaya senter di adegan
    gelap.
- **Warna utama & aksen:** pink hijab `#F9A8D4`, ungu daster `#8B5CF6`, outline
  putih tebal seperti tokoh serial, aksen cyan untuk garis tepi/kacamata di
  suasana gelap.
- **Gaya outline:** garis putih tebal, ujung bulat, bentuk flat kartun komik 2D;
  ketebalan sama dengan Icul.
- **Tinggi/proporsi relatif terhadap Icul:** ±0,85× tinggi Icul; titik referensi
  komponen di **telapak/sol** `(x, y)` agar sol tetap di lantai saat `skala`
  berubah.
- **Ciri khas yang wajib terlihat:** hijab pink menutup kepala–bahu, daster ungu
  longgar, kacamata bulat putih, sandal rumah, ikon status **“SABAR”**.
- **Ikon/status di atas kepala:** bar **“SABAR”** bergaya baterai. Level 100%
  = santai; turun bertahap saat membaca chat; **0% merah** saat “RAISUL!”.
  Posisi di atas kepala secara lokal; tidak boleh menutupi area subtitle
  (`top: 1380`).
- **Properti yang dibawa/dipakai:** HP Mama (kadang dipakai sebagai senter),
  HP Icul, gelas “PUNYA MAMA”. Chat/menu yang dibaca adalah UI orisinal, bukan
  tiruan merek asli.

### Ekspresi, pose & gerak khas
- **Bingung:** satu alis terangkat, kepala miring, kacamata sedikit turun,
  tanda **“?”** di dekat kepala.
- **Membaca chat:** mata menyipit, HP dijauhkan dari wajah, mulut bergerak pelan
  mengikuti suara/bacaan.
- **Marah:** alis menukik tajam, lensa kacamata berkilat putih, mulut terbuka
  lebar, urat/vein komik muncul, badan membesar sekitar **1,15×**, kamera
  bergetar.
- **Pose/gestur khas:** berdiri, berjalan, membaca HP dengan tangan terulur,
  marah akimbo/ledakan.
- **Cara bergerak:** frame-driven; komponen menerima `pose` (library `Pose`),
  `mulut`, `ekspresi`, `sabar`, `kilauKacamata`, `miring`, `putar`, `hadap`,
  `gepeng`, `naik`.
- **Sinkron mulut/suara:** mulut mengikuti state/suara; baris 07, 08, dan 13
  adalah suara Mama. **Baris 12 adalah suara Icul** (koreksi user): Mama membaca
  pesan Icul tanpa lip-sync mengikuti suara Icul.

### Penempatan produksi
- **Lokasi/komponen:** `src/karakter/Mama.tsx` (karakter lintas episode).
  Ekspor: `Mama`, `EkspresiMama` (`diam` | `bingung` | `membaca` | `marah`),
  `POSE_MAMA` (`diam`, `bingung`, `baca`, `marah`, `jalan1`, `jalan2`),
  `posisiTanganMama(pose, sisi, skala, hadap)` untuk menaruh HP di tangan,
  `tapakMama(pose, gepeng, skala)` untuk menghitung `y` agar sol tetap di
  `LANTAI_Y` (pakai skala efektif `1,15×` untuk `ekspresi="marah"`), serta
  `MAMA_TINGGI`, `MAMA_GARIS`, `MAMA_LANTAI_Y`.
- **Anchor koordinat lokal:** `(x, y)` = titik tengah sol; default `(540, 1300)`;
  badan memanjang ke atas (tinggi ±520 unit lokal, ikon SABAR sampai ±642).
  `ekspresi="marah"` otomatis memperbesar badan 1,15× terhadap titik sol;
  `tampilSabar={false}` menyembunyikan ikon SABAR bila ruang di atas kepala
  sempit (mis. di sampul).
- **Layer:** di dalam grup kamera; urutan di belakang/depan Icul sesuai shot
  (mis. di belakang Icul saat mengendap di shot 17, di depan saat membaca/marah).
- **Shot yang muncul:** ep02 shot 09 (Mama lewat dengan senter HP), 10 (taruh HP
  di meja lalu pergi), 17 (di belakang Icul mengambil HP), 18 (membaca chat),
  19 (meledak “RAISUL!”), 20 (reaksi); ikut **sampul ep02** di belakang/samping
  Icul dengan wajah marah dan terlihat jelas.
- **Muncul di sampul?** Ya. Di belakang/samping Icul, wajah marah jelas terlihat;
  status SABAR 0% merah boleh ditampilkan bila tidak menutupi elemen penting
  (semua elemen penting di `y = 260–1600`).
- **File suara/animasi khusus:** tidak ada file suara terpisah; suara Mama ada di
  `icul-mama.wav` (baris 07, 08, 13).
- **Catatan kontinuitas:**
  - **Hijab hanya desain karakter, bukan bahan lelucon.**
  - Gelas “PUNYA MAMA” adalah gelas kesayangan Mama; pecahnya memicu konflik.
  - Status SABAR: 100% santai → turun saat membaca chat → 0% merah saat
    “RAISUL!”.
  - Di adegan gelap, kacamata memantulkan cahaya senter; jangan mengubah frame
    kacamata putih menjadi warna lain.
  - Garis tubuh tetap putih tebal; aksen cyan hanya untuk keterbacaan latar
    gelap/pantulan lensa.

---

## Template entri karakter baru

Salin template ini ke bagian bawah saat user menjelaskan karakter baru. Isi hanya
berdasarkan penjelasan user; tulis `belum dijelaskan` untuk bagian yang belum ada
dan tanyakan bila perlu sebelum implementasi.

```markdown
## [Nama Karakter]

### Identitas
- **Nama:** ...
- **Peran dalam cerita:** ...
- **Debut:** epNN, shot ...
- **Kepribadian/nada:** ...

### Desain visual (dari penjelasan user)
- **Bentuk kepala/badan:** ...
- **Pakaian/aksesori:** ...
- **Warna utama & aksen:** ...
- **Gaya outline:** ...
- **Tinggi/proporsi relatif terhadap Icul:** ... (mis. 1,2× tinggi Icul; kepala
  setinggi pinggang Icul)
- **Ciri khas yang wajib terlihat:** ...
- **Ikon/status di atas kepala:** ... (ada/tidak, bentuk, warna, aturan berubah)
- **Properti yang dibawa:** ...

### Ekspresi, pose & gerak khas
- **Ekspresi utama:** ...
- **Pose/gestur khas:** ...
- **Cara bergerak:** ... (jalan/lari/melayang; apakah butuh pose library sendiri)
- **Sinkron mulut/suara:** ... (pakai `amp[frame]` atau tanpa animasi mulut)

### Penempatan produksi
- **Lokasi/komponen:** `src/episodes/epNN/karakter.tsx` (satu episode) atau
  `src/karakter/NamaKarakter.tsx` (lintas episode)
- **Anchor koordinat lokal:** ...
- **Layer:** di belakang/depan Icul; di belakang/depan lapis depan latar
- **Shot yang muncul:** ...
- **Muncul di sampul?** ... (pose, skala, posisi)
- **File suara/animasi khusus:** ...
- **Catatan kontinuitas:** ...
```

## Checklist sebelum membuat karakter baru

1. [ ] User sudah menjelaskan karakter (nama, peran, visual, warna, ukuran,
       ekspresi/gerak, ikon, properti, sampul).
2. [ ] Bagian yang ambigu sudah ditanyakan; tidak ada detail yang dikarang.
3. [ ] Entri sudah dicatat di katalog ini.
4. [ ] Komponen dibuat sebagai `<g>` SVG world-space dengan props posisi/skala/state.
5. [ ] Bayangan lantai ditambahkan di `Adegan.tsx` (bila berdiri di lantai).
6. [ ] Layer dan shot sudah diatur; gerakan frame-driven tanpa CSS animation/random.
7. [ ] Still verifikasi shot kemunculan (dan sampul bila ikut) sudah dicek.
8. [ ] `npx tsc --noEmit` dan `npx eslint src` bersih; ep01 tetap aman.
