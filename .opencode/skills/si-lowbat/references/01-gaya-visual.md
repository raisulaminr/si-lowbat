# 01 — Gaya Visual Si Lowbat

## Identitas serial

- Animasi komedi vertikal 9:16, **1080×1920**, **30 fps**.
- Cerita: Icul, karakter baterai 1% yang panik dan kocak mengejar charger.
- Gaya: kartun komik 2D flat, **garis luar tebal putih** untuk tokoh, bentuk bulat
  sederhana, ekspresi berlebihan (kaget, panik, lemas, menang), gerak *squash & stretch*,
  kamera selalu hidup, efek komik eksplisit (teks "WUSH!", "BRUK!", "CETEK!", garis
  kecepatan, debu, keringat, kilat putih, getaran layar).
- Bahasa teks & komentar kode: **Indonesia** (identifier campuran Indonesia seperti
  `Adegan`, `Tokoh`, `tapak`, `naik`, `gepeng`, `hadap`, `putar`, `mulut`, `kaget`).
- Nada: komedi cepat, *deadpan* di akhir, cocok untuk konten pendek; akhiri episode
  dengan ajakan komentar.

## Palet warna

| Nama | Hex | Pemakaian |
|---|---|---|
| `BIRU_TUA` | `#0B1F3F` | Latar malam, wajah/isi kepala Icul, bayangan, latar halaman |
| `BIRU_TUA_TERANG` | `#15386B` | Gradasi dinding/latar |
| `KUNING_HOODIE` | `#FFC83D` | Hoodie Icul, aksen HUD judul, highlight |
| `PUTIH` | `#FFFFFF` | Garis tubuh Icul, teks utama, outline properti |
| Merah lowbat | `#EF4444` / `#B91C1C` | Baterai 1%, kedip lowbat, cahaya merah sampul |
| Merah muda terang | `#FCA5A5` / `#FEE2E2` | Glow/inti cahaya merah sampul |
| Cyan aksen | `#38BDF8` / `#22D3EE` / `#BAE6FD` | Sandal, keringat, garis kecepatan, highlight sejuk |
| Kuning highlight | `#FACC15` / `#FDE047` / `#FFD21F` | Kata yang ditekankan di subtitle, teks komik, judul sampul |
| Oranye komik | `#FB923C` / `#FDBA74` | Badge "5 KM", teks "BRUK!" |
| Gelap overlay | `#020617` / `#0B1020` | Blackout listrik, outline teks, bayangan |
| Hijau (jarang) | `#4ADE80` | Hanya untuk status positif yang memang benar-benar terjadi; jangan dipakai untuk 100% saat cerita bilang listrik mati |

Aturan warna:
- Latar selalu bernuansa biru dingin gelap; Icul selalu kuning hangat sebagai fokus.
- Merah = bahaya/lowbat/panik; cyan = gerak/dingin/keringat; kuning = perhatian/komik.
- Outline teks/judul selalu gelap (`#0B1020`, `#0F172A`, `#000000`) dengan
  `paintOrder="stroke"` dan `strokeLinejoin="round"`.

## Tipografi

Font global di semua file:

```ts
const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";
```

| Elemen | Ukuran | Gaya |
|---|---|---|
| Label atas episode (`EPISODE 1`) | 25 px | weight 800, letterSpacing 10, `KUNING_HOODIE`, text shadow gelap |
| Judul serial (`SI LOWBAT`) | 70 px | weight 900, letterSpacing 4, putih, text shadow tebal |
| Badge HUD besar (angka/status) | 130–260 px | weight 900, warna kontras, shadow keras offset |
| Subtitle | 68 px | weight 700, lineHeight 1.2, putih, text shadow hitam multi-lapis |
| Teks komik | 112 px default (bisa 95–130) | weight 900, isi kuning/cyan/oranye, outline hitam 20 px |
| Judul sampul | 150–300 px | weight 900, kuning `#FFD21F`, outline hitam 22–30 px, miring `-4°` |
| Label kecil sampul | 35 px | weight 800, letterSpacing 4, putih |

Semua teks besar memakai bayangan keras (offset `0 4px 0 #000` atau `0 10px 0 ...`)
atau stroke tebal; hindari teks tipis tanpa outline di atas latar ramai.

## Gaya garis & bentuk

- Tokoh Icul: garis luar **putih** sangat tebal, ujung bulat (`strokeLinecap="round"`,
  `strokeLinejoin="round"`). Angka acuan: `GARIS_BADAN=16`, `GARIS_KEPALA=14`,
  `GARIS_HOODIE=12`.
- Proporsi chibi: kepala bulat besar (radius lokal ±95), badan hoodie kotak membulat,
  lengan & kaki berupa garis tebal 16, tanpa jari/telapak detail (kecuali aksesori).
- Properti dunia: bentuk flat dengan outline putih/terang konsisten, sederhana, mudah
  dibaca dalam 1 frame bahkan saat kamera zoom/bergerak.
