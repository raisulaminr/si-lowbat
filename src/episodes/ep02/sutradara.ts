import { interpolate } from "remotion";
import { NASKAH } from "./naskah";
import suara from "./suara-data.json";

export const FPS = suara.fps;
/** Durasi konten: seluruh shot termasuk hening di tiap shot. */
export const DURASI_EPISODE = suara.frames;

/** Waktu mulai tiap shot dalam frame (satu entri NASKAH = satu shot). */
export const MULAI_SHOT = NASKAH.map(([mulai]) => Math.round(mulai * FPS));

/** Batas awal/akhir tiap shot; shot terakhir sampai episode selesai. */
export const BATAS_SHOT = [...MULAI_SHOT, DURASI_EPISODE];

export const shotPadaFrame = (frame: number): number => {
  let hasil = 0;
  for (let i = 0; i < NASKAH.length; i++) {
    if (frame >= BATAS_SHOT[i]) hasil = i;
  }
  return hasil;
};

export type Lokasi =
  | "kamar"
  | "pintu-kamar"
  | "ruang-tengah"
  | "ruang-tengah-terang"
  | "layar-gelap";

/** Lokasi tiap shot (indeks 0 = shot 01). */
export const LOKASI_SHOT: Lokasi[] = [
  "kamar", // 01 Kamar gelap: HP 1%, Icul meraba, gelas "PUNYA MAMA"
  "kamar", // 02 DUK: sikut nyenggol meja, gelas goyang
  "kamar", // 03 Slow-mo gelas jatuh, Icul terjun, PRANG
  "kamar", // 04 Close-up wajah datar
  "kamar", // 05 Chat UI "Lex, gawat..." lalu zoom ke kontak MAMA
  "kamar", // 06 Icul membeku, HP mati
  "pintu-kamar", // 07 Pose film laga di pintu kamar
  "pintu-kamar", // 08 Pecahan gelas, Icul lompat di dua bantal
  "ruang-tengah", // 09 Mama lewat pakai senter, Icul di jemuran
  "ruang-tengah", // 10 Mama taruh HP di meja, Icul merayap & menyambar
  "ruang-tengah", // 11 Face recognition, Icul pasang muka galak ala Mama
  "ruang-tengah", // 12 HP Mama menolak: "Wajah tidak dikenali. Tapi mirip."
  "ruang-tengah", // 13 BZZT, HP Icul hidup lagi 1%
  "ruang-tengah", // 14 Menu hapus untuk semua / untuk saya, TAP salah
  "ruang-tengah", // 15 Icul bangga: "Misi selesai."
  "ruang-tengah", // 16 Zoom layar, panik: "...Untuk SAYA?"
  "ruang-tengah-terang", // 17 CEKLEK lampu nyala, Mama di belakang Icul
  "ruang-tengah-terang", // 18 Mama membaca chat, hening, HP Icul mati
  "ruang-tengah-terang", // 19 Mama meledak: "RAISUL!"
  "ruang-tengah-terang", // 20 Icul datar: "Typo, Ma."
  "layar-gelap", // 21 Teks penutup: "Lo pernah salah kirim chat paling parah ke siapa?"
];

export type Kamera = {
  /** Perbesaran; 1 = seluruh dunia pas di layar. */
  zoom: number;
  /** Titik dunia yang diletakkan di tengah layar. */
  x: number;
  y: number;
  /** Kemiringan kamera dalam derajat. */
  rot: number;
  /** Posisi vertikal layar tempat titik fokus kamera diletakkan. */
  layarY: number;
};

export type FokusAktor = {
  x: number;
  y: number;
  faceX: number;
  faceY: number;
  mataX: number;
  mataY: number;
  naik: number;
  gepeng: number;
  putar: number;
};

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

const potong = (t: number, a: number, b: number) => jepit((t - a) / (b - a));

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const mudah = (t: number) => {
  const k = jepit(t);
  return k * k * (3 - 2 * k);
};

/** Ayunan halus supaya kamera tidak pernah benar-benar diam. */
const napasKamera = (t: number, frame: number) => ({
  x: Math.sin(t / 13 + frame / 190) * 7,
  y: Math.cos(t / 17 + frame / 230) * 5,
  rot: Math.sin(t / 19 + frame / 170) * 0.6,
  zoom: Math.sin(t / 21 + frame / 210) * 0.012,
});

