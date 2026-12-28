import { interpolate, spring } from "remotion";
import {
  Pose,
  ancang,
  campurPose,
  diam,
  lari1,
  lari2,
  lari3,
  lari4,
  lompat_naik,
  lompat_puncak,
  mendarat,
} from "./pose";

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

export type HasilLari = {
  pose: Pose;
  /** Pantulan badan ke atas dalam piksel lokal */
  naik: number;
  /** Squash and stretch badan, 1 = normal */
  gepeng: number;
  /** Nomor pose langkah 0..3 */
  langkah: number;
};

const URUTAN_LARI: Pose[] = [lari1, lari2, lari3, lari4];
const FRAME_PER_POSE = 3;
const FRAME_PER_SIKLUS = FRAME_PER_POSE * URUTAN_LARI.length;

/**
 * Siklus lari: pose berganti tiap 3 frame (lari1 -> lari2 -> lari3 -> lari4),
 * badan memantul naik saat kaki saling menyilang dan mengempis saat menapak.
 */
export const siklusLari = (frame: number): HasilLari => {
  const f = Math.max(0, Math.floor(frame));
  const langkah = Math.floor(f / FRAME_PER_POSE) % URUTAN_LARI.length;
  const fase = f % FRAME_PER_SIKLUS;

  // Puncak pantulan ada di pose lari2 (fase 3-5) dan lari4 (fase 9-11),
  // titik terendah saat kaki menapak di pose lari1 (fase 0) dan lari3 (fase 6).
  const naik = interpolate(
    fase,
    [0, 1, 3, 5, 6, 7, 9, 11, 12],
    [0, 0, 14, 26, 2, 0, 14, 26, 2],
    OPSI_JEPIT,
  );
  const gepeng = interpolate(
    fase,
    [0, 1, 3, 5, 6, 7, 9, 11, 12],
    [0.95, 0.93, 1.02, 1.07, 0.95, 0.93, 1.02, 1.07, 0.95],
    OPSI_JEPIT,
  );

  return {
    pose: URUTAN_LARI[langkah],
    naik,
    gepeng,
    langkah,
  };
};

export type FaseLompat = "ancang" | "naik" | "puncak" | "turun" | "mendarat" | "diam";

export type HasilLompat = {
  pose: Pose;
  /** Ketinggian di atas titik awal dalam piksel lokal */
  naik: number;
  /** Squash and stretch badan, 1 = normal */
  gepeng: number;
  /** Fase lompatan saat ini */
  fase: FaseLompat;
};

/** Lama ancang-ancang sebelum kaki lepas dari lantai (frame). */
export const DURASI_ANCANG = 6;
/** Lama badan melayang di udara (frame). */
export const DURASI_UDARA = 18;
/** Lama proses mendarat dan memantul kembali (frame). */
export const DURASI_MENDARAT = 8;
/** Total satu lompatan penuh (frame). */
export const DURASI_LOMPAT =
  DURASI_ANCANG + DURASI_UDARA + DURASI_MENDARAT;
/** Tinggi puncak lintasan parabola (piksel lokal). */
export const TINGGI_LOMPAT = 280;

/**
 * Lompatan lengkap pada waktu `t` frame sejak mulai:
 * - 0..6   : ancang-ancang, badan mengempis dan pose jongkok
 * - 6..24  : melayang mengikuti lintasan parabola, memanjang saat naik
 *            lalu mencapai pose puncak di titik tertinggi
 * - 24..32 : mendarat dengan empisan kuat lalu memantul kembali (spring)
 * - > 32   : kembali ke pose dasar
 *
 * `dasar` adalah pose asal/akhir (bawaan: diam).
 */
export const lompatan = (t: number, dasar: Pose = diam): HasilLompat => {
  const f = Math.max(0, t);

  // ---- Ancang-ancang ----
  if (f <= DURASI_ANCANG) {
    const k = jepit(f / DURASI_ANCANG);
    const pose = campurPose(dasar, ancang, k);
    const gepeng = interpolate(
      f,
      [0, DURASI_ANCANG * 0.55, DURASI_ANCANG],
      [1, 0.86, 0.72],
      OPSI_JEPIT,
    );
    return { pose, naik: 0, gepeng, fase: "ancang" };
  }

  // ---- Di udara: lintasan parabola ----
  const tUdara = f - DURASI_ANCANG;
  if (tUdara <= DURASI_UDARA) {
    const u = jepit(tUdara / DURASI_UDARA);
    // y = 4H * u * (1 - u): naik lalu turun simetris dengan puncak di u = 0,5.
    const naik = 4 * TINGGI_LOMPAT * u * (1 - u);

    let pose: Pose;
    let fase: FaseLompat;
    if (u < 0.26) {
      pose = campurPose(ancang, lompat_naik, jepit(u / 0.26));
      fase = "naik";
    } else if (u < 0.5) {
      pose = campurPose(lompat_naik, lompat_puncak, jepit((u - 0.26) / 0.24));
      fase = "naik";
    } else if (u < 0.78) {
      pose = lompat_puncak;
      fase = "puncak";
    } else {
      pose = campurPose(lompat_puncak, mendarat, jepit((u - 0.78) / 0.22));
      fase = "turun";
    }

    // Melesat memanjang saat menolak lantai, lalu mengempis menjelang mendarat.
    const gepeng = interpolate(
      u,
      [0, 0.12, 0.5, 0.85, 1],
      [0.78, 1.14, 1.0, 1.06, 0.92],
      OPSI_JEPIT,
    );

    return { pose, naik, gepeng, fase };
  }

  // ---- Mendarat: empis lalu memantul kembali dengan spring ----
  const tMendarat = f - DURASI_ANCANG - DURASI_UDARA;
  if (tMendarat < DURASI_MENDARAT) {
    const pantul = spring({
      frame: tMendarat,
      fps: 30,
      config: { damping: 11, stiffness: 190, mass: 0.55 },
    });
    const pose = campurPose(
      mendarat,
      dasar,
      jepit(tMendarat / DURASI_MENDARAT),
    );
    const gepeng = interpolate(pantul, [0, 1], [0.66, 1], OPSI_JEPIT);
    return { pose, naik: 0, gepeng, fase: "mendarat" };
  }

  return { pose: dasar, naik: 0, gepeng: 1, fase: "diam" };
};
