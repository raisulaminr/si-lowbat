import { interpolate } from "remotion";

/**
 * Pose sendi tokoh Icul.
 *
 * Semua nilai dalam derajat. Arah putar mengikuti SVG (sumbu Y ke bawah),
 * jadi sudut positif memutar ujung anggota tubuh ke arah kiri layar.
 * Sudut siku dan lutut dihitung relatif terhadap ruas di atasnya.
 */
export type Pose = {
  bahuKiri: number;
  sikuKiri: number;
  bahuKanan: number;
  sikuKanan: number;
  pinggulKiri: number;
  lututKiri: number;
  pinggulKanan: number;
  lututKanan: number;
};

/** Berdiri santai dengan lengan sedikit terbuka. */
export const diam: Pose = {
  bahuKiri: 16,
  sikuKiri: -10,
  bahuKanan: -16,
  sikuKanan: 10,
  pinggulKiri: 8,
  lututKiri: -8,
  pinggulKanan: -8,
  lututKanan: 8,
};

/** Langkah pertama: lutut kiri terangkat, lengan kanan terayun. */
export const jalan1: Pose = {
  bahuKiri: 25,
  sikuKiri: 5,
  bahuKanan: -55,
  sikuKanan: 85,
  pinggulKiri: 24,
  lututKiri: 32,
  pinggulKanan: -6,
  lututKanan: 4,
};

/** Langkah kedua: kebalikan dari jalan1. */
export const jalan2: Pose = {
  bahuKiri: 55,
  sikuKiri: -85,
  bahuKanan: -25,
  sikuKanan: -5,
  pinggulKiri: 6,
  lututKiri: -4,
  pinggulKanan: -24,
  lututKanan: -32,
};

/** Melompat: kedua lengan terangkat membentuk V, kaki membuka. */
export const lompat: Pose = {
  bahuKiri: 150,
  sikuKiri: 12,
  bahuKanan: -150,
  sikuKanan: -12,
  pinggulKiri: 26,
  lututKiri: 40,
  pinggulKanan: -26,
  lututKanan: -40,
};

/**
 * Lari 1: langkah kiri jauh ke depan, kaki kanan menendang ke belakang,
 * lengan kanan terayun maju dan lengan kiri terayun ke belakang.
 */
export const lari1: Pose = {
  bahuKiri: 78,
  sikuKiri: 18,
  bahuKanan: -78,
  sikuKanan: -88,
  pinggulKiri: -64,
  lututKiri: 74,
  pinggulKanan: 32,
  lututKanan: 42,
};

/** Lari 2: lutut kiri terangkat tinggi, kedua lengan di tengah ayunan. */
export const lari2: Pose = {
  bahuKiri: 38,
  sikuKiri: 42,
  bahuKanan: -38,
  sikuKanan: -58,
  pinggulKiri: -82,
  lututKiri: 108,
  pinggulKanan: 22,
  lututKanan: 18,
};

/** Lari 3: kebalikan lari1, langkah kanan jauh ke depan. */
export const lari3: Pose = {
  bahuKiri: -78,
  sikuKiri: -88,
  bahuKanan: 78,
  sikuKanan: 18,
  pinggulKiri: 32,
  lututKiri: 42,
  pinggulKanan: -64,
  lututKanan: 74,
};

/** Lari 4: kebalikan lari2, lutut kanan terangkat tinggi. */
export const lari4: Pose = {
  bahuKiri: -38,
  sikuKiri: -58,
  bahuKanan: 38,
  sikuKanan: 42,
  pinggulKiri: 22,
  lututKiri: 18,
  pinggulKanan: -82,
  lututKanan: 108,
};

/**
 * Ancang-ancang: jongkok dalam, kedua lutut ditekuk penuh,
 * kedua lengan diayun jauh ke belakang.
 */
export const ancang: Pose = {
  bahuKiri: 72,
  sikuKiri: 10,
  bahuKanan: 72,
  sikuKanan: 10,
  pinggulKiri: -52,
  lututKiri: 100,
  pinggulKanan: -52,
  lututKanan: 100,
};

/** Lompat naik: badan melesat lurus, kedua lengan menembak ke atas. */
export const lompat_naik: Pose = {
  bahuKiri: 172,
  sikuKiri: 6,
  bahuKanan: -172,
  sikuKanan: -6,
  pinggulKiri: -6,
  lututKiri: 12,
  pinggulKanan: -6,
  lututKanan: 12,
};

/** Lompat puncak: lengan membentuk V lebar, satu lutut ditarik tinggi. */
export const lompat_puncak: Pose = {
  bahuKiri: 132,
  sikuKiri: 18,
  bahuKanan: -132,
  sikuKanan: -18,
  pinggulKiri: -70,
  lututKiri: 105,
  pinggulKanan: 30,
  lututKanan: 78,
};

/** Mendarat: jongkok lebar, kedua lengan terentang untuk keseimbangan. */
export const mendarat: Pose = {
  bahuKiri: 105,
  sikuKiri: -20,
  bahuKanan: -105,
  sikuKanan: 20,
  pinggulKiri: -72,
  lututKiri: 108,
  pinggulKanan: -72,
  lututKanan: 108,
};

/** Guling: badan meringkuk, lutut ditarik ke atas, tangan memeluk lutut. */
export const guling: Pose = {
  bahuKiri: 70,
  sikuKiri: -105,
  bahuKanan: -70,
  sikuKanan: 105,
  pinggulKiri: 115,
  lututKiri: -125,
  pinggulKanan: -115,
  lututKanan: 125,
};