export const hitungKamera = (
  shot: number,
  t: number,
  durasi: number,
  f: FokusAktor,
  frame: number,
): Kamera => {
  const napas = napasKamera(t, frame);
  const fokusWajah = (zoom: number, layarY: number, rot: number): Kamera => ({
    zoom: zoom + napas.zoom,
    x: f.faceX + napas.x / zoom,
    y: f.faceY + napas.y / zoom,
    rot: rot + napas.rot,
    layarY,
  });

  switch (shot) {
    case 0: {
      // Kamar gelap: dorongan pelan mengikuti cahaya HP di tangan Icul.
      const zoom = interpolate(t, [0, 10, durasi], [1.42, 1.5, 1.62], OPSI_JEPIT);
      return {
        zoom: zoom + napas.zoom,
        x: f.x + 72 + Math.sin(t / 14) * 10 + napas.x / zoom,
        y: f.faceY + 150 + Math.cos(t / 17) * 6 + napas.y / zoom,
        rot: interpolate(t, [0, durasi], [-1.4, 1.2], OPSI_JEPIT) + napas.rot,
        layarY: 895,
      };
    }
    case 1: {
      // DUK: kamera menyapu ke gelas di ujung meja.
      const k = mudah(potong(t, 18, 42));
      return {
        zoom: interpolate(t, [0, 18, 40, durasi], [1.22, 1.32, 1.5, 1.52], OPSI_JEPIT) + napas.zoom,
        x: lerp(f.x + 90, 770, k) + napas.x,
        y: lerp(970, 1015, k) + Math.cos(t / 11) * 6 + napas.y,
        rot: interpolate(t, [0, 20, 40, durasi], [-2, 1.8, -2.4, 1.2], OPSI_JEPIT) + napas.rot,
        layarY: 930,
      };
    }
    case 2: {
      // Slow-mo gelas jatuh: kamera menukik pelan mengikuti gelas.
      return {
        zoom: interpolate(t, [0, 20, 44, durasi], [1.36, 1.5, 1.62, 1.56], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 45, durasi], [690, 720, 736], OPSI_JEPIT) + Math.sin(t / 16) * 7 + napas.x,
        y: interpolate(t, [0, 45, durasi], [980, 1120, 1160], OPSI_JEPIT) + Math.cos(t / 18) * 5 + napas.y,
        rot: interpolate(t, [0, 30, durasi], [3, -2.2, -1], OPSI_JEPIT) + napas.rot,
        layarY: interpolate(t, [0, durasi], [900, 930], OPSI_JEPIT),
      };
    }
    case 3: {
      // Close-up wajah datar.
      return fokusWajah(
        interpolate(t, [0, 30, durasi], [1.95, 2.18, 2.3], OPSI_JEPIT),
        interpolate(t, [0, durasi], [870, 845], OPSI_JEPIT),
        interpolate(t, [0, durasi], [-1.6, 1.4], OPSI_JEPIT),
      );
    }
    case 4: {
      // Chat UI: dorongan pelan lalu fokus ke kontak MAMA.
      return {
        zoom: interpolate(t, [0, 35, 65, durasi], [1.14, 1.22, 1.4, 1.48], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 40, 70, durasi], [540, 566, 652, 670], OPSI_JEPIT) + napas.x,
        y: interpolate(t, [0, durasi], [940, 905], OPSI_JEPIT) + Math.cos(t / 15) * 6 + napas.y,
        rot: interpolate(t, [0, 45, durasi], [-1.2, 1.4, -1], OPSI_JEPIT) + napas.rot,
        layarY: 905,
      };
    }
    case 5: {
      // Icul membeku, HP mati: dorongan ke wajah dengan hentakan kecil.
      const mati = t >= 48 ? Math.exp(-(t - 48) / 7) : 0;
      return {
        zoom:
          interpolate(t, [0, 36, 60, durasi], [1.4, 1.56, 1.7, 1.82], OPSI_JEPIT) +
          mati * 0.03 +
          napas.zoom,
        x: lerp(f.x + 36, f.faceX, 0.5) + Math.sin(t * 3.1) * 9 * mati + napas.x,
        y: f.faceY + 85 + Math.cos(t * 3.7) * 7 * mati + napas.y,
        rot:
          interpolate(t, [0, 44, durasi], [1.2, -1.4, 1], OPSI_JEPIT) +
          Math.sin(t * 2.6) * 1.6 * mati +
          napas.rot,
        layarY: 885,
      };
    }
    case 6: {
      // Pintu kamar: pose film laga, kamera sedikit mendongak dan maju.
      return {
        zoom: interpolate(t, [0, 30, 90, durasi], [1.16, 1.24, 1.32, 1.38], OPSI_JEPIT) + napas.zoom,
        x: f.x + 20 + Math.sin(t / 15) * 10 + napas.x,
        y: interpolate(t, [0, durasi], [970, 950], OPSI_JEPIT) + Math.cos(t / 17) * 7 + napas.y,
        rot: interpolate(t, [0, 35, 90, durasi], [-2.4, 1.8, -1.4, 1.2], OPSI_JEPIT) + napas.rot,
        layarY: 905,
      };
    }
    case 7: {
      // Icul lompat di dua bantal: kamera mengikuti tinggi lompatan.
      return {
        zoom:
          interpolate(t, [0, 18, 40, durasi], [1.12, 1.2, 1.24, 1.3], OPSI_JEPIT) +
          napas.zoom,
        x: f.x * 0.5 + 260 + Math.sin(t / 12) * 8 + napas.x,
        y: 1014 - f.naik * 0.8 + Math.cos(t / 14) * 5 + napas.y,
        rot:
          interpolate(t, [0, 32, 70, 110, durasi], [-3, 2.2, -2.4, 1.8, -1.2], OPSI_JEPIT) +
          Math.sin(t / 9) * 0.7 +
          napas.rot,
        layarY: 888,
      };
    }
    case 8: {
      // Ruang tengah: geser dari Icul di jemuran ke Mama yang lewat.
      const geser = mudah(potong(t, 22, 84));
      return {
        zoom: interpolate(t, [0, 30, 84, durasi], [1.18, 1.24, 1.3, 1.36], OPSI_JEPIT) + napas.zoom,
        x: lerp(410, 628, geser) + Math.sin(t / 14) * 9 + napas.x,
        y: interpolate(t, [0, durasi], [930, 900], OPSI_JEPIT) + Math.cos(t / 16) * 6 + napas.y,
        rot: interpolate(t, [0, 48, durasi], [-1.6, 1.6, -1], OPSI_JEPIT) + napas.rot,
        layarY: 905,
      };
    }
    case 9: {
      // Mama menaruh HP lalu pergi; kamera ikut ke Icul yang menyambar.
      const ambil = mudah(potong(t, 26, 54));
      return {
        zoom: interpolate(t, [0, 26, 54, durasi], [1.2, 1.3, 1.5, 1.54], OPSI_JEPIT) + napas.zoom,
        x: lerp(610, 700, ambil) + Math.sin(t / 12) * 6 + napas.x,
        y: interpolate(t, [0, durasi], [940, 960], OPSI_JEPIT) + Math.cos(t / 15) * 5 + napas.y,
        rot: interpolate(t, [0, 30, durasi], [-1.4, 1.8, -1], OPSI_JEPIT) + napas.rot,
        layarY: 915,
      };
    }
    case 10: {
      // Face recognition: dorongan cepat ke wajah galak ala Mama, HP di sisi kanan.
      const dorong = mudah(potong(t, 0, durasi));
      return {
        zoom:
          interpolate(t, [0, 10, durasi], [1.82, 2.02, 2.14], OPSI_JEPIT) +
          napas.zoom,
        x: 592 + dorong * 14 + Math.sin(t / 11) * 5 + napas.x,
        y: 852 + Math.cos(t / 13) * 4 + napas.y,
        rot:
          interpolate(t, [0, 12, durasi], [-1.8, 1.6, -1.2], OPSI_JEPIT) +
          napas.rot,
        layarY: interpolate(t, [0, durasi], [875, 838], OPSI_JEPIT),
      };
    }
    case 11: {
      // HP Mama menolak: kamera maju ke layar dengan getar kecil di awal.
      const tolak = t <= 8 ? Math.sin(t * 2.4) * 0.7 * (1 - t / 8) : 0;
      return {
        zoom: interpolate(t, [0, 20, 70, durasi], [1.46, 1.58, 1.76, 1.84], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, durasi], [646, 668], OPSI_JEPIT) + tolak * 12 + napas.x,
        y: interpolate(t, [0, durasi], [920, 900], OPSI_JEPIT) + Math.cos(t / 13) * 6 + napas.y,
        rot: interpolate(t, [0, 54, durasi], [1.4, -1.2, 1], OPSI_JEPIT) + tolak + napas.rot,
        layarY: 905,
      };
    }
    case 12: {
      // BZZT HP Icul hidup lagi: kamera menyapu dari HP ke wajah.
      const balik = mudah(potong(t, 12, 36));
      return {
        zoom: interpolate(t, [0, 16, 34, durasi], [1.36, 1.42, 1.62, 1.74], OPSI_JEPIT) + napas.zoom,
        x: lerp(f.x + 80, f.faceX, balik) + Math.sin(t / 8) * 7 + napas.x,
        y: lerp(f.faceY + 190, f.faceY + 40, balik) + Math.cos(t / 10) * 6 + napas.y,
        rot: interpolate(t, [0, 20, 42, durasi], [-2.2, 2.4, -1.4, 1], OPSI_JEPIT) + napas.rot,
        layarY: interpolate(t, [0, 24, durasi], [915, 885, 860], OPSI_JEPIT),
      };
    }
    case 13: {
      // Menu hapus: jempol gemetar lalu TAP salah.
      const tap = t >= 46 ? Math.exp(-(t - 46) / 4) : 0;
      const getar = t >= 32 && t < 46 ? Math.sin(t * 3.3) * 4.5 * (1 - (t - 32) / 14) : 0;
      return {
        zoom:
          interpolate(t, [0, 24, 48, 60, durasi], [1.46, 1.58, 1.78, 1.7, 1.8], OPSI_JEPIT) +
          tap * 0.05 +
          napas.zoom,
        x: 566 + getar + napas.x,
        y: interpolate(t, [0, durasi], [920, 900], OPSI_JEPIT) + Math.sin(t * 3.7) * 6 * tap + napas.y,
        rot:
          interpolate(t, [0, 36, durasi], [-1.2, 1.4, -0.8], OPSI_JEPIT) +
          Math.sin(t * 3.1) * 1.8 * tap +
          napas.rot,
        layarY: 905,
      };
    }
    case 14: {
      // Icul bangga.
      return fokusWajah(
        interpolate(t, [0, 8, durasi], [1.58, 1.7, 1.78], OPSI_JEPIT),
        interpolate(t, [0, durasi], [880, 860], OPSI_JEPIT),
        interpolate(t, [0, durasi], [-1.2, 1], OPSI_JEPIT),
      );
    }
    case 15: {
      // Zoom ke layar "UNTUK SAYA" lalu panik.
      const panikJolt = t >= 8 ? Math.exp(-(t - 8) / 4) : 0;
      return {
        zoom:
          interpolate(t, [0, 9, 22, durasi], [1.8, 2.0, 2.16, 2.24], OPSI_JEPIT) +
          napas.zoom +
          panikJolt * 0.03,
        x:
          interpolate(t, [0, 10, 22, durasi], [520, 548, 585, 600], OPSI_JEPIT) +
          Math.sin(t * 3.2) * 8 * panikJolt +
          napas.x,
        y:
          interpolate(t, [0, 12, 22, durasi], [835, 838, 855, 862], OPSI_JEPIT) +
          Math.cos(t * 3.5) * 6 * panikJolt +
          napas.y,
        rot:
          interpolate(t, [0, 10, 22, durasi], [-1.4, 1.8, -1.6, 1.2], OPSI_JEPIT) +
          Math.sin(t * 3.1) * 2 * panikJolt +
          napas.rot,
        layarY: interpolate(t, [0, durasi], [858, 846], OPSI_JEPIT),
      };
    }
    case 16: {
      // CEKLEK lampu nyala: kamera tersentak lalu mundur memperlihatkan Mama.
      const hentak = t >= 4 ? Math.exp(-(t - 4) / 7) : 0;
      return {
        zoom:
          interpolate(t, [0, 5, 18, durasi], [1.22, 1.18, 1.24, 1.28], OPSI_JEPIT) +
          hentak * 0.05 +
          napas.zoom,
        x:
          interpolate(t, [0, 14, durasi], [598, 576, 566], OPSI_JEPIT) +
          Math.sin(t * 3.4) * 14 * hentak +
          napas.x,
        y:
          interpolate(t, [0, 18, durasi], [960, 970, 966], OPSI_JEPIT) +
          Math.cos(t * 3.9) * 10 * hentak +
          napas.y,
        rot:
          interpolate(t, [0, 16, durasi], [2.6, -2.2, 1.2], OPSI_JEPIT) +
          Math.sin(t * 4.1) * 2.4 * hentak +
          napas.rot,
        layarY: 900,
      };
    }
    case 17: {
      // Mama membaca chat, hening, lalu HP Icul mati lagi.
      const baca = mudah(potong(t, 0, 70));
      const hening = mudah(potong(t, 156, 198));
      return {
        zoom:
          interpolate(t, [0, 70, 160, durasi], [1.38, 1.44, 1.46, 1.48], OPSI_JEPIT) +
          napas.zoom,
        x:
          lerp(566, 555, baca) +
          lerp(0, 5, hening) +
          Math.sin(t / 18) * 5 +
          napas.x,
        y:
          interpolate(t, [0, 70, 160, durasi], [962, 968, 976, 978], OPSI_JEPIT) +
          Math.cos(t / 20) * 4 +
          napas.y,
        rot:
          interpolate(t, [0, 70, 150, durasi], [-1.2, 1.0, -1.2, 0.6], OPSI_JEPIT) +
          napas.rot,
        layarY: interpolate(t, [0, 70, durasi], [892, 890, 892], OPSI_JEPIT),
      };
    }
    case 18: {
      // Mama meledak: kamera bergetar mengikuti teriakan.
      const ledak = t >= 4 ? Math.min(1, (t - 4) / 5) : 0;
      return {
        zoom:
          interpolate(t, [0, 6, 20, durasi], [1.34, 1.3, 1.38, 1.44], OPSI_JEPIT) +
          napas.zoom,
        x:
          interpolate(t, [0, 8, durasi], [588, 576, 588], OPSI_JEPIT) +
          Math.sin(t * 4.4) * 16 * ledak +
          napas.x,
        y:
          interpolate(t, [0, 8, durasi], [970, 976, 982], OPSI_JEPIT) +
          Math.cos(t * 4.9) * 12 * ledak +
          napas.y,
        rot:
          interpolate(t, [0, 10, durasi], [-2.4, 2.2, -1.6], OPSI_JEPIT) +
          Math.sin(t * 4.1) * 3.2 * ledak +
          napas.rot,
        layarY: 888,
      };
    }
    case 19: {
      // Icul datar: dorongan pelan ke wajah tanpa ekspresi, Mama di belakang.
      return fokusWajah(
        interpolate(t, [0, 12, durasi], [1.66, 1.74, 1.82], OPSI_JEPIT),
        interpolate(t, [0, durasi], [858, 852], OPSI_JEPIT),
        interpolate(t, [0, durasi], [0.8, -0.8], OPSI_JEPIT),
      );
    }
    case 20:
    default: {
      // Layar gelap: kamera hampir diam dengan napas pelan.
      return {
        zoom: interpolate(t, [0, durasi], [1.03, 1.08], OPSI_JEPIT) + napas.zoom * 0.5,
        x: 540 + napas.x * 0.4,
        y: 960 + napas.y * 0.4,
        rot: interpolate(t, [0, durasi], [-0.6, 0.6], OPSI_JEPIT) + napas.rot * 0.5,
        layarY: 960,
      };
    }
  }
};
