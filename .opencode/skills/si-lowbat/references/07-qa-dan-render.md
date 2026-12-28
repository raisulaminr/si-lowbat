# 07 — QA, Render & Jebakan Umum

## Perintah wajib

Jalankan dari root proyek (`D:\Studio-Lowbat\05_produksi\si-lowbat`):

```bash
# Cek tipe & lint (wajib bersih sebelum selesai)
npx tsc --noEmit
npx eslint src
# atau sekaligus:
npm run lint
```

- `npm run lint` = `eslint src && tsc`.
- Jangan menambah dependency untuk memperbaiki error; selesaikan dengan tipe/kode
  yang ada.

## Render still untuk verifikasi visual

ID komposisi episode: `epNN`; still sampul: `sampul-epNN` (ep01: `ep01`,
`sampul-ep01`).

```bash
# Still adegan pada frame tertentu (scale kecil cukup untuk QA cepat)
npx remotion still epNN out/cek-<label>.png --frame=<frame> --scale=0.35

# Still sampul
npx remotion still sampul-epNN out/cek-sampul.png --scale=0.4
```

- Gunakan nama file sementara `out/cek-*.png`; **hapus setelah verifikasi** agar
  folder `out/` bersih. Jangan menghapus file `out/` lain yang bukan buatanmu
  (mis. `MyComp.mp4`, `tokoh.png`).
- Untuk QA, `--scale=0.3`–`0.4` cukup untuk melihat layout; naikkan bila mengecek
  detail teks kecil/outline.
- Render video final (bila diminta):

```bash
npx remotion render epNN out/epNN.mp4
```

## Urutan QA yang disarankan

1. **Per shot:** ambil minimal 1–2 still di tengah shot dan di momen aksi
   (awal lompatan, puncak, mendarat, colok charger, ledakan, blackout, CTA).
2. **Batas shot:** cek frame pertama & terakhir shot yang banyak berubah
   (mis. shot 12 `Colok!`, shot 16 blackout, shot 18 ekor CTA).
3. **Kontinuitas:** bandingkan status baterai, lokasi, properti, dan pose antar
   shot yang berurutan.
4. **Layer & teks:** pastikan subtitle tidak tertutup, HUD tidak menabrak tokoh
   atau ikon baterai, teks komik berada di `y < 1300`.
5. **Sampul:** still `sampul-epNN`, cek elemen penting di `y = 260–1600`, judul
   terbaca, watermark tidak ikut (Still sampul bersih).
6. **Penutup:** cek frame `DURASI_EPISODE` dan frame terakhir komposisi
   (`durasi + DURASI_PENUTUP - 1`) menampilkan `Sampul` + `Watermark`.
7. **Lint & tipe:** `npx tsc --noEmit` dan `npx eslint src`.
8. **Bersih-bersih:** hapus `out/cek-*.png`; jangan commit kecuali diminta user.

## Checklist visual per shot

- [ ] Tokoh utama terlihat jelas; wajah/ekspresi sesuai isi naskah.
- [ ] Posisi kaki tidak menembus lantai (`y = LANTAI_Y`, kecuali gerak khusus
      yang dihitung).
- [ ] Mulut/suara sinkron (tidak terkunci diam saat narasi berbicara, kecuali
      memang disengaja untuk cerita).
- [ ] Pose, `gepeng`, `naik`, `putar`, dan `hadap` tidak membuat bentuk aneh atau
      terpotong layar tanpa alasan.
- [ ] Kamera punya gerak yang jelas dan mengikuti fokus (wajah, aksi, lompatan).
- [ ] Pada lompatan tinggi, kamera ikut naik dan tokoh tidak menabrak HUD atas.
- [ ] Debu/benturan muncul saat mendarat; garis kecepatan saat lari/guling;
      keringat saat panik; teks komik di momen yang tepat.
- [ ] Properti berada di layer yang benar (belakang/depan tokoh) dan tidak
      menutupi subtitle.
- [ ] HUD shot tampil sesuai `t` dan tidak menabrak elemen penting.
- [ ] Subtitle terbaca, kata highlight kuning benar, tidak ada baris bertumpuk.
- [ ] Kilat putih tidak menghalangi subtitle (dirender sebelum `<Subtitle>`).

## Checklist episode & teknis

- [ ] Brief user lengkap (naskah, audio, lokasi, karakter baru, sampul, ekor/CTA,
      efek khusus) dan sudah ditanyakan sebelum eksekusi.
- [ ] `public/epNN/suara.mp3` ada; `suara-data.json` dan `naskah.ts` sudah
      di-generate dan dicek terhadap audio.