- Ekspresi wajah: mata oval putih besar + pupil gelap; mulut ellipse yang membuka
  mengikuti suara; pipi bisa menggembung; wajah bisa membiru saat menahan napas;
  mata bisa membelalak (`panik`).
- Gerak: `gepeng` (squash-stretch) menjaga volume; lompat memakai parabola
  `4H·u·(1-u)`; pendaratan memakai `spring` dengan damping tinggi; gerakan sekunder
  (keringat, debu, rambut/antena) selalu ada saat aksi besar.

## Zona layout 1080×1920

- **Judul HUD atas:** `top: 54` (label + `SI LOWBAT`), tinggi sampai ±174.
- **Badge HUD shot:** `top` sekitar `184–226`; area ±184–430. Harus tidak menabrak
  ikon baterai Icul atau tokoh saat kamera dekat; bila perlu perkecil font/geser.
- **Panggung dunia:** lantai maya `LANTAI_Y = 1300`. Tokoh berdiri dengan kaki
  terendah ≤ 1300; properti dunia diletakkan di sekitar lantai.
- **Area subtitle:** `top: 1380`, tinggi ±82–160 px, lebar maksimal 984, padding
  kiri-kanan 48. **Zona terlarang** untuk HUD/efek/teks komik/properti.
- **Lantai bawah subtitle:** `y > 1500` boleh berisi lantai/latar, bukan elemen penting.
- **Watermark:** (40, 160) 100×100 px, di atas semua layer.
- **Sampul:** semua elemen penting di antara `y = 260` dan `y = 1600`; judul atas,
  tokoh besar ± separuh tinggi layar dengan kaki ±1594, ruang bawah untuk bayangan.

## HUD (di luar kamera)

- HUD terdiri dari `HudTeks` (HTML `absolute`, di luar SVG) dan `HudSvg` (SVG di
  luar grup kamera). Keduanya tidak ikut zoom/getar/miring kamera.
- Judul serial selalu tampil di atas; `judulOpasitas` menurun saat adegan gelap.
- Badge per shot: hitung mundur, kartu status, papan jarak ("5 M" berubah "5 KM"),
  bar napas, "MAMA!", lencana 100% (hanya saat benar-benar terisi), tanda tanya,
  konfeti, panah komentar. Gaya: tebal, jenaka, memakai `spring` untuk pop, rotasi
  kecil `Math.sin`.
- HUD tidak boleh menutupi subtitle dan tidak boleh menutupi bagian penting wajah
  atau ikon baterai tokoh.

## Teks komik & efek

- Teks komik memakai komponen `TeksKomik` (screen-space, di dalam `<svg>` utama,
  dirender setelah `HudSvg`, sebelum HUD teks & subtitle):
  - default kuning `#FDE047`, shadow `#7C2D12`, outline `#0F172A` 20 px;
  - pop `spring` (damping 8, stiffness 260, mass 0.5), goyang pelan, memudar 6 frame
    terakhir, ada 12 garis aksi ledakan di belakang teks;
  - warna per makna: `WUSH!` cyan `#7DD3FC`, `BRUK!` oranye `#FDBA74`,
    `CETEK!` kuning `#FDE047`.
- Posisi teks komik harus di `y < 1300` agar tidak menutupi subtitle.
- Garis kecepatan (`GarisKecepatan`) adalah layer screen-space full-screen di luar
  kamera, di bawah HUD/subtitle.
- Kilat putih (`KilatPutih`) adalah overlay `AbsoluteFill` sebelum subtitle; tidak
  pernah menutupi subtitle karena subtitle dirender setelahnya.
- Getaran layar (`hitungGetaran`) hanya diterapkan pada transform kamera dunia.

## Gaya sampul (cover) & watermark

- Sampul: latar kamar (LapisanBelakang + LapisanTengah) diredupkan, cahaya merah
  besar + sinar memancar di belakang Icul, Icul besar pose `kaget`, `mulut 0.8`,
  `baterai 1`, judul **BATERAI 1%** kuning sangat besar dengan garis tepi hitam tebal
  dan rotasi `-4°`, label kecil **Si Lowbat · Eps 1**, semua elemen penting di
  `y = 260–1600`.
- Watermark: logo bulat 100 px, opacity 0.7, pojok kiri atas `(40, 160)`. Tidak
  boleh mengubah warna/logo; jangan menaruhnya di dalam komponen `Sampul` (tetapi
  pasang di `Adegan` agar tampil di episode dan penutup).

## Konsistensi cerita (continuity)

- Status baterai mengikuti alur cerita. Di ep01, setelah listrik mati baterai tetap
  **1% merah berkedip** sampai akhir; overlay hijau "100%" dihapus.
- Jangan menampilkan elemen yang bertentangan dengan naskah (mis. "DAYA TERISI"
  saat listrik mati).
- Emosi dan pose harus sinkron dengan subtitle dan suara (`mulut = amp[frame]`).
