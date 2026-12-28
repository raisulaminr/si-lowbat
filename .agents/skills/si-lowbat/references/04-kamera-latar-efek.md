# 04 — Latar, Kamera & Efek

## Latar (`src/latar/`)

Tersedia beberapa lokasi, masing-masing 3 lapis (`Belakang`, `Tengah`, `Depan`) yang
digambar sebagai grup SVG world-space di dalam `<g transform={transformKamera}>`:

| File | Ekspor | Kecepatan lapis | Ciri |
|---|---|---|---|
| `Kamar.tsx` | `LapisanBelakang`, `LapisanTengah`, `LapisanDepan` (+ `Kamar` utuh) | `KECEPATAN_LAPIS` 0.3 / 0.6 / 1 | Kamar Icul: biru dingin, jendela malam, pintu, kasur, lampu, keranjang cucian, sandal. Prop `gelap` 0..1 (ep02) meredupkan latar + garis tepi cyan |
| `PintuKamar.tsx` | `PintuKamarBelakang`, `PintuKamarTengah`, `PintuKamarDepan` (+ `PintuKamar` utuh) | `KECEPATAN_PINTU_KAMAR` 0.3 / 0.6 / 1 | Pintu kamar Icul ep02: dinding malam, pintu dengan stiker petir, hiasan baterai, saklar, permadani, pot & sandal depan di bawah area subtitle |
| `Lorong.tsx` | `LorongBelakang`, `LorongTengah`, `LorongDepan` | `KECEPATAN_LORONG` 0.3 / 0.6 / 1 | Lorong panjang perspektif, pintu-pintu, pilar depan (ramping), lampu |
| `KamarSebelah.tsx` | `KamarSebelahBelakang`, `KamarSebelahTengah`, `KamarSebelahDepan` | `KECEPATAN_KAMAR_SEBELAH` 0.3 / 0.6 / 1 | Kamar sebelah: palet ungu hangat, stopkontak/charger, karpet |
| `RuangTengah.tsx` | `RuangTengahBelakang`, `RuangTengahTengah`, `RuangTengahDepan` (+ `RuangTengah` utuh, `TITIK_RUANG_TENGAH`, `LapisRuangTengahProps`) | `KECEPATAN_RUANG_TENGAH` 0.3 / 0.6 / 1 | Ruang tengah ep02: jendela + tirai merah, jemuran, sofa, meja, saklar (`saklarX: 948`), TV/kulkas; prop `nyala` 0..1 & `saklar` |

Aturan latar:
- Tiap lapis menerima prop `geser` (piksel dunia) dan menambah goyangan kamera dari
  `useCurrentFrame` sendiri; jangan menambahkan CSS animation.
- Mode gelap latar ep02 memakai prop `gelap` 0..1 (bukan CSS filter): redupkan latar
  dengan overlay `#020617` dan tambahkan garis tepi cyan `#22D3EE` agar terbaca di layar kecil.
- Lapis belakang + tengah digambar **sebelum** bayangan/tokoh; lapis depan digambar
  **setelah** tokoh dan efek dunia (kecuali efek yang memang di depan).
- Koordinat dunia 1080×1920; lantai utama di sekitar `y = 1260–1300`; kamar
  sebelah memakai lantai/karpet setara; properti dunia diletakkan di lantai.
- Menambah lokasi baru: buat file di `src/latar/`, ekspor 3 lapis + konstanta
  kecepatan, tambahkan nilai baru di `type Lokasi` dan `LOKASI_SHOT` (`sutradara.ts`),
  lalu blok render di `Adegan.tsx`. Lapis depan jangan menutupi subtitle/HUD.

## Kamera (`hitungKamera` di `sutradara.ts`)

```ts
export type Kamera = {
  zoom: number;   // 1 = seluruh dunia 1080x1920 pas; >1 mendekat
  x: number;      // titik dunia X yang diletakkan di tengah layar
  y: number;      // titik dunia Y yang diletakkan di tengah layar
  rot: number;    // kemiringan kamera (derajat)
  layarY: number; // posisi Y layar untuk titik fokus kamera
};
```

Transform di `Adegan.tsx`:

```ts
const transformKamera = `translate(${540 + getaran.x} ${kamera.layarY + getaran.y}) rotate(${kamera.rot + getaran.rot}) scale(${kamera.zoom}) translate(${-kamera.x} ${-kamera.y})`;
```

Prinsip kamera:
- **Selalu bergerak halus:** `napasKamera(t, frame)` => `x ±7`, `y ±5`, `rot ±0.6°`,
  `zoom ±0.012`. Tambahkan `napas` di semua `case`.
- Fokus utama: wajah/mata Icul (`f.faceX/faceY/mataX/mataY` dihitung dari posisi
  pinggul + `putar` + `KEPALA_ABOVE_ROOT`) atau aksi shot (properti, lompatan).
- `zoom` umumnya 1.05–1.7; close-up wajah 2.2–2.7; `layarY` ~805–1000.
- Goyangan/miring kecil: `Math.sin(t / 7–13) * ...`; jangan membuat penonton mual.
- Lompatan: kamera ikut naik `y = baseY - f.naik * faktor` (lihat `03-karakter-dan-gerak.md`)
  agar tokoh tidak menabrak HUD atas; puncak lompatan tetap di tengah layar.
- Shot benturan: `guncang = t >= mulai ? Math.exp(-(t - mulai) / 6) : 0` atau pakai
  `hitungGetaran(t, benturan)` untuk getaran teredam berbasis daftar benturan.
- `hitungGetaran` hanya menggerakkan kamera dunia; HUD/teks komik/kilat/subtitle/
  watermark tidak ikut bergetar.
