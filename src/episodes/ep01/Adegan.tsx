import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  AudioEfek,
  Benturan,
  GarisKecepatan,
  KepulanDebu,
  KeringatBeterbangan,
  KilatPutih,
  TeksKomik,
  hitungGetaran,
} from "../../Efek";
import {
  DURASI_ANCANG,
  DURASI_LOMPAT,
  DURASI_UDARA,
  lompatan,
  siklusLari,
} from "../../gerak";
import { LapisanBelakang, LapisanDepan, LapisanTengah } from "../../latar/Kamar";
import {
  KamarSebelahBelakang,
  KamarSebelahDepan,
  KamarSebelahTengah,
} from "../../latar/KamarSebelah";
import { LorongBelakang, LorongDepan, LorongTengah } from "../../latar/Lorong";
import { Subtitle } from "../../Subtitle";
import { ArahHadap, KEPALA_ABOVE_ROOT, Tokoh } from "../../Tokoh";
import {
  Pose,
  ancang,
  bingung,
  campurPose,
  diam,
  guling,
  jinjit,
  kaget,
  lemas,
  lompat,
  lompat_naik,
  menang,
  mendarat,
  ngumpet,
  raih,
  santai1,
  santai2,
  tahanNapas,
  tekan,
  tergeletak,
  tunjukBawah,
} from "../../pose";
import { BIRU_TUA } from "../../warna";
import { Watermark } from "../../Watermark";
import { HudSvg, HudTeks } from "./Hud";
import { NASKAH } from "./naskah";
import { Sampul } from "./Sampul";
import {
  BayanganMama,
  GunungCucian,
  LedakanCahaya,
  PonselRaksasa,
  SandalRaksasa,
} from "./properti";
import suara from "./suara-data.json";
import {
  BATAS_SHOT,
  DURASI_EPISODE,
  FPS,
  LOKASI_SHOT,
  MULAI_SHOT,
  hitungKamera,
  shotPadaFrame,
} from "./sutradara";

/** Durasi episode mengikuti data suara plus ekor CTA di shot terakhir. */
export const durasiEp01 = DURASI_EPISODE;
export const fpsEp01 = suara.fps;

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

/** Batas maksimal telapak kaki di dunia; di atasnya ada area subtitle. */
const LANTAI_Y = 1300;
const PONSEL_X = 724;
const PONSEL_Y = 900;
const PONSEL_PUTAR = 2.5;

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

const halus = (t: number) => {
  const k = jepit(t);
  return k * k * (3 - 2 * k);
};

/** Progres transisi halus 0..1 antara dua waktu (dalam frame shot). */
const transisi = (t: number, mulai: number, selesai: number) =>
  halus(jepit((t - mulai) / Math.max(0.001, selesai - mulai)));

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Memilih pose berdasarkan tahapan waktu shot, dengan transisi halus. */
const poseBertahap = (
  t: number,
  daftar: { mulai: number; pose: Pose; transisi?: number }[],
): Pose => {
  let hasil = daftar[0].pose;
  for (let i = 1; i < daftar.length; i++) {
    const tahap = daftar[i];
    if (t <= tahap.mulai) break;
    const k = halus(jepit((t - tahap.mulai) / (tahap.transisi ?? 4)));
    hasil = campurPose(hasil, tahap.pose, k);
  }
  return hasil;
};

/**
 * Jarak vertikal lokal dari pinggul ke telapak kaki paling bawah pada pose
 * tertentu. Dipakai untuk menapakkan kaki tepat di lantai (LANTAI_Y).
 */
const turunKaki = (pose: Pose): number => {
  const rad = (derajat: number) => (derajat * Math.PI) / 180;
  const satuKaki = (pinggul: number, lutut: number) =>
    8 +
    100 * Math.cos(rad(pinggul)) +
    104 * Math.cos(rad(pinggul + lutut));
  return Math.max(
    satuKaki(pose.pinggulKiri, pose.lututKiri),
    satuKaki(pose.pinggulKanan, pose.lututKanan),
  );
};

/** Posisi pinggul agar telapak kaki terendah tepat di lantai (maks y=1300). */
const tapak = (pose: Pose, gepeng = 1, naik = 0): number =>
  LANTAI_Y - naik - turunKaki(pose) * gepeng;

/**
 * Amplop suara yang naik cepat saat mulut terbuka dan meluruh halus
 * saat hening, supaya lengan tidak bergerak mendadak.
 */
const hitungEnvelope = (sampai: number, amp: number[]): number => {
  let envelope = 0;
  for (let i = 0; i <= sampai && i < amp.length; i++) {
    const nilaiAmp = amp[i];
    const target = nilaiAmp > 0.08 ? Math.min(1, 0.35 + nilaiAmp * 0.65) : 0;
    const kecepatan = target > envelope ? 0.45 : 0.16;
    envelope += (target - envelope) * kecepatan;
  }
  return envelope;
};

