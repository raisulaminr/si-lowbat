import { interpolate } from "remotion";
import { NASKAH } from "./naskah";
import suara from "./suara-data.json";

export const FPS = suara.fps;
/** Ekor tambahan di akhir episode agar CTA "Cerita di komen." sempat diserap penonton. */
export const EKOR_SHOT18 = 60;
export const DURASI_EPISODE = suara.frames + EKOR_SHOT18;

/** Waktu mulai tiap kalimat naskah dalam frame. */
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

export type Lokasi = "kamar-icul" | "lorong" | "kamar-sebelah";

/** Satu shot untuk tiap kalimat, dengan lokasi masing-masing. */
export const LOKASI_SHOT: Lokasi[] = [
  "kamar-icul", // 0  Lo punya sepuluh detik...
  "kamar-icul", // 1  Baterai gue tinggal satu persen.
  "lorong", // 2  Charger ada di kamar sebelah.
  "lorong", // 3  Jaraknya lima meter.
  "lorong", // 4  Rasanya lima kilometer.
  "kamar-icul", // 5  Gue matiin data.
  "kamar-icul", // 6  Gue turunin layar.
  "kamar-icul", // 7  Gue bahkan berhenti bernapas.
  "lorong", // 8  Lompat lewat cucian.
  "lorong", // 9  Guling lewat sandal.
  "lorong", // 10 Hindari Mama yang mau nyuruh ke warung.
  "kamar-sebelah", // 11 Charger dapet!
  "kamar-sebelah", // 12 Colok!
  "kamar-sebelah", // 13 Selamat!
  "kamar-sebelah", // 14 Terus kenapa nggak ngisi?
  "kamar-sebelah", // 15 Oh.
  "kamar-sebelah", // 16 Listriknya mati.
  "kamar-sebelah", // 17 Lo pernah se-apes ini?
  "kamar-sebelah", // 18 Cerita di komen.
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
      // Zoom cepat dari baterai merah di atas kepala ke wajah panik.
      const bateraiY = f.y - (300 + 95 + 58) * f.gepeng;
      const k = mudah(potong(t, 0, 18));
      const zoom = interpolate(
        t,
        [0, 6, 18, 42, 90],
        [3.45, 3.3, 2.85, 2.3, 2.46],
        OPSI_JEPIT,
      );
      return {
        zoom: zoom + napas.zoom,
        x: lerp(f.x, f.faceX, k) + napas.x / zoom,
        y: lerp(bateraiY, f.faceY, k) + napas.y / zoom,
        rot: interpolate(t, [0, 18, 90], [-5, 1.6, -1.2], OPSI_JEPIT) + napas.rot,
        layarY: interpolate(t, [0, 18, 90], [870, 860, 815], OPSI_JEPIT),
      };
    }
    case 1: {
      // Mulai dari ikon baterai, lalu mundur perlahan mengikuti Icul.
      const bateraiY = f.y - (300 + 95 + 58) * f.gepeng;
      const k = mudah(potong(t, 20, 52));
      const zoom = interpolate(
        t,
        [0, 10, 22, 52, 70],
        [2.2, 2.5, 2.35, 1.42, 1.5],
        OPSI_JEPIT,
      );
      return {
        zoom: zoom + napas.zoom,
        x: lerp(f.x, f.x + Math.sin(t / 12) * 18, k) + napas.x / zoom,
        y: lerp(bateraiY, f.faceY + 85, k) + napas.y / zoom,
        rot: interpolate(t, [0, 35, 70], [3, -1.8, 1.4], OPSI_JEPIT) + napas.rot,
        layarY: interpolate(t, [0, 22, 52, 70], [880, 850, 920, 900], OPSI_JEPIT),
      };
    }
    case 2:
      // Kamera mulai melesat masuk ke lorong.
      return {
        zoom: interpolate(t, [0, durasi], [1.05, 1.26], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, durasi], [505, 640], OPSI_JEPIT) + Math.sin(t / 12) * 11 + napas.x,
        y: interpolate(t, [0, durasi], [952, 915], OPSI_JEPIT) + Math.cos(t / 15) * 7 + napas.y,
        rot: interpolate(t, [0, durasi], [-1.8, 2.2], OPSI_JEPIT) + Math.sin(t / 11) * 0.8 + napas.rot,
        layarY: 940,
      };
    case 3:
      // Kamera melesat menyusuri lorong, sedikit miring.
      return {
        zoom: interpolate(t, [0, durasi], [1.09, 1.43], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, durasi], [420, 770], OPSI_JEPIT) + Math.sin(t / 9) * 13 + napas.x,
        y: interpolate(t, [0, durasi], [948, 902], OPSI_JEPIT) + Math.cos(t / 12) * 8 + napas.y,
        rot: interpolate(t, [0, durasi], [-3, 2.6], OPSI_JEPIT) + Math.sin(t / 8) * 0.9 + napas.rot,
        layarY: 925,
      };
    case 4: {
      // Lorong terasa memanjang: zoom terus maju, kamera ikut naik saat Icul
      // melompat tinggi lalu turun lagi, dan sedikit bergetar.
      const hentak = t >= 22 ? Math.exp(-(t - 22) / 8) : 0;
      const zoom = interpolate(t, [0, 30, 70, durasi], [1.08, 1.24, 1.36, 1.56], OPSI_JEPIT);
      return {
        zoom: zoom + 0.06 * hentak + napas.zoom,
        x: 430 + (f.x - 400) * 0.5 + t * 0.9 + Math.sin(t / 10) * 12 + napas.x,
        y:
          interpolate(t, [0, durasi], [945, 900], OPSI_JEPIT) -
          f.naik * 0.6 +
          Math.cos(t / 13) * 8 +
          napas.y,
        rot:
          interpolate(t, [0, durasi], [-3.2, 3.2], OPSI_JEPIT) +
          Math.sin(t / 7) * (0.7 + hentak * 0.8) +
          napas.rot,
        layarY: 925,
      };
    }
    case 5:
      // Dorong kamera ke arah tombol HP raksasa.
      return {
        zoom: interpolate(t, [0, 12, 30], [1.16, 1.36, 1.64], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 30], [548, 638], OPSI_JEPIT) + napas.x,
        y: interpolate(t, [0, 30], [936, 900], OPSI_JEPIT) + Math.cos(t / 10) * 6 + napas.y,
        rot: interpolate(t, [0, 30], [-2.4, 2.2], OPSI_JEPIT) + napas.rot,
        layarY: 930,
      };
    case 6:
      // Ikut menunduk saat layar HP diturunkan.
      return {
        zoom: interpolate(t, [0, 32], [1.62, 1.4], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 32], [640, 596], OPSI_JEPIT) + Math.sin(t / 8) * 9 + napas.x,
        y: interpolate(t, [0, 32], [900, 946], OPSI_JEPIT) + napas.y,
        rot: interpolate(t, [0, 32], [2.6, -2.4], OPSI_JEPIT) + Math.sin(t / 9) * 0.7 + napas.rot,
        layarY: 930,
      };
    case 7:
      // Push-in perlahan ke wajah yang membiru dan menggembung.
      return fokusWajah(
        interpolate(t, [0, 28, 78, 117], [1.5, 1.98, 2.2, 2.44], OPSI_JEPIT),
        interpolate(t, [0, 40, 117], [880, 850, 812], OPSI_JEPIT),
        interpolate(t, [0, 55, 117], [-2.2, 2.2, -1.4], OPSI_JEPIT),
      );
    case 8: {
      // Kamera mengikuti lompatan salto dan naik saat Icul di puncak.
      const zoom = interpolate(t, [0, 8, 25, 34], [1.12, 1.22, 1.27, 1.16], OPSI_JEPIT);
      return {
        zoom: zoom + napas.zoom,
        x: 250 + f.x * 0.5 + Math.sin(t / 6) * 8 + napas.x,
        y: 940 - f.naik * 0.32 + Math.cos(t / 7) * 6 + napas.y,
        rot:
          interpolate(t, [0, 8, 26, 34], [-3.2, 2, -2.2, 3.2], OPSI_JEPIT) +
          Math.sin(t / 5) * 0.8 +
          napas.rot,
        layarY: 935,
      };
    }
    case 9: {
      const zoom = interpolate(t, [0, 20, 52, 70, durasi], [1.18, 1.34, 1.3, 1.26, 1.5], OPSI_JEPIT);
      return {
        zoom: zoom + napas.zoom,
        x: 468 + (f.x - 480) * 0.55 + Math.sin(t / 11) * 11 + napas.x,
        y: interpolate(t, [0, 26, 52, 70, durasi], [932, 902, 924, 906, 884], OPSI_JEPIT) +
          Math.cos(t / 13) * 7 + napas.y,
        rot:
          interpolate(t, [0, 26, 54, durasi], [-2.8, 2.2, -3.2, 1.6], OPSI_JEPIT) +
          Math.sin(t / 9) * 0.8 +
          napas.rot,
        layarY: 925,
      };
    }
    case 10:
      // Geser mengikuti bayangan Mama, lalu mendekat saat Icul ngumpet.
      return {
        zoom: interpolate(t, [0, 14, 42, 88], [1.06, 1.16, 1.3, 1.5], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 20, 58, 88], [645, 556, 588, 650], OPSI_JEPIT) + Math.sin(t / 12) * 12 + napas.x,
        y: interpolate(t, [0, 88], [944, 878], OPSI_JEPIT) + Math.cos(t / 15) * 7 + napas.y,
        rot:
          interpolate(t, [0, 22, 56, 88], [-2.2, 2.8, -2.4, 1.8], OPSI_JEPIT) +
          Math.sin(t / 13) * 0.6 +
          napas.rot,
        layarY: interpolate(t, [0, 88], [955, 905], OPSI_JEPIT),
      };
    case 11:
      // Gerak lambat: dorongan pelan ke arah tangan dan charger.
      return {
        zoom: interpolate(t, [0, 29], [1.16, 1.52], OPSI_JEPIT) + napas.zoom,
        x: interpolate(t, [0, 29], [688, 794], OPSI_JEPIT) + Math.sin(t / 10) * 8 + napas.x,
        y: interpolate(t, [0, 29], [930, 902], OPSI_JEPIT) + Math.cos(t / 12) * 6 + napas.y,
        rot: interpolate(t, [0, 29], [-2.6, 1.8], OPSI_JEPIT) + napas.rot,
        layarY: 920,
      };
    case 12: {
      // Colok -> ledakan cahaya -> kamera memantul lalu memuji pose menang.
      const guncang = t >= 9 ? Math.exp(-(t - 9) / 6) : 0;
      const gel = mudah(potong(t, 9, 16));
      const awal = {
        zoom: interpolate(t, [0, 9], [1.5, 1.8], OPSI_JEPIT),
        x: interpolate(t, [0, 9], [752, 826], OPSI_JEPIT),
        y: interpolate(t, [0, 9], [905, 884], OPSI_JEPIT),
        rot: interpolate(t, [0, 9], [1.6, -1.8], OPSI_JEPIT),
        layarY: 900,
      };
      const ledakan = {
        zoom: interpolate(t, [9, 16, 24], [1.8, 1.22, 1.28], OPSI_JEPIT),
        x: interpolate(t, [9, 15], [826, 628], OPSI_JEPIT),
        y: interpolate(t, [9, 15], [884, 924], OPSI_JEPIT),
        rot: interpolate(t, [9, 24], [-1.8, 2.2], OPSI_JEPIT),
        layarY: 930,
      };
      const akhirZoom = interpolate(t, [24, 40, 58], [1.28, 1.38, 1.48], OPSI_JEPIT);
      const akhir = {
        zoom: akhirZoom,
        x: (f.faceX + f.x) * 0.5 + Math.sin(t / 11) * 12,
        y: f.y - 72 + Math.cos(t / 13) * 7,
        rot: interpolate(t, [24, 58], [2.2, -2], OPSI_JEPIT) + Math.sin(t / 10) * 0.7,
        layarY: 905,
      };
      const kamera =
        t < 9
          ? awal
          : t < 24
            ? {
                zoom: lerp(awal.zoom, ledakan.zoom, gel),
                x: lerp(ledakan.x, ledakan.x, gel),
                y: lerp(ledakan.y, ledakan.y, gel),
                rot: lerp(awal.rot, ledakan.rot, gel),
                layarY: lerp(awal.layarY, ledakan.layarY, gel),
              }
            : akhir;
      return {
        zoom: kamera.zoom + napas.zoom,
        x: kamera.x + Math.sin(t * 3.7) * 26 * guncang + napas.x,
        y: kamera.y + Math.cos(t * 4.3) * 20 * guncang + napas.y,
        rot: kamera.rot + Math.sin(t * 3.1) * 3.5 * guncang + napas.rot,
        layarY: kamera.layarY,
      };
    }
    case 13:
      // Pesta kemenangan: kamera ikut melompat dan miring ke kiri-kanan.
      return {
        zoom: interpolate(t, [0, 18, 36], [1.28, 1.46, 1.32], OPSI_JEPIT) + napas.zoom,
        x: f.x + Math.sin(t / 7) * 16 + napas.x,
        y: 980 - f.naik * 0.4 + Math.cos(t / 9) * 8 + napas.y,
        rot: interpolate(t, [0, 18, 36], [-3.2, 3, -2.4], OPSI_JEPIT) + Math.sin(t / 6) * 0.9 + napas.rot,
        layarY: 900,
      };
    case 14: {
      // Semua berhenti, kamera mulai merayap ke mata.
      const zoom = interpolate(t, [0, 9], [1.56, 1.74], OPSI_JEPIT);
      return {
        zoom: zoom + napas.zoom,
        x: f.mataX + napas.x / zoom,
        y: f.mataY + 20 + napas.y / zoom,
        rot: interpolate(t, [0, 9], [-1.2, 0.8], OPSI_JEPIT) + napas.rot,
        layarY: 860,
      };
    }
    case 15: {
      // Zoom pelan sangat dekat ke mata, lalu mundur saat dia sadar ("Oh.").
      const zoom = interpolate(t, [0, 28, 50, 88], [1.74, 2.55, 2.68, 1.86], OPSI_JEPIT);
      const kembali = mudah(potong(t, 52, 86));
      return {
        zoom: zoom + napas.zoom,
        x: lerp(f.mataX, f.faceX, kembali) + napas.x / zoom,
        y: lerp(f.mataY + 20, f.faceY + 55, kembali) + napas.y / zoom,
        rot: interpolate(t, [0, 28, 56, 88], [0.8, 2.2, -0.6, -2.6], OPSI_JEPIT) + Math.sin(t / 10) * 0.8 + napas.rot,
        layarY: interpolate(t, [0, 28, 56, 88], [860, 805, 815, 885], OPSI_JEPIT),
      };
    }
    case 16: {
      // Lampu berkedip, lalu gelap: kamera mengikuti mata yang jatuh.
      if (t < 24) {
        const zoom = interpolate(t, [0, 24], [1.3, 1.5], OPSI_JEPIT);
        const kedip = 0.5 + 0.5 * Math.sin(t * 1.9);
        return {
          zoom: zoom + napas.zoom,
          x: f.faceX * 0.65 + f.x * 0.35 + Math.sin(t * 2.6) * 7 * kedip + napas.x,
          y: f.faceY + 140 + Math.cos(t * 3.1) * 6 * kedip + napas.y,
          rot: interpolate(t, [0, 24], [-1.4, 2.2], OPSI_JEPIT) + Math.sin(t * 2.2) * 1.4 * kedip + napas.rot,
          layarY: 900,
        };
      }
      const zoom = interpolate(t, [24, 48, 70, 95], [1.5, 1.74, 1.62, 1.82], OPSI_JEPIT);
      return {
        zoom: zoom + napas.zoom,
        x: f.mataX * 0.65 + 560 * 0.35 + Math.sin(t / 10) * 8 + napas.x,
        y: f.mataY * 0.7 + 900 * 0.3 + Math.cos(t / 13) * 6 + napas.y,
        rot: interpolate(t, [24, 48, 70, 95], [2.2, -1.6, 2.6, -1.2], OPSI_JEPIT) + Math.sin(t / 9) * 0.6 + napas.rot,
        layarY: 900,
      };
    }
    case 17:
      // Dari Icul tergeletak, kamera ikut bangun dan mendekat ke wajah.
      return {
        zoom: interpolate(t, [0, 16, 32, 50], [1.24, 1.36, 1.5, 1.64], OPSI_JEPIT) + napas.zoom,
        x: f.x - 18 + Math.sin(t / 11) * 11 + napas.x,
        y: interpolate(t, [0, 16, 32, 50], [1088, 1042, 902, 852], OPSI_JEPIT) + Math.cos(t / 14) * 8 + napas.y,
        rot: interpolate(t, [0, 16, 32, 50], [-3, -1, 1.8, -1.6], OPSI_JEPIT) + Math.sin(t / 12) * 0.7 + napas.rot,
        layarY: 900,
      };
    case 18:
    default: {
      // Icul muncul dari bawah layar; kamera mundur lalu melayang pelan
      // selama ekor CTA "Cerita di komen.".
      const d = Math.max(16, durasi);
      return {
        zoom:
          interpolate(t, [0, 16, d], [1.56, 1.32, 1.38], OPSI_JEPIT) +
          napas.zoom,
        x: 540 + Math.sin(t / 4) * 8 + napas.x,
        y:
          interpolate(t, [0, 16, d], [1060, 934, 922], OPSI_JEPIT) +
          napas.y,
        rot:
          interpolate(t, [0, 16, d], [-3.6, 1.6, -1.2], OPSI_JEPIT) +
          napas.rot,
        layarY: interpolate(t, [0, 16, d], [1000, 920, 908], OPSI_JEPIT),
      };
    }
  }
};