- Perpindahan shot bisa keras (cut) atau disambung dengan zoom/geser cepat; tiap
  shot tetap punya gerak internal yang jelas.

Contoh pola camera ep01:
- Shot 0: zoom cepat dari ikon baterai di atas kepala ke wajah panik (3.45 → 2.46).
- Shot 1: mulai dari ikon baterai lalu mundur mengikuti Icul (2.2 → 1.5).
- Shot 2–4: lorong, kamera maju/melesat; shot 4 ikut naik saat lompatan
  (`y = ... - f.naik * 0.6`).
- Shot 8: mengikuti salto; zoom 1.12–1.27; `y = 940 - f.naik * 0.32`.
- Shot 9: mengikuti guling dua putaran.
- Shot 10: geser mengikuti bayangan Mama, mendekat saat Icul ngumpet.
- Shot 12: colok → ledakan → `guncang` → kamera memantul ke pose menang.
- Shot 14–15: close-up ekstrem ke mata (zoom 1.56–2.68).
- Shot 16: lampu berkedip lalu gelap, kamera mengikuti mata yang jatuh.
- Shot 17–18: bangun dari tergeletak, lalu muncul dari bawah layar untuk CTA.
- Shot 18 punya ekor 60 frame: kamera melayang pelan sampai selesai.

Bila menambah shot baru: tambahkan `case` di `hitungKamera` dengan `durasi` dan
`frame` yang tersedia; jangan lupa `break`/`return`.

## Efek (`src/Efek.tsx`)

| Komponen / fungsi | Koordinat | Fungsi & aturan pakai |
|---|---|---|
| `AudioEfek({ mulaiShot })` | — | `<Audio src="musik.mp3" volume={0.12}/>` + `Sequence` 20 frame `efek.mp3` volume 0.5 di tiap `mulaiShot` |
| `DURASI_EFEK_SUARA` | — | 20 frame (durasi satu putar `efek.mp3`) |
| `GarisKecepatan` | screen-space | 24 garis + 3 garis tebal melesat berlawanan `arah`; aktif saat lari/guling; props `frame`, `kekuatan` 0..1, `arah: "kanan" | "kiri"`, `warna` |
| `KepulanDebu` | world-space | Debu + cincin hentakan saat mendarat/benturan; props `x`, `y`, `k`, `skala`, `warna`; `k` 0→1 selama ~8–12 frame, letakkan di lantai `LANTAI_Y - 2` |
| `KeringatBeterbangan` | world-space (pusat kepala) | 10 tetes keringat beterbangan; props `x=faceX`, `y=faceY`, `frame`, `kekuatan` 0..1, `skala`; pakai saat panik/menahan napas |
| `TeksKomik` | screen-space | Teks komik pop + 12 garis aksi; props `teks`, `x`, `y`, `t` (frame sejak mulai), `durasi` (default 22), `rotasi`, `skala`, `ukuran`, `warna`, `warnaGaris`. Simpan di `teksKomik[]`, render di `<svg>` setelah `HudSvg`, **sebelum** `HudTeks`/`KilatPutih`/`Subtitle`; `y` harus < 1300 |
| `KilatPutih` | overlay layar penuh | `AbsoluteFill` warna `#FEF9C3` opacity `kekuatan` 0..1; render **sebelum** `<Subtitle>` agar subtitle tidak tertutup |
| `Benturan`, `hitungGetaran(t, daftar)` | kamera | Getaran teredam `((1 - lewat/durasi)^2)` untuk `x/y/rot` kamera; daftar `{ mulai, kekuatan, durasi? }` relatif `t` shot; dipakai pada transform kamera |

Panduan efek:
- Speed lines untuk shot lari (mis. ep01 shot 3, 4, 8 sebelum lompat, 9 sebelum
  guling); kekuatan 0.8–0.95; arah berlawanan arah lari; jangan menutupi subtitle.
- Debu saat mendarat/benturan (ep01 shot 8 `t=26`, shot 9 `t=56`, shot 12 `t=20`,
  shot 13 `t=26`, shot 18 `t=9`); `k = (t - mulai) / durasiDebu`.
- Keringat saat panik (shot 0, 1, 3, 4, 7, 10, 11, 12, 13, 16, 17, 18) dengan
  kekuatan sesuai tingkat panik.
- Teks komik: `WUSH!` saat salto/guling, `BRUK!` saat mendarat, `CETEK!` saat colok
  charger; posisi di atas area subtitle.
- Kilat putih saat colok charger + ledakan (`LedakanCahaya` di `properti.tsx`);
  overlay flash diletakkan sebelum `<Subtitle>`.
- Getaran layar dibangkitkan lewat `benturan.push(...)` pada momen benturan;
  jangan menerapkan getaran ke HUD/subtitle.
- `LedakanCahaya` (properti ep01): SVG world-space, 18 jari berputar, memudar
  selama 26 frame; dipakai di titik stopkontak `(894, 902)` setelah colok.

## Properti dunia (`properti.tsx`)

- Props diletakkan di dalam `<g transform={transformKamera}>`, sebelum/sesudah
  tokoh sesuai kebutuhan.
- Bentuk SVG `<g>`, bukan `<svg>` terpisah; koordinat dunia.
- Contoh ep01: `PonselRaksasa` (x=724, y=900, putar 2.5), `GunungCucian`
  (x=596, y=LANTAI_Y, skala 0.82), `SandalRaksasa` (x=606, y=LANTAI_Y, skala 1.15,
  `terlempar`), `BayanganMama` (siluet raksasa, opacity), `LedakanCahaya`.