export const Adegan: React.FC = () => {
  const frame = useCurrentFrame();

  // Penutup 15 frame di akhir episode: tampilkan sampul tanpa menggeser
  // waktu suara maupun subtitle (keduanya selesai tepat di DURASI_EPISODE).
  if (frame >= DURASI_EPISODE) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: BIRU_TUA,
          fontFamily: HURUF,
          overflow: "hidden",
        }}
      >
        <Sampul />
        <Watermark />
      </AbsoluteFill>
    );
  }

  // Data suara menentukan mulut, gerak tangan, dan ekspresi.
  const amp = suara.amp;
  const mulutSuara = jepit(amp[Math.min(frame, amp.length - 1)] ?? 0);

  // Mata merem sebentar setiap 90 frame (frame 0, 90, 180, ...).
  const mataKedip = frame % 90 >= 4;

  // Kepala miring dan badan naik turun dengan gerak halus.
  const miringDasar = Math.sin(frame / 12) * 3;

  // Tangan bergerak santai saat ada suara, kembali ke pose diam saat hening.
  const envelope = hitungEnvelope(frame, amp);
  const ayunan = (Math.sin(frame / 11) + 1) / 2;
  const poseSantai = campurPose(santai1, santai2, ayunan);
  const poseDasar: Pose = campurPose(diam, poseSantai, envelope);

  // ---- Penentuan shot: satu shot untuk tiap kalimat naskah ----
  const shot = shotPadaFrame(frame);
  const mulai = MULAI_SHOT[shot];
  const t = frame - mulai;
  const durasi = BATAS_SHOT[shot + 1] - mulai;
  const lokasi = LOKASI_SHOT[shot];

  // ---- Keadaan tokoh dan panggung, dihitung ulang dari frame saat ini ----
  let pose: Pose = poseDasar;
  let x = 540;
  let yPaksa: number | null = null;
  let skala = 1;
  let putar = 0;
  let hadap: ArahHadap = "kanan";
  let gepeng = 1;
  let naik = 0;
  let panik = 0;
  let membiru = 0;
  let pipi = 0;
  let mulut = mulutSuara;
  let mata = mataKedip;
  let miring = miringDasar;
  let tampilBaterai = true;
  let baterai = 1;
  let bateraiKedip = true;

  let geser = 0;
  let gelap = 0;
  let kilat = 0;
  let judulOpasitas = 1;

  let rxBayangan: number | null = null;
  let opBayangan: number | null = null;
  let xBayangan: number | null = null;
  let yBayangan = LANTAI_Y - 2;

  let ponselAktif = false;
  let ponselTekan = 0;
  let ponselRedup = 0;
  let ponselTurun = 0;

  let cucianAktif = false;
  let sandalAktif = false;
  let sandalTerlempar = 0;
  let mamaAktif = false;
  let mamaX = 1600;
  let mamaOpasitas = 0;
  let ledakanAktif = false;
  let ledakanT = -1;
  let sorotCharger = 0;

  // Efek tambahan: garis kecepatan, debu, keringat, benturan, dan teks komik.
  const debu: { x: number; y: number; k: number; skala: number }[] = [];
  const benturan: Benturan[] = [];
  let kecepatan = 0;
  let arahKecepatan: ArahHadap = "kanan";
  let keringat = 0;

  switch (shot) {
    case 0: {
      // "Lo punya sepuluh detik sebelum HP lo mati."
      // Kamar Icul: panik di tempat, pose berganti tiap detik.
      geser = Math.sin(t / 18) * 8;
      x =
        interpolate(t, [0, 30, 60, 90], [528, 566, 514, 548], OPSI_JEPIT) +
        Math.sin(t * 2.1) * 4 * (0.3 + t / 100);
      pose = poseBertahap(t, [
        { mulai: 0, pose: kaget },
        { mulai: 30, pose: bingung, transisi: 5 },
        { mulai: 60, pose: raih, transisi: 5 },
      ]);
      panik = 1;
      keringat = 1;
      miring = miringDasar + Math.sin(t * 1.3) * 6;
      break;
    }
    case 1: {
      // "Baterai gue tinggal satu persen."
      // Menunjukkan baterai, lalu percaya diri, lalu lemas.
      geser = interpolate(t, [0, 70], [-20, 28], OPSI_JEPIT);
      x = interpolate(t, [0, 22, 48, 70], [452, 458, 596, 578], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: raih },
        { mulai: 22, pose: menang, transisi: 5 },
        { mulai: 48, pose: lemas, transisi: 6 },
      ]);
      panik = interpolate(t, [0, 10, 24, 45, 70], [0.6, 0.9, 0.25, 0.4, 0.55], OPSI_JEPIT);
      keringat = 0.85 * panik;
      miring = miringDasar + Math.sin(t / 9) * 4;
      break;
    }
    case 2: {
      // "Charger ada di kamar sebelah."
      // Lorong: mengintip, menunjuk ke ujung lorong, lalu melangkah mantap.
      geser = interpolate(t, [0, 52], [120, 520], OPSI_JEPIT);
      x = interpolate(t, [0, 18, 36, 52], [312, 342, 438, 512], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: jinjit },
        { mulai: 16, pose: raih, transisi: 5 },
        { mulai: 34, pose: tekan, transisi: 5 },
      ]);
      gepeng = interpolate(t, [0, 16, 34, 52], [1.04, 1.02, 1, 1.01], OPSI_JEPIT);
      break;
    }
    case 3: {
      // "Jaraknya lima meter."
      // Lari cepat ke kanan menyusuri lorong yang melesat ke belakang.
      geser = interpolate(t, [0, durasi], [0, 2600], {
        ...OPSI_JEPIT,
        easing: Easing.inOut(Easing.quad),
      });
      x = interpolate(t, [0, durasi], [238, 652], {
        ...OPSI_JEPIT,
        easing: Easing.inOut(Easing.quad),
      });
      const lari = siklusLari(frame);
      pose = lari.pose;
      naik = lari.naik;
      gepeng = lari.gepeng;
      kecepatan = 0.85;
      arahKecepatan = "kanan";
      keringat = 0.45;
      break;
    }
    case 4: {
      // "Rasanya lima kilometer."
      // Lari tanpa ujung: ke kanan, balik ke kiri, lalu ke kanan lagi.
      // Di tengah shot Icul melompat 2x lebih tinggi dari lompatan biasa
      // sambil berputar 360 derajat di udara, lalu mendarat dan lanjut lari.
      geser = interpolate(t, [0, durasi], [0, 6800], {
        ...OPSI_JEPIT,
        easing: Easing.in(Easing.quad),
      });
      x = interpolate(t, [0, 34, 68, durasi], [238, 618, 356, 672], {
        ...OPSI_JEPIT,
        easing: Easing.inOut(Easing.quad),
      });
      hadap = t >= 34 && t < 68 ? "kiri" : "kanan";
      const lari = siklusLari(frame);
      // Lompatan dipercepat sedikit agar tidak terasa lambat/melayang.
      const PACU_LOMPAT = 1.2;
      const tLompat = (t - 14) * PACU_LOMPAT;
      if (t >= 14 && tLompat < DURASI_LOMPAT) {
        const lompatanIni = lompatan(tLompat, lari.pose);
        pose = lompatanIni.pose;
        naik = lompatanIni.naik * 2;
        gepeng = lompatanIni.gepeng;
        const udara = jepit((tLompat - DURASI_ANCANG) / DURASI_UDARA);
        putar = 360 * halus(udara);
      } else {
        pose = lari.pose;
        naik = lari.naik;
        gepeng = lari.gepeng;
      }
      panik = 0.4;
      keringat = 0.65;
      kecepatan = 0.95;
      arahKecepatan = t >= 34 && t < 68 ? "kiri" : "kanan";
      break;
    }
    case 5: {
      // "Gue matiin data."
      // Menekan tombol HP raksasa; layar mulai meredup.
      geser = Math.sin(t / 10) * 6;
      ponselAktif = true;
      x = interpolate(t, [0, 8, 20, 30], [420, 434, 470, 474], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: raih },
        { mulai: 8, pose: tekan, transisi: 4 },
      ]);
      ponselTekan = transisi(t, 10, 13);
      ponselRedup = interpolate(t, [12, 30], [0, 0.55], OPSI_JEPIT);
      panik = 0.3;
      break;
    }
    case 6: {
      // "Gue turunin layar."
      // Mendorong layar HP turun sampai gelap; badan ikut mengempis.
      geser = Math.sin(t / 9) * 5;
      ponselAktif = true;
      ponselTekan = 1;
      ponselRedup = interpolate(t, [0, 22, 32], [0.55, 0.86, 0.95], OPSI_JEPIT);
      ponselTurun = interpolate(t, [0, 24, 32], [0, 0.9, 1], {
        ...OPSI_JEPIT,
        easing: Easing.inOut(Easing.quad),
      });
      x = interpolate(t, [0, 10, 22, 32], [474, 480, 512, 506], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: tekan },
        { mulai: 10, pose: ancang, transisi: 6 },
        { mulai: 22, pose: tekan, transisi: 5 },
      ]);
      gepeng = interpolate(t, [10, 22, 32], [1, 0.86, 0.9], OPSI_JEPIT);
      keringat = 0.35;
      break;
    }
    case 7: {
      // "Gue bahkan berhenti bernapas."
      // Menahan napas: badan kaku, berganti pose tiap detik, muka membiru,
      // pipi menggembung, dan badan sedikit membesar.
      geser = Math.sin(t / 22) * 10;
      x =
        interpolate(t, [0, 28, 56, 86, 117], [540, 560, 512, 552, 540], OPSI_JEPIT) +
        Math.sin(t * 2.1) * (t / 117) * 5;
      pose = poseBertahap(t, [
        { mulai: 0, pose: tahanNapas },
        { mulai: 28, pose: jinjit, transisi: 6 },
        { mulai: 56, pose: kaget, transisi: 6 },
        { mulai: 86, pose: tahanNapas, transisi: 6 },
      ]);
      membiru = interpolate(t, [10, 72], [0, 1], OPSI_JEPIT);
      pipi = interpolate(t, [18, 66], [0, 1], OPSI_JEPIT);
      gepeng = 1 + 0.08 * pipi + 0.015 * Math.sin(t / 4);
      mulut = 0.05; // mulut terkunci menahan napas
      panik = interpolate(t, [0, 45, 90], [0.25, 0.7, 1], OPSI_JEPIT);
      keringat = interpolate(t, [0, 35, 90], [0.2, 0.6, 1], OPSI_JEPIT);
      miring = miringDasar + Math.sin(t / 5) * 3;
      break;
    }
    case 8: {
      // "Lompat lewat cucian."
      // Lari, ancang-ancang, salto melewati gunung cucian, lalu mendarat.
      geser = interpolate(t, [0, durasi], [4800, 9000], OPSI_JEPIT);
      x =
        t < 2
          ? interpolate(t, [0, 2], [220, 288], OPSI_JEPIT)
          : interpolate(t, [2, 8, 26, 34], [288, 336, 842, 878], {
              ...OPSI_JEPIT,
              easing: Easing.inOut(Easing.quad),
            });
      if (t < 2) {
        const lari = siklusLari(frame);
        pose = lari.pose;
        naik = lari.naik;
        gepeng = lari.gepeng;
      } else {
        const tJ = t - 2;
        const lompatanIni = lompatan(tJ, diam);
        pose = lompatanIni.pose;
        // Lompatan salto diberi tinggi ekstra agar tubuh melewati gunung cucian.
        naik = lompatanIni.naik * 2;
        gepeng = lompatanIni.gepeng;
        const udara = jepit((tJ - DURASI_ANCANG) / DURASI_UDARA);
        putar = 360 * halus(udara);
      }
      hadap = "kanan";
      tampilBaterai = false;
      cucianAktif = true;
      kecepatan = t < 8 ? 0.8 : 0;
      arahKecepatan = "kanan";
      if (t >= 8 && t < 26) keringat = 0.4;
      if (t >= 26) {
        debu.push({ x: 842, y: LANTAI_Y - 2, k: (t - 26) / 9, skala: 1.15 });
      }
      if (t >= 26) benturan.push({ mulai: 26, kekuatan: 24 });
      break;
    }
    case 9: {
      // "Guling lewat sandal."
      // Lari, berguling dua putaran melewati sandal, mendarat, lalu waspada.
      geser = interpolate(t, [0, 18, 56, 76, durasi], [0, 2600, 4400, 5100, 5100], {
        ...OPSI_JEPIT,
        easing: Easing.out(Easing.quad),
      });
      if (t < 18) {
        x = interpolate(t, [0, 18], [250, 420], OPSI_JEPIT);
        const lari = siklusLari(frame);
        pose = lari.pose;
        naik = lari.naik;
        gepeng = lari.gepeng;
        kecepatan = 0.8;
        arahKecepatan = "kanan";
      } else if (t < 56) {
        const u = jepit((t - 18) / 38);
        const e = halus(u);
        x = lerp(420, 850, e);
        putar = 720 * e;
        const radPutar = (putar * Math.PI) / 180;
        const skalaGuling = 0.84;
        skala = skalaGuling;
        pose = guling;
        gepeng = 1;
        naik = 0;
        const yTapakGuling = LANTAI_Y - turunKaki(guling) * skalaGuling;
        const cosPutar = Math.max(0, Math.cos(radPutar));
        yPaksa = 932 + (yTapakGuling - 932) * cosPutar * cosPutar;
        tampilBaterai = false;
        rxBayangan = 152;
        opBayangan = 0.25;
        yBayangan = LANTAI_Y - 4;
      } else if (t < 70) {
        const k = jepit((t - 56) / 14);
        x = lerp(850, 862, k);
        pose = campurPose(mendarat, diam, halus(jepit((k - 0.35) / 0.65)));
        naik = 4 * 58 * k * (1 - k);
        gepeng = interpolate(k, [0, 0.25, 0.75, 1], [0.84, 1.04, 1, 1], OPSI_JEPIT);
        putar = 0;
      } else {
        x = interpolate(t, [70, 78, durasi], [862, 846, 812], OPSI_JEPIT);
        pose = poseBertahap(t, [
          { mulai: 70, pose: diam },
          { mulai: 78, pose: kaget, transisi: 5 },
        ]);
        putar = 0;
      }
      sandalAktif = t >= 12;
      sandalTerlempar = Math.sin(Math.PI * jepit((t - 30) / 26));
      if (t >= 56) {
        debu.push({ x: 850, y: LANTAI_Y - 2, k: (t - 56) / 12, skala: 1.1 });
        benturan.push({ mulai: 56, kekuatan: 21 });
      }
      break;
    }
    case 10: {
      // "Hindari Mama yang mau nyuruh ke warung."
      // Kaget, mendadak ngumpet sambil gemetaran, lalu mengintip saat
      // bayangan raksasa Mama lewat.
      geser = interpolate(t, [0, 8, 22], [260, 70, 0], {
        ...OPSI_JEPIT,
        easing: Easing.out(Easing.quad),
      });
      if (t < 7) {
        x = 826;
        pose = diam;
      } else if (t < 16) {
        x = interpolate(t, [7, 16], [826, 840], OPSI_JEPIT);
        pose = kaget;
        const u = jepit((t - 7) / 9);
        naik = 4 * 24 * u * (1 - u);
      } else if (t < 26) {
        const k = halus(jepit((t - 16) / 10));
        x = lerp(840, 754, k);
        pose = campurPose(kaget, ngumpet, k);
        gepeng = lerp(1, 0.8, k);
      } else if (t < 64) {
        const kPeek = halus(jepit((t - 50) / 14));
        const xMeringkuk = interpolate(t, [26, 50], [754, 734], OPSI_JEPIT);
        x = lerp(xMeringkuk, 752, kPeek) + Math.sin(t * 2.3) * 4 * (1 - kPeek);
        pose = campurPose(ngumpet, kaget, kPeek);
        gepeng = lerp(0.78, 0.9, kPeek);
        putar = Math.sin(t * 2.4) * 3.2 * (1 - kPeek);
      } else {
        x = interpolate(t, [64, 88], [752, 812], {
          ...OPSI_JEPIT,
          easing: Easing.out(Easing.quad),
        });
        pose = poseBertahap(t, [
          { mulai: 64, pose: kaget },
          { mulai: 76, pose: diam, transisi: 8 },
        ]);
      }
      mamaAktif = t >= 4 && t <= 68;
      mamaX = interpolate(t, [4, 66], [1460, -560], OPSI_JEPIT);
      mamaOpasitas =
        0.56 * interpolate(t, [4, 11, 55, 66], [0, 1, 1, 0], OPSI_JEPIT);
      mata = t >= 24 && t <= 54 ? false : mataKedip;
      keringat = t >= 7 && t <= 76 ? 0.8 : 0;
      break;
    }
    case 11: {
      // "Charger dapet!"
      // Gerak lambat: Icul melayang pelan sambil meraih charger.
      geser = interpolate(t, [0, 29], [-30, 22], OPSI_JEPIT);
      const k = halus(jepit(t / 29));
      x = lerp(566, 630, k) + Math.sin(t / 7) * 3;
      yPaksa = interpolate(t, [0, 29], [1016, 980], OPSI_JEPIT) + Math.cos(t / 9) * 5;
      putar =
        interpolate(t, [0, 29], [32, 46], OPSI_JEPIT) + Math.sin(t / 8) * 1.4;
      pose = poseBertahap(t, [
        { mulai: 0, pose: raih },
        { mulai: 17, pose: lompat_naik, transisi: 5 },
      ]);
      gepeng = 1.03;
      panik = 0.55;
      rxBayangan = 94;
      opBayangan = 0.14;
      xBayangan = x + 185;
      yBayangan = LANTAI_Y - 4;
      sorotCharger = 0.55 + 0.2 * Math.sin(frame / 5);
      keringat = 0.55;
      break;
    }
    case 12: {
      // "Colok!"
      // Menancapkan charger, ledakan cahaya, baterai penuh, lalu pose menang.
      geser = interpolate(t, [0, 24, 58], [-22, 8, 28], OPSI_JEPIT);
      if (t < 9) {
        const k = jepit(t / 9);
        x = lerp(632, 694, k);
        yPaksa = lerp(980, 1016, k);
        putar = lerp(46, 10, halus(k));
        pose = poseBertahap(t, [
          { mulai: 0, pose: raih },
          { mulai: 4, pose: tekan, transisi: 3 },
        ]);
      } else if (t < 21) {
        const v = jepit((t - 9) / 12);
        pose = campurPose(tekan, kaget, halus(jepit((t - 9) / 4)));
        naik = 4 * 150 * v * (1 - v);
        x = lerp(694, 636, halus(v));
        putar = interpolate(v, [0, 0.5, 1], [10, -16, 6], OPSI_JEPIT);
        gepeng = interpolate(v, [0, 0.35, 0.8, 1], [1, 1.07, 0.96, 1], OPSI_JEPIT);
      } else {
        pose = poseBertahap(t, [
          { mulai: 21, pose: kaget },
          { mulai: 24, pose: menang, transisi: 5 },
        ]);
        x = interpolate(t, [21, 29, 58], [636, 566, 552], OPSI_JEPIT);
        putar =
          interpolate(t, [21, 29, 58], [6, 0, 2], OPSI_JEPIT) +
          Math.sin(t / 5) * 1.5;
        const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 46 && t < 56 ? (t - 46) / 10 : null;
        if (hop !== null) {
          naik = 4 * 82 * hop * (1 - hop);
          gepeng = 1 + 0.05 * Math.sin(Math.PI * hop);
        }
      }
      hadap = "kanan";
      ledakanAktif = t >= 9;
      ledakanT = t - 9;
      kilat = interpolate(t, [8, 10.5, 15, 24], [0, 0.96, 0.5, 0], OPSI_JEPIT);
      if (t >= 20) {
        debu.push({ x: 660, y: LANTAI_Y - 2, k: (t - 20) / 10, skala: 1.2 });
        benturan.push({ mulai: 20, kekuatan: 13 });
      }
      if (t >= 9) benturan.push({ mulai: 9, kekuatan: 32 });
      keringat = t >= 9 && t < 24 ? 0.9 : 0.25;
      // Listrik mati: baterai tidak terisi dan tetap lowbat 1%.
      baterai = 1;
      bateraiKedip = true;
      sorotCharger = t < 9 ? 0.8 + 0.15 * Math.sin(frame / 4) : 0;
      break;
    }
    case 13: {
      // "Selamat!"
      // Lompat kecil, pose menang, lalu pose bintang dan menang lagi.
      geser = interpolate(t, [0, 36], [36, 8], OPSI_JEPIT);
      const v = jepit((t - 4) / 22);
      naik = v > 0 && v < 1 ? 4 * 86 * v * (1 - v) : 0;
      x = interpolate(t, [0, 12, 24, 36], [548, 512, 584, 540], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: menang },
        { mulai: 17, pose: lompat, transisi: 4 },
        { mulai: 28, pose: menang, transisi: 4 },
      ]);
      putar =
        Math.sin(t / 6) * 4 +
        interpolate(t, [0, 18, 36], [-3, 3, -2], OPSI_JEPIT);
      gepeng = 1 + 0.05 * Math.sin(Math.PI * v);
      if (t >= 26) {
        debu.push({ x: 578, y: LANTAI_Y - 2, k: (t - 26) / 9, skala: 0.95 });
        benturan.push({ mulai: 26, kekuatan: 12 });
      }
      baterai = 1;
      bateraiKedip = true;
      break;
    }
    case 14: {
      // "Terus kenapa nggak ngisi?"
      // Semua berhenti mendadak; pose membeku lalu berubah bingung.
      pose = campurPose(menang, bingung, transisi(t, 0, 5));
      baterai = 1;
      bateraiKedip = true;
      break;
    }
    case 15: {
      // "Oh."
      // Tetap membeku, pose bingung lalu kaget sadar, lalu lunglai.
      x = interpolate(t, [0, 24, 52, 88], [540, 558, 556, 520], OPSI_JEPIT);
      pose = poseBertahap(t, [
        { mulai: 0, pose: bingung },
        { mulai: 24, pose: kaget, transisi: 5 },
        { mulai: 54, pose: lemas, transisi: 8 },
      ]);
      gepeng = interpolate(t, [0, 24, 54, 88], [1, 1.03, 1.02, 0.94], OPSI_JEPIT);
      putar = interpolate(t, [0, 30, 62, 88], [0, -3, 2.5, 0], OPSI_JEPIT);
      const jendelaOh = transisi(t, 14, 22) * (1 - transisi(t, 44, 54));
      mulut = lerp(mulutSuara, 0.62, jendelaOh);
      miring = miringDasar + Math.sin(t / 9) * 2;
      keringat = t >= 24 && t < 56 ? 0.45 : 0;
      baterai = 1;
      bateraiKedip = true;
      break;
    }
    case 16: {
      // "Listriknya mati."
      // Lampu berkedip, lalu gelap total. Hanya mata yang terlihat;
      // mata itu terjatuh dan tergeletak.
      const terang = interpolate(
        t,
        [0, 3, 6, 9, 12, 15, 18, 21, 24, 95],
        [1, 0.85, 0.2, 0.9, 0.15, 0.8, 0.1, 0.55, 0, 0],
        OPSI_JEPIT,
      );
      gelap = 1 - terang;
      baterai = 1;
      bateraiKedip = true;
      if (t < 24) {
        pose = poseBertahap(t, [
          { mulai: 0, pose: kaget },
          { mulai: 9, pose: bingung, transisi: 5 },
          { mulai: 19, pose: lemas, transisi: 5 },
        ]);
        x = interpolate(t, [0, 9, 18, 24], [540, 540, 522, 526], OPSI_JEPIT);
        putar = Math.sin(t * 0.9) * 2;
        panik = interpolate(t, [0, 12, 24], [0.3, 0.6, 0.8], OPSI_JEPIT);
      } else if (t < 46) {
        x = 526 + Math.sin(t * 2.2) * 4;
        yPaksa = tapak(diam, 1, 0);
        putar = Math.sin(t * 1.8) * 2;
        pose = diam;
        panik = 0.85;
      } else if (t < 66) {
        const k = jepit((t - 46) / 20);
        const jatuh = k * k;
        x = lerp(526, 760, jatuh);
        yPaksa = lerp(tapak(diam, 1, 0), 1160, jatuh) + Math.sin(k * 9) * 4;
        putar = lerp(0, -90, jatuh);
        pose = diam;
        panik = 0.9;
      } else {
        const k = jepit((t - 66) / 8);
        x = 760 + Math.sin(t / 5) * 1.5;
        yPaksa = 1160 - 24 * Math.sin(Math.PI * k);
        putar = -90 + Math.sin(Math.PI * k) * 4;
        pose = diam;
        panik = 0.9;
      }
      mata = t < 22 ? mataKedip : t < 82 ? true : false;
      if (t >= 24) {
        mulut = 0;
        miring = 0;
      }
      tampilBaterai = false;
      keringat = t < 24 ? interpolate(t, [0, 24], [0.5, 0.85], OPSI_JEPIT) : 0;
      if (t >= 66) benturan.push({ mulai: 66, kekuatan: 10 });
      judulOpasitas = 1 - gelap * 0.72;
      break;
    }
    case 17: {
      // "Lo pernah se-apes ini?"
      // Icul tergeletak, lalu bangun duduk dan menatap penonton.
      geser = interpolate(t, [0, 50], [28, 0], OPSI_JEPIT);
      const bangun = halus(jepit((t - 12) / 18));
      const tanya = halus(jepit((t - 30) / 12));
      x = interpolate(t, [0, 12, 30, 50], [700, 700, 636, 566], OPSI_JEPIT);
      pose = campurPose(tergeletak, lemas, bangun);
      pose = campurPose(pose, bingung, tanya);
      putar = lerp(-90, 0, bangun) + lerp(0, 3, tanya);
      yPaksa = lerp(1160, tapak(pose, 0.96, 0), bangun);
      gepeng = lerp(1, 0.96, bangun);
      tampilBaterai = true;
      baterai = 1;
      bateraiKedip = true;
      miring = miringDasar + Math.sin(t / 8) * 2.5 * tanya;
      rxBayangan = lerp(195, 166, bangun);
      xBayangan = lerp(640, x, bangun);
      opBayangan = lerp(0.24, 0.3, bangun);
      yBayangan = LANTAI_Y - 3;
      break;
    }
    case 18:
    default: {
      // "Cerita di komen."
      // Icul muncul dari bawah layar dengan pegas, lalu menunjuk ke bawah
      // berulang kali selama ekor CTA agar penonton sempat mencerna ajakannya.
      const pop = spring({
        frame: t,
        fps: FPS,
        config: { damping: 12, stiffness: 320, mass: 0.45 },
      });
      if (t < 4) {
        pose = campurPose(lompat_naik, tunjukBawah, halus(jepit(t / 4)));
      } else {
        // Gerakan menusuk-nusuk ke bawah: lengan kanan, bahu, dan lutut
        // berayun pelan supaya tokoh tetap hidup selama shot diperpanjang.
        const ayun = (Math.sin((t - 4) / 7) + 1) / 2;
        pose = {
          ...tunjukBawah,
          bahuKanan: tunjukBawah.bahuKanan + 10 * ayun,
          sikuKanan: tunjukBawah.sikuKanan - 8 * ayun,
          pinggulKiri: tunjukBawah.pinggulKiri + 3 * ayun,
          pinggulKanan: tunjukBawah.pinggulKanan - 3 * ayun,
        };
      }
      putar =
        t < 16
          ? interpolate(t, [0, 6, 16], [8, -4, 0], OPSI_JEPIT)
          : Math.sin((t - 16) / 9) * 2.2;
      gepeng = lerp(1.12, 1, jepit(pop)) + 0.015 * Math.sin(t / 6);
      yPaksa = lerp(2080, tapak(pose, gepeng, 0), pop);
      baterai = 1;
      bateraiKedip = true;
      mata = true;
      mulut = Math.max(mulutSuara, 0.35 + 0.08 * Math.sin(t / 5));
      miring = miringDasar + Math.sin(t / 7) * 2;
      panik = 0.25;
      rxBayangan = 165;
      xBayangan = 540;
      yBayangan = LANTAI_Y - 3;
      opBayangan = 0.3 * jepit((pop - 0.15) / 0.6);
      keringat = 0.25;
      if (t >= 9) {
        debu.push({ x: 540, y: LANTAI_Y - 2, k: (t - 9) / 9, skala: 1 });
        benturan.push({ mulai: 9, kekuatan: 12 });
      }
      break;
    }
  }

  // ---- Teks komik di koordinat layar, aman di atas area subtitle ----
  const teksKomik: {
    teks: string;
    x: number;
    y: number;
    mulai: number;
    durasi: number;
    rotasi?: number;
    skala?: number;
    warna?: string;
  }[] = [];
  if (shot === 8) {
    teksKomik.push({
      teks: "WUSH!",
      x: 800,
      y: 560,
      mulai: 8,
      durasi: 20,
      rotasi: 8,
      skala: 1.15,
      warna: "#7DD3FC",
    });
    teksKomik.push({
      teks: "BRUK!",
      x: 300,
      y: 1090,
      mulai: 26,
      durasi: 18,
      rotasi: -7,
      skala: 1.05,
      warna: "#FDBA74",
    });
  }
  if (shot === 9) {
    teksKomik.push({
      teks: "WUSH!",
      x: 810,
      y: 570,
      mulai: 18,
      durasi: 18,
      rotasi: 9,
      skala: 1.05,
      warna: "#7DD3FC",
    });
    teksKomik.push({
      teks: "BRUK!",
      x: 300,
      y: 1080,
      mulai: 56,
      durasi: 16,
      rotasi: -6,
      skala: 1.05,
      warna: "#FDBA74",
    });
  }
  if (shot === 12) {
    teksKomik.push({
      teks: "CETEK!",
      x: 730,
      y: 530,
      mulai: 8,
      durasi: 26,
      rotasi: -6,
      skala: 1.2,
      warna: "#FDE047",
    });
  }
  if (shot === 13) {
    teksKomik.push({
      teks: "BRUK!",
      x: 300,
      y: 1085,
      mulai: 26,
      durasi: 12,
      rotasi: -6,
      skala: 0.95,
      warna: "#FDBA74",
    });
  }

  // Posisi akhir pinggul: dihitung dari tapak kaki agar tidak melewati lantai.
  const y = yPaksa ?? tapak(pose, gepeng, naik);

  // Titik wajah dan mata di dunia, dipakai untuk fokus kamera.
  const radPutar = (putar * Math.PI) / 180;
  const faceX = x + Math.sin(radPutar) * KEPALA_ABOVE_ROOT * gepeng * skala;
  const faceY = y - Math.cos(radPutar) * KEPALA_ABOVE_ROOT * gepeng * skala;
  const mataX =
    x + Math.sin(radPutar) * (KEPALA_ABOVE_ROOT + 14) * gepeng * skala;
  const mataY =
    y - Math.cos(radPutar) * (KEPALA_ABOVE_ROOT + 14) * gepeng * skala;

  // Kamera selalu bergerak: zoom, geser, dan miring mengikuti shot.
  const kamera = hitungKamera(
    shot,
    t,
    durasi,
    { x, y, faceX, faceY, mataX, mataY, naik, gepeng: gepeng * skala, putar },
    frame,
  );
  const getaran = hitungGetaran(t, benturan);
  const transformKamera = `translate(${540 + getaran.x} ${kamera.layarY + getaran.y}) rotate(${kamera.rot + getaran.rot}) scale(${kamera.zoom}) translate(${-kamera.x} ${-kamera.y})`;

  // Bayangan tokoh di lantai.
  const xBy = xBayangan ?? x;
  const rxBy = rxBayangan ?? Math.max(70, 172 * skala - naik * 1.5);
  const opBy = opBayangan ?? Math.max(0.06, 0.3 - naik * 0.0055);
  const tampilBayangan = !(shot === 16 && gelap > 0.75);
  const tampilTokoh = !(shot === 16 && gelap > 0.6);
  const tampilMataGelap = shot === 16 && gelap > 0.55;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BIRU_TUA,
        fontFamily: HURUF,
        overflow: "hidden",
      }}
    >
      {/* Suara, musik latar volume 0.12, dan efek.mp3 tiap ganti shot */}
      <Audio src={staticFile("ep01/suara.mp3")} />
      <AudioEfek mulaiShot={MULAI_SHOT} />

      {/* Satu layar SVG: dunia di dalam kamera + HUD di luar kamera */}
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <g transform={transformKamera}>
          {/* ---- Tiga lapis latar belakang sesuai lokasi ---- */}
          {lokasi === "kamar-icul" ? (
            <>
              <LapisanBelakang geser={geser} />
              <LapisanTengah geser={geser} />
            </>
          ) : null}
          {lokasi === "lorong" ? (
            <>
              <LorongBelakang geser={geser} />
              <LorongTengah geser={geser} />
            </>
          ) : null}
          {lokasi === "kamar-sebelah" ? (
            <>
              <KamarSebelahBelakang geser={geser} />
              <KamarSebelahTengah geser={geser} />
            </>
          ) : null}

          {/* ---- Properti dunia di belakang tokoh ---- */}
          {mamaAktif ? (
            <BayanganMama
              x={mamaX}
              y={LANTAI_Y - 14}
              skala={1.42}
              opacity={mamaOpasitas}
            />
          ) : null}
          {cucianAktif ? <GunungCucian x={596} y={LANTAI_Y} skala={0.82} /> : null}
          {sandalAktif ? (
            <SandalRaksasa
              x={606}
              y={LANTAI_Y}
              skala={1.15}
              terlempar={sandalTerlempar}
            />
          ) : null}
          {ponselAktif ? (
            <PonselRaksasa
              x={PONSEL_X}
              y={PONSEL_Y}
              putar={PONSEL_PUTAR}
              redup={ponselRedup}
              turun={ponselTurun}
              tekanan={ponselTekan}
            />
          ) : null}
          {sorotCharger > 0 ? (
            <g>
              <circle
                cx={894}
                cy={900}
                r={112 + 22 * sorotCharger}
                fill="#FDE047"
                opacity={0.18 * sorotCharger}
              />
              <circle
                cx={894}
                cy={900}
                r={58}
                fill="#FEF9C3"
                opacity={0.36 * sorotCharger}
              />
            </g>
          ) : null}

          {/* Bayangan Icul di lantai */}
          {tampilBayangan ? (
            <ellipse
              cx={xBy}
              cy={yBayangan}
              rx={rxBy}
              ry={24}
              fill="#000000"
              opacity={opBy}
            />
          ) : null}

          {/* Tokoh Icul */}
          {tampilTokoh ? (
            <Tokoh
              x={x}
              y={y}
              skala={skala}
              putar={putar}
              hadap={hadap}
              gepeng={gepeng}
              pose={pose}
              mulut={mulut}
              mata={mata}
              miring={miring}
              baterai={baterai}
              bateraiKedip={bateraiKedip}
              panik={panik}
              membiru={membiru}
              pipi={pipi}
              tampilBaterai={tampilBaterai}
            />
          ) : null}

          {/* Efek di depan tokoh: keringat, debu, dan ledakan charger */}
          {tampilTokoh && keringat > 0.02 ? (
            <KeringatBeterbangan
              x={faceX}
              y={faceY}
              frame={frame}
              kekuatan={keringat}
              skala={skala * gepeng}
            />
          ) : null}
          {ledakanAktif ? <LedakanCahaya x={894} y={902} t={ledakanT} /> : null}
          {debu.map((d, i) => (
            <KepulanDebu key={i} x={d.x} y={d.y} k={d.k} skala={d.skala} />
          ))}

          {/* ---- Lapis depan latar sesuai lokasi ---- */}
          {lokasi === "kamar-icul" ? <LapisanDepan geser={geser} /> : null}
          {lokasi === "lorong" ? <LorongDepan geser={geser} /> : null}
          {lokasi === "kamar-sebelah" ? <KamarSebelahDepan geser={geser} /> : null}

          {/* ---- Gelap total saat listrik mati; hanya mata yang tampak ---- */}
          {gelap > 0 ? (
            <rect
              x={-2400}
              y={-1200}
              width={6000}
              height={4600}
              fill="#020617"
              opacity={gelap}
            />
          ) : null}
          {tampilMataGelap ? (
            <Tokoh
              x={x}
              y={y}
              skala={skala}
              putar={putar}
              hadap={hadap}
              gepeng={gepeng}
              hanyaMata
              mata={mata}
              panik={0.9}
              miring={0}
              tampilBaterai={false}
            />
          ) : null}
        </g>

        {/* Garis kecepatan saat lari (layar penuh, di bawah subtitle) */}
        <GarisKecepatan
          frame={frame}
          kekuatan={kecepatan}
          arah={arahKecepatan}
        />

        {/* HUD SVG di luar kamera: tanda tanya, konfeti, panah komen */}
        <HudSvg shot={shot} t={t} durasi={durasi} frame={frame} />

        {/* Teks komik di layar, tetap di bawah subtitle */}
        {teksKomik.map((k, i) => (
          <TeksKomik
            key={`${shot}-${i}`}
            teks={k.teks}
            x={k.x}
            y={k.y}
            t={t - k.mulai}
            durasi={k.durasi}
            rotasi={k.rotasi}
            skala={k.skala}
            warna={k.warna}
          />
        ))}
      </svg>

      {/* HUD teks: judul, hitung mundur, papan jarak, lencana */}
      <HudTeks
        shot={shot}
        t={t}
        durasi={durasi}
        frame={frame}
        pipi={pipi}
        membiru={membiru}
        judulOpasitas={judulOpasitas}
      />

      {/* Kilat putih saat colok charger, di bawah subtitle */}
      <KilatPutih kekuatan={kilat} />

      {/* Subtitle dari naskah episode, selalu di atas semua lapisan */}
      <Subtitle naskah={NASKAH} />

      {/* Watermark logo studio di kiri atas */}
      <Watermark />
    </AbsoluteFill>
  );
};