/**
 * Ngumpet: jongkok sambil menutupi kepala dengan kedua tangan.
 * Lengan atas terangkat ke samping, lengan bawah melipat ke atas kepala.
 */
export const ngumpet: Pose = {
  bahuKiri: 152,
  sikuKiri: -205,
  bahuKanan: -152,
  sikuKanan: 205,
  pinggulKiri: -58,
  lututKiri: 104,
  pinggulKanan: -58,
  lututKanan: 104,
};

/** Jinjit: badan lurus sempurna, kedua lengan terbuka untuk keseimbangan. */
export const jinjit: Pose = {
  bahuKiri: 88,
  sikuKiri: -14,
  bahuKanan: -88,
  sikuKanan: 14,
  pinggulKiri: 0,
  lututKiri: 0,
  pinggulKanan: 0,
  lututKanan: 0,
};

/** Raih: melangkah maju sambil merentangkan kedua tangan ke kanan atas. */
export const raih: Pose = {
  bahuKiri: -128,
  sikuKiri: -14,
  bahuKanan: -142,
  sikuKanan: -10,
  pinggulKiri: 26,
  lututKiri: 18,
  pinggulKanan: -46,
  lututKanan: 42,
};

/** Menang: kaki terbuka lebar, satu tinju menembak ke atas, satu di pinggang. */
export const menang: Pose = {
  bahuKiri: 165,
  sikuKiri: 24,
  bahuKanan: -50,
  sikuKanan: 118,
  pinggulKiri: 30,
  lututKiri: -12,
  pinggulKanan: -30,
  lututKanan: 12,
};

/** Bingung: satu tangan menggaruk kepala, tangan lain terbuka ke samping. */
export const bingung: Pose = {
  // Lengan kiri menekuk ke pelipis kiri (tangan tepat di tepi kepala),
  // lengan kanan terbuka ke samping lalu menekuk ke atas.
  bahuKiri: 128,
  sikuKiri: -275,
  bahuKanan: -82,
  sikuKanan: -58,
  pinggulKiri: 14,
  lututKiri: -16,
  pinggulKanan: -12,
  lututKanan: 20,
};

/** Lemas: kedua lengan terkulai lurus, lutut terkunci dan menekuk lunglai. */
export const lemas: Pose = {
  bahuKiri: 6,
  sikuKiri: 4,
  bahuKanan: -6,
  sikuKanan: -4,
  pinggulKiri: -14,
  lututKiri: 30,
  pinggulKanan: -14,
  lututKanan: 30,
};

/** Tergeletak: badan terhampar dengan lengan dan kaki terbuka lebar. */
export const tergeletak: Pose = {
  bahuKiri: 104,
  sikuKiri: -24,
  bahuKanan: -104,
  sikuKanan: 24,
  pinggulKiri: 28,
  lututKiri: -16,
  pinggulKanan: -28,
  lututKanan: 16,
};

/** Menekan tombol: melangkah maju, kedua tangan menekan ke kanan bawah. */
export const tekan: Pose = {
  bahuKiri: -78,
  sikuKiri: -14,
  bahuKanan: -64,
  sikuKanan: 12,
  pinggulKiri: 24,
  lututKiri: 14,
  pinggulKanan: -40,
  lututKanan: 34,
};

/** Menahan napas: badan kaku, kedua tangan mengepal di samping badan. */
export const tahanNapas: Pose = {
  bahuKiri: 22,
  sikuKiri: -6,
  bahuKanan: -22,
  sikuKanan: 6,
  pinggulKiri: 0,
  lututKiri: 0,
  pinggulKanan: 0,
  lututKanan: 0,
};

/** Menunjuk ke bawah: tangan kanan lurus menunjuk bawah, kiri di pinggang. */
export const tunjukBawah: Pose = {
  bahuKiri: 34,
  sikuKiri: -88,
  bahuKanan: -38,
  sikuKanan: -8,
  pinggulKiri: 14,
  lututKiri: -6,
  pinggulKanan: -14,
  lututKanan: 6,
};

/** Kaget: kedua tangan terangkat di samping kepala, kaki sedikit menekuk. */
export const kaget: Pose = {
  bahuKiri: 105,
  sikuKiri: 55,
  bahuKanan: -105,
  sikuKanan: -55,
  pinggulKiri: 18,
  lututKiri: -22,
  pinggulKanan: -18,
  lututKanan: 22,
};

/** Tangan terbuka santai saat berbicara (variasi 1). */
export const santai1: Pose = {
  bahuKiri: 34,
  sikuKiri: -42,
  bahuKanan: -30,
  sikuKanan: 28,
  pinggulKiri: 8,
  lututKiri: -8,
  pinggulKanan: -8,
  lututKanan: 8,
};

/** Tangan terbuka santai saat berbicara (variasi 2). */
export const santai2: Pose = {
  bahuKiri: 24,
  sikuKiri: -22,
  bahuKanan: -42,
  sikuKanan: 54,
  pinggulKiri: 8,
  lututKiri: -8,
  pinggulKanan: -8,
  lututKanan: 8,
};

const kunciPose: (keyof Pose)[] = [
  "bahuKiri",
  "sikuKiri",
  "bahuKanan",
  "sikuKanan",
  "pinggulKiri",
  "lututKiri",
  "pinggulKanan",
  "lututKanan",
];

/** Mencampur dua pose dengan faktor 0 (pose a) sampai 1 (pose b). */
export const campurPose = (a: Pose, b: Pose, t: number): Pose => {
  const k = Math.min(1, Math.max(0, t));
  const hasil = {} as Pose;

  for (const kunci of kunciPose) {
    hasil[kunci] = interpolate(k, [0, 1], [a[kunci], b[kunci]], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  return hasil;
};