- [ ] `MULAI_SHOT` = `NASKAH.map(([mulai]) => Math.round(mulai * FPS))`; jumlah
      `case` kamera dan blok `switch(shot)` di `Adegan.tsx` = jumlah shot.
- [ ] `LOKASI_SHOT` panjangnya = jumlah shot.
- [ ] Semua animasi dari `useCurrentFrame`/`interpolate`/`spring`/`Easing`.
      Tidak ada `Math.random()`, `Date.now()`, `setTimeout`, CSS `animation`,
      atau CSS `transition`.
- [ ] Tidak ada package baru di `package.json`.
- [ ] Audio: `suara.mp3` penuh; `musik.mp3` volume `0.12`; `efek.mp3` volume `0.5`
      lewat `Sequence` 20 frame di tiap `MULAI_SHOT`; timing tidak bergeser oleh
      ekor/penutup.
- [ ] `DURASI_EPISODE = suara.frames + ekor` (bila ada ekor); `BATAS_SHOT =
      [...MULAI_SHOT, DURASI_EPISODE]`.
- [ ] `Adegan.tsx` early-return `Sampul` + `Watermark` saat
      `frame >= DURASI_EPISODE`.
- [ ] `Root.tsx`: `durationInFrames = durasiEpNN + DURASI_PENUTUP`; komposisi
      episode lama tidak berubah.
- [ ] `Sampul.tsx` mengekspor `DURASI_PENUTUP = 15`; tidak mengimpor `Watermark`.
- [ ] Watermark dipasang di `Adegan.tsx`: bulat 100×100, opacity 0.7, posisi
      (40, 160), sumber `public/logo-studio.png`.
- [ ] Subtitle di `top: 1380`; tidak ada elemen penting di area subtitle.
- [ ] Komponen bersama yang diubah tetap kompatibel dengan ep01; ep01 sudah
      diverifikasi ulang bila ada perubahan bersama.
- [ ] `npx tsc --noEmit` bersih; `npx eslint src` bersih.
- [ ] File uji `out/cek-*.png` sudah dihapus.

## Jebakan umum

| Masalah | Penyebab umum | Solusi |
|---|---|---|
| Subtitle tertutup kilat/HUD/teks komik | Urutan render salah | Render `KilatPutih`, HUD, teks komik sebelum `<Subtitle>`; `TeksKomik` `y < 1300` |
| HUD ikut goyang/zoom | HUD ditaruh di dalam `<g transform={transformKamera}>` | Pindahkan `HudSvg`/`HudTeks` ke luar grup kamera |
| Kaki menembus lantai | `y` diisi manual, bukan `tapak()` | Pakai `tapak(pose, gepeng, naik)`; `yPaksa` hanya untuk gerak khusus |
| Tokoh nabrak HUD atas saat lompat | Kamera tidak ikut naik / tinggi berlebihan | `y = dasarY - f.naik * faktor`, sesuaikan `layarY`/zoom |
| Audio/subtitle bergeser setelah tambah ekor | `MULAI_SHOT` atau `NASKAH` ikut digeser | Tambah hanya `EKOR_SHOT*` ke `DURASI_EPISODE`; biarkan `MULAI_SHOT` dan `NASKAH` |
| Penutup memotong suara/gerak | Durasi `Composition` tidak ditambah `DURASI_PENUTUP` | `durationInFrames={durasiEpNN + DURASI_PENUTUP}` |
| Sampul muncul watermark | `Watermark` diimpor di `Sampul.tsx` | Pasang `Watermark` hanya di `Adegan.tsx` |
| Baterai hijau 100% padahal listrik mati | Overlay status tidak mengikuti cerita | Cek kontinuitas; ep01 tetap 1% merah berkedip sampai akhir |
| Error `noUnusedLocals` | Impor/variabel sisa eksperimen | Hapus impor/variabel tak terpakai |
| Animasi tidak deterministik | `Math.random`, timer, CSS transition | Ganti dengan pola `index`/`mod`/`Math.sin` dan nilai dari `frame` |
| Karakter baru terlihat beda gaya | Tidak mengikuti aturan outline/palet | Ikuti `01-gaya-visual.md` dan `03-karakter-dan-gerak.md`; catat di katalog |

## Aturan kolaborasi

- **Tanya sebelum eksekusi** untuk episode baru / karakter baru / perubahan gaya
  besar. Jangan mengarang naskah, karakter, atau aset.
- Boleh mengubah komponen bersama dengan hati-hati, tetapi verifikasi ulang ep01.
- Jangan commit, push, atau menghapus file user tanpa diminta.
- Laporkan hasil dengan ringkas: file yang dibuat/diubah, hasil QA, dan hal yang
  masih menunggu keputusan user.
