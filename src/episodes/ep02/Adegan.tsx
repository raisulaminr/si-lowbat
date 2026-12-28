import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  AudioEfek,
  Benturan,
  DURASI_EFEK_SUARA,
  KepulanDebu,
  KeringatBeterbangan,
  KilatPutih,
  TeksKomik,
  hitungGetaran,
} from "../../Efek";
import { lompatan } from "../../gerak";
import {
  EkspresiMama,
  Mama,
  POSE_MAMA,
  posisiTanganMama,
  tapakMama,
} from "../../karakter/Mama";
import {
  LapisanBelakang,
  LapisanDepan,
  LapisanTengah,
} from "../../latar/Kamar";
import {
  PintuKamarBelakang,
  PintuKamarDepan,
  PintuKamarTengah,
} from "../../latar/PintuKamar";
import {
  KECEPATAN_RUANG_TENGAH,
  RuangTengahBelakang,
  RuangTengahDepan,
  RuangTengahTengah,
} from "../../latar/RuangTengah";
import { Subtitle } from "../../Subtitle";
import { ArahHadap, KEPALA_ABOVE_ROOT, Tokoh } from "../../Tokoh";
import {
  Pose,
  campurPose,
  diam,
  kaget,
  raih,
} from "../../pose";
import { BIRU_TUA } from "../../warna";
import { Watermark } from "../../Watermark";
import { HudSvg, HudTeks } from "./Hud";
import { NASKAH } from "./naskah";
import { DURASI_PENUTUP, Sampul } from "./Sampul";
import {
  DuaBantal,
  GelasMama,
  HpIcul,
  HpMama,
  LayarIcul,
  LayarMama,
  PecahanGelas,
  SinarSenter,
} from "./properti";
import suara from "./suara-data.json";
import {
  BATAS_SHOT,
  DURASI_EPISODE,
  LOKASI_SHOT,
  MULAI_SHOT,
  hitungKamera,
  shotPadaFrame,
} from "./sutradara";

/** Durasi konten episode (tanpa penutup 15 frame). */
export const durasiEp02 = DURASI_EPISODE;
export const fpsEp02 = suara.fps;

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

/** Batas maksimal telapak kaki di dunia; di atasnya ada area subtitle. */
const LANTAI_Y = 1300;
/** Gelas "PUNYA MAMA" di ujung kiri meja kamar. */
const GELAS_X = 852;
const GELAS_Y = 1112;
/** Pusat dua bantal di lantai pintu kamar. */
const BANTAL_X = 600;
const BANTAL_SKALA = 0.95;
const TINGGI_BANTAL = 128;
const BANTAL_KIRI = BANTAL_X - 166 * BANTAL_SKALA;
const BANTAL_KANAN = BANTAL_X + 166 * BANTAL_SKALA;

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

/**
 * Jarak vertikal lokal dari pinggul ke telapak kaki paling bawah pada pose
 * tertentu. Dipakai untuk menapakkan kaki tepat di lantai.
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

/** Posisi tangan Icul dalam koordinat lokal (sebelum skala & putar badan). */
const posisiTanganIcul = (p: Pose, sisi: "kiri" | "kanan") => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const sx = sisi === "kiri" ? -72 : 72;
  const sy = -150;
  const b = sisi === "kiri" ? p.bahuKiri : p.bahuKanan;
  const s = sisi === "kiri" ? p.sikuKiri : p.sikuKanan;
  const ex = sx - 86 * Math.sin(rad(b));
  const ey = sy + 86 * Math.cos(rad(b));
  const hx = ex - 86 * Math.sin(rad(b + s));
  const hy = ey + 86 * Math.cos(rad(b + s));
  return { x: hx, y: hy };
};

/** Posisi ujung tangan Icul di koordinat dunia (tanpa putar/gepeng). */
const tanganIculDunia = (
  p: Pose,
  x: number,
  y: number,
  sisi: "kiri" | "kanan",
) => {
  const th = posisiTanganIcul(p, sisi);
  return { x: x + th.x, y: y + th.y };
};

/** Titik tengah HP Icul bila digenggam di sudut kiri-bawahnya. */
const hpDariTangan = (
  tangan: { x: number; y: number },
  skala: number,
  putar = 0,
) => {
  const rad = (putar * Math.PI) / 180;
  const lx = 108 * skala;
  const ly = -336 * skala;
  return {
    x: tangan.x + lx * Math.cos(rad) - ly * Math.sin(rad),
    y: tangan.y + lx * Math.sin(rad) + ly * Math.cos(rad),
  };
};

/** Geseran lapis tengah ruang tengah; dipakai agar properti di meja ikut lapis. */
const goyangTengah = (frame: number) => {
  const camX = Math.sin(frame / 78) * 44 + Math.sin(frame / 175) * 16;
  const camY = Math.cos(frame / 115) * 13;
  return {
    x: -camX * KECEPATAN_RUANG_TENGAH.tengah,
    y: -camY * KECEPATAN_RUANG_TENGAH.tengah,
  };
};

/* ---- Pose khas ep02 ---- */

/** Jalan pelan sambil memegang HP di tangan kanan (shot 01). */
const poseMeraba = (ayun: number): Pose => ({
  bahuKiri: 44 + 10 * ayun,
  sikuKiri: -30,
  bahuKanan: -34,
  sikuKanan: -74,
  pinggulKiri: 12 + 9 * ayun,
  lututKiri: -10 + 5 * ayun,
  pinggulKanan: -12 - 9 * ayun,
  lututKanan: 10 - 5 * ayun,
});

/** Kedua tangan terangkat waspada (shot 02 sebelum menyenggol). */
const poseJaga: Pose = {
  bahuKiri: 36,
  sikuKiri: -104,
  bahuKanan: -28,
  sikuKanan: -88,
  pinggulKiri: 8,
  lututKiri: -8,
  pinggulKanan: -8,
  lututKanan: 8,
};

/** Tangan kanan menjulur ke kanan memegang HP yang menyenggol gelas. */
const poseSenggol: Pose = {
  bahuKiri: 52,
  sikuKiri: -58,
  bahuKanan: -70,
  sikuKanan: 40,
  pinggulKiri: 14,
  lututKiri: -10,
  pinggulKanan: -14,
  lututKanan: 10,
};

/** Membeku memegang HP di tangan kanan, tangan kiri terangkat (shot 06). */
const poseBeku: Pose = {
  bahuKiri: 38,
  sikuKiri: -62,
  bahuKanan: -30,
  sikuKanan: -92,
  pinggulKiri: 4,
  lututKiri: -4,
  pinggulKanan: -4,
  lututKanan: 4,
};

/** Pose film laga A: tinju kanan ke atas, tangan kiri di pinggang. */
const poseLagaA: Pose = {
  bahuKiri: 52,
  sikuKiri: -82,
  bahuKanan: -150,
  sikuKanan: 10,
  pinggulKiri: 24,
  lututKiri: -14,
  pinggulKanan: -24,
  lututKanan: 14,
};

/** Pose film laga B: menunjuk mantap ke depan. */
const poseLagaB: Pose = {
  bahuKiri: 52,
  sikuKiri: -82,
  bahuKanan: -96,
  sikuKanan: 8,
  pinggulKiri: 28,
  lututKiri: -18,
  pinggulKanan: -28,
  lututKanan: 18,
};

/** Siaga di atas bantal: lutut menekuk, tangan terbuka menjaga keseimbangan. */
const poseSiaga: Pose = {
  bahuKiri: 68,
  sikuKiri: -26,
  bahuKanan: -68,
  sikuKanan: 26,
  pinggulKiri: -30,
  lututKiri: 54,
  pinggulKanan: -30,
  lututKanan: 54,
};

/** Bersembunyi di jemuran: jongkok di balik palang jemuran (shot 09). */
const poseJemuran: Pose = {
  bahuKiri: 30,
  sikuKiri: -110,
  bahuKanan: -30,
  sikuKanan: 110,
  pinggulKiri: -40,
  lututKiri: 80,
  pinggulKanan: -40,
  lututKanan: 80,
};

/** Merayap pelan di lantai (shot 10). */
const poseMerayap = (ayun: number): Pose => ({
  bahuKiri: 46 + ayun * 8,
  sikuKiri: -64,
  bahuKanan: -64 + ayun * 8,
  sikuKanan: -20,
  pinggulKiri: -46 + ayun * 6,
  lututKiri: 82 - ayun * 4,
  pinggulKanan: -40 - ayun * 6,
  lututKanan: 78 + ayun * 4,
});

/** Menyambar HP di atas meja (shot 10). */
const poseSambar: Pose = {
  bahuKiri: 52,
  sikuKiri: -70,
  bahuKanan: -58,
  sikuKanan: -82,
  pinggulKiri: -44,
  lututKiri: 80,
  pinggulKanan: -42,
  lututKanan: 78,
};

/** Berdiri memegang HP di tangan kanan, tangan kiri di pinggang (shot 11-13, 15-16). */
const poseBerdiriHp: Pose = {
  bahuKiri: 50,
  sikuKiri: -86,
  bahuKanan: -10,
  sikuKanan: -12,
  pinggulKiri: 26,
  lututKiri: -26,
  pinggulKanan: -26,
  lututKanan: 26,
};

/** Menahan tegang sambil menunjuk menu (shot 14). */
const poseTegang: Pose = {
  bahuKiri: 22,
  sikuKiri: -142,
  bahuKanan: -12,
  sikuKanan: -10,
  pinggulKiri: 24,
  lututKiri: -24,
  pinggulKanan: -24,
  lututKanan: 24,
};

/** Panik sambil tetap memegang HP di kanan (shot 16). */
const posePanikHp: Pose = {
  bahuKiri: 150,
  sikuKiri: -220,
  bahuKanan: -10,
  sikuKanan: -12,
  pinggulKiri: 16,
  lututKiri: -18,
  pinggulKanan: -16,
  lututKanan: 18,
};

/** Mama menyambar HP Icul: tangan kanan terulur lurus, kiri di pinggang. */
const poseMamaSambar: Pose = {
  bahuKiri: 42,
  sikuKiri: -102,
  bahuKanan: -82,
  sikuKanan: -8,
  pinggulKiri: 0,
  lututKiri: 0,
  pinggulKanan: 0,
  lututKanan: 0,
};

/** Mama membaca sambil menurunkan HP perlahan saat hening. */
const poseMamaBacaTurun: Pose = {
  ...POSE_MAMA.baca,
  bahuKanan: -45,
  sikuKanan: -50,
};

/** Mama meledak marah sambil tangan kanan mencengkeram HP Icul. */
const poseMamaMeledak: Pose = {
  ...POSE_MAMA.marah,
  bahuKiri: 74,
  sikuKiri: -96,
  bahuKanan: -38,
  sikuKanan: -72,
};

const HOP_BANTAL = [
  { mulai: 12, dari: BANTAL_KIRI, ke: BANTAL_KANAN },
  { mulai: 56, dari: BANTAL_KANAN, ke: BANTAL_KIRI },
  { mulai: 108, dari: BANTAL_KIRI, ke: BANTAL_KANAN },
];

/** Satu baris judul kartu penutup dengan pop pegas dan bayangan tebal. */
const BarisKartu: React.FC<{
  t: number;
  delay: number;
  y: number;
  teks: string;
  ukuran: number;
  tebal: number;
  warna: string;
  putar?: number;
}> = ({ t, delay, y, teks, ukuran, tebal, warna, putar = 0 }) => {
  const p = spring({
    frame: Math.max(0, t - delay),
    fps: suara.fps,
    config: { damping: 11, stiffness: 220, mass: 0.5 },
  });
  const op = jepit((t - delay + 2) / 5);
  const ty = (1 - p) * 34;
  const skala = 0.88 + 0.12 * p;
  return (
    <g transform={`translate(540 ${y}) rotate(${putar})`} opacity={op}>
      <g transform={`translate(0 ${ty}) scale(${skala})`}>
        <text
          x={9}
          y={12}
          textAnchor="middle"
          fontFamily={HURUF}
          fontWeight={900}
          fontSize={ukuran}
          fill="#000000"
          stroke="#000000"
          strokeWidth={tebal}
          strokeLinejoin="round"
          paintOrder="stroke"
          opacity={0.55}
        >
          {teks}
        </text>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontFamily={HURUF}
          fontWeight={900}
          fontSize={ukuran}
          fill={warna}
          stroke="#0B1020"
          strokeWidth={tebal}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {teks}
        </text>
      </g>
    </g>
  );
};

/** Kartu penutup layar gelap (shot 21): pertanyaan + ajakan komentar. */
const KartuPenutup: React.FC<{ t: number }> = ({ t }) => {
  const fps = suara.fps;
  const pil = spring({
    frame: t,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.5 },
  });
  const tombol = spring({
    frame: Math.max(0, t - 14),
    fps,
    config: { damping: 9, stiffness: 250, mass: 0.55 },
  });
  const opPil = jepit((t + 2) / 5);
  const opTombol = jepit((t - 12) / 4);
  const opPanah = jepit((t - 20) / 5);
  const lompatPanah = Math.sin(Math.max(0, t - 20) / 4.5) * 8;

  return (
    <g>
      <defs>
        <radialGradient id="kartu-biru" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#1D4ED8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kartu-merah" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#B91C1C" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#B91C1C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kartu-bawah" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050B1C" stopOpacity="0" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Latar gelap dengan pendar biru-merah */}
      <rect x={0} y={0} width={1080} height={1920} fill="#050B1C" />
      <circle cx={140} cy={720} r={560} fill="url(#kartu-biru)" />
      <circle cx={940} cy={960} r={620} fill="url(#kartu-merah)" />
      <rect
        x={0}
        y={1320}
        width={1080}
        height={600}
        fill="url(#kartu-bawah)"
      />

      {/* Gelembung chat dekoratif samar di tepi */}
      <g opacity={0.5}>
        <g transform="translate(28 430) rotate(-9)">
          <rect
            x={0}
            y={0}
            width={188}
            height={106}
            rx={30}
            fill="#0F1B33"
            stroke="#38BDF8"
            strokeWidth={4}
            opacity={0.55}
          />
          <path
            d="M 34 104 L 28 138 L 66 106 Z"
            fill="#0F1B33"
            stroke="#38BDF8"
            strokeWidth={4}
            strokeLinejoin="round"
            opacity={0.55}
          />
          <rect x={26} y={30} width={112} height={12} rx={6} fill="#38BDF8" opacity={0.35} />
          <rect x={26} y={58} width={74} height={12} rx={6} fill="#38BDF8" opacity={0.25} />
        </g>
        <g transform="translate(868 476) rotate(8)">
          <rect
            x={0}
            y={0}
            width={190}
            height={108}
            rx={30}
            fill="#221028"
            stroke="#F472B6"
            strokeWidth={4}
            opacity={0.55}
          />
          <path
            d="M 154 106 L 166 140 L 124 106 Z"
            fill="#221028"
            stroke="#F472B6"
            strokeWidth={4}
            strokeLinejoin="round"
            opacity={0.55}
          />
          <rect x={44} y={32} width={118} height={12} rx={6} fill="#F472B6" opacity={0.35} />
          <rect x={88} y={60} width={74} height={12} rx={6} fill="#F472B6" opacity={0.25} />
        </g>
        <g transform="translate(54 1036) rotate(6)">
          <rect
            x={0}
            y={0}
            width={150}
            height={82}
            rx={24}
            fill="#0F1B33"
            stroke="#38BDF8"
            strokeWidth={4}
            opacity={0.45}
          />
          <rect x={24} y={26} width={86} height={10} rx={5} fill="#38BDF8" opacity={0.28} />
          <rect x={24} y={48} width={54} height={10} rx={5} fill="#38BDF8" opacity={0.2} />
        </g>
      </g>

      {/* Label atas */}
      <g
        transform={`translate(540 ${288 + (1 - pil) * -20})`}
        opacity={opPil}
      >
        <rect
          x={-262}
          y={0}
          width={524}
          height={58}
          rx={29}
          fill="#0B1020"
          opacity={0.85}
          stroke="#38BDF8"
          strokeWidth={4}
        />
        <text
          x={0}
          y={38}
          textAnchor="middle"
          fontFamily={HURUF}
          fontWeight={900}
          fontSize={25}
          letterSpacing={5}
          fill="#7DD3FC"
        >
          PERTANYAAN BUAT KAMU
        </text>
      </g>

      {/* Pertanyaan utama */}
      <BarisKartu
        t={t}
        delay={0}
        y={474}
        teks="LO PERNAH"
        ukuran={94}
        tebal={22}
        warna="#FFFFFF"
        putar={-1.5}
      />
      <BarisKartu
        t={t}
        delay={3}
        y={606}
        teks="SALAH KIRIM"
        ukuran={112}
        tebal={26}
        warna="#FFD21F"
        putar={-2}
      />
      <BarisKartu
        t={t}
        delay={6}
        y={734}
        teks="CHAT PALING"
        ukuran={96}
        tebal={22}
        warna="#FFFFFF"
        putar={-1}
      />
      <BarisKartu
        t={t}
        delay={9}
        y={858}
        teks="PARAH KE SIAPA?"
        ukuran={80}
        tebal={22}
        warna="#FFFFFF"
        putar={1}
      />

      {/* Tombol ajakan komentar */}
      <g
        transform={`translate(540 1052) scale(${0.7 + 0.3 * tombol})`}
        opacity={opTombol}
      >
        <rect
          x={-322}
          y={-44}
          width={644}
          height={104}
          rx={52}
          fill="#000000"
          opacity={0.45}
        />
        <rect
          x={-320}
          y={-52}
          width={640}
          height={104}
          rx={52}
          fill="#FFC83D"
          stroke="#0B1020"
          strokeWidth={11}
        />
        <rect
          x={-296}
          y={-38}
          width={592}
          height={16}
          rx={8}
          fill="#FFFFFF"
          opacity={0.28}
        />
        <text
          x={0}
          y={18}
          textAnchor="middle"
          fontFamily={HURUF}
          fontWeight={900}
          fontSize={40}
          letterSpacing={0.5}
          fill="#0B1020"
        >
          TULIS DI KOMENTAR!
        </text>
      </g>

      {/* Panah bawah menuju kolom komentar */}
      <g
        transform={`translate(540 ${1172 + lompatPanah})`}
        opacity={opPanah}
      >
        <path
          d="M 0 -38 V 50 M -42 10 L 0 54 L 42 10"
          fill="none"
          stroke="#0B1020"
          strokeWidth={25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 0 -38 V 50 M -42 10 L 0 54 L 42 10"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
};

export const Adegan: React.FC = () => {
  const frame = useCurrentFrame();

  // Penutup 15 frame di akhir episode: sampul episode + watermark.
  if (frame >= DURASI_EPISODE && frame < DURASI_EPISODE + DURASI_PENUTUP) {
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

  // Data suara menentukan mulut dan ekspresi.
  const amp = suara.amp;
  const mulutSuara = jepit(amp[Math.min(frame, amp.length - 1)] ?? 0);
  const miringDasar = Math.sin(frame / 12) * 3;

  // ---- Penentuan shot: satu shot untuk tiap kalimat naskah ----
  const shot = shotPadaFrame(frame);
  const mulai = MULAI_SHOT[shot];
  const t = frame - mulai;
  const durasi = BATAS_SHOT[shot + 1] - mulai;
  const lokasi = LOKASI_SHOT[shot];

  // ---- Keadaan panggung, dihitung ulang dari frame saat ini ----
  let pose: Pose = diam;
  let x = 560;
  let yPaksa: number | null = null;
  const skala = 1;
  let putar = 0;
  const hadap: ArahHadap = "kanan";
  let gepeng = 1;
  let naik = 0;
  let panik = 0;
  const pipi = 0;
  const membiru = 0;
  let mulut = mulutSuara;
  let mata = true;
  let miring = miringDasar;
  const baterai = 1;
  const bateraiKedip = true;
  let tampilBaterai = true;
  let tampilIcul = true;
  let gelap = 0;
  let keringat = 0;
  let kilat = 0;
  let judulOpasitas = 1;
  const debu: {
    x: number;
    y: number;
    k: number;
    skala?: number;
    warna?: string;
  }[] = [];
  const benturan: Benturan[] = [];

  // HP Icul
  let hpAktif = false;
  let hpX = 0;
  let hpY = 0;
  let hpSkala = 0.5;
  let hpPutar = 0;
  let hpLayar: LayarIcul = "chat";
  const hpRedup = 0;
  let hpIkutTangan: "kiri" | "kanan" | null = null;
  let hpGeserX = 0;
  let hpGeserY = 0;
  let hpSorot: "semua" | "saya" | null = null;

  // HP Mama (shot 09-12)
  let hpMamaAktif = false;
  let hpMamaX = 0;
  let hpMamaY = 0;
  let hpMamaSkala = 0.66;
  let hpMamaPutar = 0;
  let hpMamaLayar: LayarMama = "senter";
  const hpMamaRedup = 0;

  // Mama (shot 09-10, 17-20)
  let mamaAktif = false;
  let mamaX = 800;
  let mamaY = 1300;
  let mamaPose: Pose = POSE_MAMA.diam;
  let mamaHadap: ArahHadap = "kiri";
  let mamaEkspresi: EkspresiMama = "diam";
  let mamaMulut = 0;
  let mamaMiring: number | undefined = undefined;
  let mamaPutar = 0;
  let mamaKilau = 0;
  let mamaSabar = 100;
  const mamaTampilSabar = true;

  // Senter HP Mama (shot 09)
  let senterAktif = false;
  let senterX = 0;
  let senterY = 0;
  let senterArah = 180;

  // Alis marah ala Mama di wajah Icul (shot 11)
  let alisMarah = 0;

  // Jari/jempol menu hapus (shot 14)
  let jariAktif = false;
  let jariTipX = 0;
  let jariTipY = 0;
  let jariAlpha = 0;
  let tapRing = 0;
  const tapRingX = 620;
  const tapRingY = 1073;



  // Gelas & pecahan
  let gelasTampil = false;
  let gelasX = GELAS_X;
  let gelasY = GELAS_Y;
  const gelasSkala = 0.95;
  let gelasPutar = 0;
  let pecahanTampil = false;
  let pecahanX = 0;
  let pecahanY = 0;
  let pecahanSkala = 0.9;
  let pecahanPutar = 0;
  let pecahanKilau = 0.8;

  // Dua bantal & lantai lava
  let bantalTampil = false;
  let bantalRemas = 0;
  let lava = 0;

  // Bayangan Icul
  let tampilBayangan = tampilIcul;
  let xBayangan: number | null = null;
  let yBayangan = LANTAI_Y - 3;
  let rxBayangan: number | null = null;
  let opBayangan: number | null = null;

  // Cahaya HP di kamar gelap
  let cahayaHp = 0;

  // Lampu ruang tengah (shot 17-20)
  let nyalaRuang = 0;
  let saklarRuang = 0;

  switch (shot) {
    case 0: {
      // "Tenang. Gue hafal banget kamar ini."
      // Kamar gelap; Icul melangkah pelan sambil menerangi jalan dengan HP 1%.
      gelap = 1;
      cahayaHp = 1;
      x = interpolate(t, [0, durasi], [474, 522], OPSI_JEPIT);
      const ayun = Math.sin(t / 5.5);
      pose = poseMeraba(ayun);
      naik = 5 + 5 * Math.abs(Math.cos(t / 5.5));
      miring = Math.sin(t / 10) * 3.5;
      panik = 0.28;
      hpAktif = true;
      hpLayar = "lowbat";
      hpSkala = 0.4;
      hpPutar = -7;
      hpIkutTangan = "kanan";
      hpGeserX = 6;
      hpGeserY = 2;
      gelasTampil = true;
      gelasPutar = Math.sin(t / 13) * 1.2;
      rxBayangan = 150;
      opBayangan = 0.2;
      break;
    }
    case 1: {
      // "Jangan. Jangan, jangan, jangan..."
      // Icul melambai gelisah; HP di tangan kanannya menyenggol gelas di meja.
      const sentuh = halus(jepit((t - 15) / 8));
      pose = campurPose(poseJaga, poseSenggol, sentuh);
      x =
        528 +
        8 * sentuh +
        (t >= 21
          ? Math.sin((t - 21) * 2.2) * 2 * Math.exp(-(t - 21) / 6)
          : 0);
      putar = 3 * sentuh + Math.sin(t / 11) * 1.2;
      miring = Math.sin(t / 7) * 3 - 3 * sentuh;
      panik = 0.3 + 0.45 * sentuh;
      keringat = 0.2 + 0.25 * sentuh;
      hpAktif = true;
      hpLayar = "lowbat";
      hpSkala = 0.4;
      hpPutar = -7 + 14 * sentuh;
      hpIkutTangan = "kanan";
      hpGeserX = 6 + 16 * sentuh;
      hpGeserY = 2 - 2 * sentuh;
      gelasTampil = true;
      // Gelas bergoyang makin kencang setelah tersenggol (t >= 21).
      if (t >= 21) {
        const dt = t - 21;
        gelasPutar = 12 * Math.exp(-dt / 26) * Math.sin(dt * 1.35);
      }
      if (t >= 21) benturan.push({ mulai: 21, kekuatan: 5, durasi: 10 });
      break;
    }
    case 2: {
      // Slow-mo: gelas tergelincir dari meja, Icul terjun menyambar,
      // ujung jarinya nyaris menyentuh, lalu PRANG!
      const k = jepit((t - 8) / 36);
      tampilBaterai = t < 8;
      gelasTampil = t < 44;
      gelasX = lerp(GELAS_X, 712, k);
      gelasY = GELAS_Y + 186 * k * k;
      gelasPutar = -14 * halus(jepit(t / 10)) - 108 * k * k;
      if (t >= 44) {
        pecahanTampil = true;
        const tp = t - 44;
        const pop = spring({
          frame: tp,
          fps: suara.fps,
          config: { damping: 9, stiffness: 260, mass: 0.5 },
        });
        pecahanX = 712;
        pecahanY = 1302;
        pecahanSkala = 0.7 + 0.3 * pop;
        pecahanPutar = (1 - pop) * -14;
        pecahanKilau = 0.6 + 0.4 * Math.abs(Math.sin(tp * 0.8 + 0.4));
        benturan.push({ mulai: 44, kekuatan: 15, durasi: 16 });
        kilat = 0.62 * Math.exp(-tp / 1.7);
      }

      if (t < 8) {
        // Kaget lalu bersiap terjun.
        pose = campurPose(kaget, raih, transisi(t, 2, 8));
        putar = lerp(-3, 4, transisi(t, 2, 8));
        panik = 0.65;
        keringat = 0.35;
        mulut = 0.25;
      } else {
        // Badan melesat diagonal ke kanan, kedua tangan meraih gelas.
        const terjun = halus(jepit((t - 8) / 16));
        pose = campurPose(kaget, raih, terjun);
        putar = lerp(4, 62, terjun);
        if (t >= 24) {
          pose = {
            ...pose,
            sikuKanan: raih.sikuKanan + Math.sin(t * 1.4) * 4,
            bahuKanan: raih.bahuKanan + Math.sin(t * 1.1) * 2,
          };
        }
        const xDasar = lerp(560, 410, terjun);
        x = xDasar + (t >= 24 ? Math.sin(t * 1.3) * 1.6 : 0);
        yPaksa =
          lerp(tapak(kaget), 1178, terjun) +
          (t >= 44 ? -10 * Math.exp(-(t - 44) / 5) : 0);
        panik = 0.9;
        keringat = 0.45;
        mulut = t < 44 ? 0.18 : 0.55;
        if (t >= 44) {
          pose = campurPose(pose, kaget, transisi(t, 44, 50));
          putar = lerp(62, 56, transisi(t, 44, 52));
        }
      }
      if (t < 8) {
        x = 560;
      }
      xBayangan = t < 8 ? 560 : lerp(560, 450, halus(jepit((t - 8) / 16)));
      rxBayangan = t < 8 ? 158 : 128;
      opBayangan = 0.22;
      break;
    }
    case 3: {
      // "Bukan gue. Oke, gue."
      // Close-up wajah datar tanpa ekspresi.
      x = 560;
      pose = diam;
      miring = Math.sin(t / 14) * 1.6;
      panik = 0.08;
      mata = !(t >= 27 && t < 30) && !(t >= 62 && t < 64);
      rxBayangan = 160;
      opBayangan = 0.26;
      break;
    }
    case 4: {
      // Chat UI besar: pesan terkirim, lalu kamera fokus ke kontak MAMA.
      tampilIcul = false;
      tampilBayangan = false;
      hpAktif = true;
      hpLayar = "chat";
      const pop = spring({
        frame: t,
        fps: suara.fps,
        config: { damping: 10, stiffness: 190, mass: 0.6 },
      });
      const ketuk =
        t >= 22 ? Math.exp(-(t - 22) / 5) * Math.sin((t - 22) * 2.4) : 0;
      hpX = 600;
      hpY = 955 + Math.sin(t / 9) * 5;
      hpSkala = 1.72 * (0.84 + 0.16 * pop) * (1 + 0.015 * ketuk);
      hpPutar = -2.5 + 2.4 * ketuk;
      break;
    }
    case 5: {
      // "Alex... sejak kapan nama lo MAMA?"
      // Icul membeku memegang HP; di detik ke-48 layar HP mati.
      x = 560;
      const tegang = transisi(t, 44, 54);
      pose = {
        ...poseBeku,
        sikuKiri: poseBeku.sikuKiri + Math.sin(t / 8) * 5 * (1 - tegang),
        bahuKanan: poseBeku.bahuKanan + Math.sin(t / 9) * 1.4 * (1 - tegang),
      };
      putar = Math.sin(t / 14) * 1.4 * (1 - tegang);
      miring = Math.sin(t / 12) * 2 * (1 - tegang) - 2.5 * tegang;
      hpAktif = true;
      hpLayar = t >= 48 ? "mati" : "chat";
      hpSkala = 0.56;
      hpPutar = -5 - 4 * transisi(t, 48, 58);
      hpIkutTangan = "kanan";
      hpGeserX = 16;
      hpGeserY = -4 + 14 * transisi(t, 48, 58);
      panik = 0.22 + 0.4 * transisi(t, 48, 56);
      keringat = 0.12 + 0.3 * transisi(t, 48, 58);
      rxBayangan = 160;
      opBayangan = 0.26;
      break;
    }
    case 6: {
      // "Misi baru. Rebut HP Mama. Sebelum DIBACA."
      // Pose film laga di depan pintu, lalu menunjuk mantap ke depan.
      const tunjuk = transisi(t, 84, 96);
      const ayun = Math.sin(t / 13);
      x = 540 + Math.sin(t / 20) * 8;
      pose = campurPose(poseLagaA, poseLagaB, tunjuk);
      pose = {
        ...pose,
        bahuKanan: pose.bahuKanan + (1 - tunjuk) * ayun * 4,
        sikuKanan: pose.sikuKanan + tunjuk * Math.sin(t / 6) * 3,
      };
      putar = Math.sin(t / 18) * 1.8 + 4 * tunjuk;
      miring = Math.sin(t / 9) * 2.4;
      gepeng = 1 + 0.012 * Math.sin(t / 10);
      panik = 0.32;
      rxBayangan = 168;
      opBayangan = 0.28;
      break;
    }
    case 7: {
      // "Lantai adalah lava. Lava yang TAJAM."
      // Icul melompat dari bantal ke bantal, menghindari lantai lava dan pecahan kaca.
      lava = 1;
      let posX = BANTAL_KIRI;
      let poseLompat: Pose = poseSiaga;
      let naikLompat = 0;
      let gepengLompat = 1;
      let remas = 0;
      const landasan = (t0: number) =>
        t >= t0
          ? Math.exp(-(t - t0) / 4.5) * Math.cos((t - t0) * 1.15)
          : 0;

      for (const h of HOP_BANTAL) {
        if (t < h.mulai) break;
        const u = t - h.mulai;
        if (u < 32) {
          const l = lompatan(u, poseSiaga);
          poseLompat = l.pose;
          naikLompat = l.naik;
          gepengLompat = l.gepeng;
          posX = lerp(h.dari, h.ke, halus(jepit((u - 6) / 18)));
          if (u >= 24) {
            debu.push({
              x: h.ke,
              y: 1172,
              k: (u - 24) / 9,
              skala: 0.78,
              warna: "#FBCFE8",
            });
          }
        } else {
          posX = h.ke;
          const s = Math.exp(-(u - 32) / 4);
          gepengLompat = 1 - 0.05 * s * Math.cos((u - 32) * 1.3);
          poseLompat = poseSiaga;
        }
      }
      for (const h of HOP_BANTAL) {
        const tMendarat = h.mulai + 24;
        remas = Math.max(remas, landasan(tMendarat));
        if (t >= tMendarat && t < tMendarat + 10) {
          benturan.push({ mulai: tMendarat, kekuatan: 8, durasi: 10 });
        }
      }

      bantalTampil = true;
      bantalRemas = remas;
      pose = poseLompat;
      x = posX;
      naik = TINGGI_BANTAL + naikLompat;
      gepeng = gepengLompat;
      yPaksa = LANTAI_Y - naik - turunKaki(pose) * gepeng;
      putar = Math.sin(t / 10) * 2 * (1 - jepit(naikLompat / 60));
      miring = Math.sin(t / 7) * 3;
      panik = 0.35 + 0.35 * jepit(naikLompat / 160);
      keringat = 0.18 + 0.3 * jepit(naikLompat / 200);
      xBayangan = x;
      yBayangan = 1178;
      rxBayangan = 150 * (1 - 0.45 * jepit(naikLompat / 280));
      opBayangan = 0.26 * (1 - 0.6 * jepit(naikLompat / 280));
      break;
    }
    case 8: {
      // "Perasaan tadi jemurannya nggak segede ini."
      // Ruang tengah gelap: Icul bersembunyi di jemuran, Mama lewat dengan senter HP.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = mulutSuara;
      const sembunyi = transisi(t, 42, 56) * (1 - 0.5 * transisi(t, 76, 100));
      x = 350 + Math.sin(t * 3.1) * 1.6 * sembunyi;
      const hembus = Math.sin(t / 11) * 2;
      pose = {
        ...poseJemuran,
        pinggulKiri: poseJemuran.pinggulKiri - 8 * sembunyi + hembus * 0.4,
        lututKiri: poseJemuran.lututKiri + 14 * sembunyi,
        pinggulKanan: poseJemuran.pinggulKanan - 8 * sembunyi + hembus * 0.4,
        lututKanan: poseJemuran.lututKanan + 14 * sembunyi,
        bahuKiri: poseJemuran.bahuKiri + 14 * sembunyi,
        sikuKiri: poseJemuran.sikuKiri - 22 * sembunyi,
        bahuKanan: poseJemuran.bahuKanan - 14 * sembunyi,
        sikuKanan: poseJemuran.sikuKanan + 22 * sembunyi,
      };
      miring = Math.sin(t / 9) * 2 + 4 * sembunyi;
      panik = 0.25 + 0.4 * sembunyi;
      keringat = 0.2 + 0.28 * sembunyi;
      rxBayangan = 150;
      opBayangan = 0.22;

      // Mama berjalan dari kanan ke kiri sambil menyorot dengan HP.
      mamaAktif = true;
      mamaHadap = "kiri";
      mamaEkspresi = "bingung";
      mamaMulut = 0;
      mamaX = lerp(900, 690, halus(jepit(t / durasi)));
      const langkah = (Math.sin(t / 5.5) + 1) / 2;
      const pJalan = campurPose(POSE_MAMA.jalan1, POSE_MAMA.jalan2, langkah);
      const pMama: Pose = {
        ...pJalan,
        bahuKanan: -78 + Math.sin(t / 8) * 4,
        sikuKanan: -8,
      };
      mamaPose = pMama;
      mamaY = tapakMama(pMama, 1, 1);
      mamaMiring = -6 + Math.sin(t / 14) * 2;
      mamaPutar = Math.sin(t / 12) * 1.2;
      mamaKilau = 0.35 + 0.18 * Math.sin(t / 9);
      mamaSabar = 96;

      const tanganMama = posisiTanganMama(pMama, "kanan", 1, "kiri");
      hpMamaAktif = true;
      hpMamaLayar = "senter";
      hpMamaSkala = 0.36;
      hpMamaPutar = -8;
      hpMamaX = mamaX + tanganMama.dx;
      hpMamaY = mamaY + tanganMama.dy + Math.sin(t / 7) * 3;

      senterAktif = true;
      senterX = hpMamaX;
      senterY = hpMamaY;
      senterArah = 178 + Math.sin(t / 18 - 1.2) * 26;
      break;
    }
    case 9: {
      // Shot 10: Mama menaruh HP di meja lalu pergi; Icul merayap dan menyambar HP.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;
      const goyang = goyangTengah(frame);
      const hpRestX = 690 + goyang.x;
      const hpRestY = 872 + goyang.y;

      // Mama: menaruh HP (t<10), lalu berbalik dan berjalan keluar kanan.
      mamaAktif = true;
      mamaMulut = 0;
      mamaSabar = 90;
      mamaKilau = 0.25;
      if (t < 10) {
        mamaHadap = "kiri";
        mamaEkspresi = "diam";
        mamaX = 835;
        const sentuh = transisi(t, 0, 3) * (1 - transisi(t, 6, 10));
        mamaPose = campurPose(POSE_MAMA.diam, POSE_MAMA.baca, 0.8 + 0.15 * sentuh);
        mamaMiring = -2;
        mamaPutar = 0;
      } else {
        mamaHadap = "kanan";
        mamaEkspresi = "diam";
        mamaX = lerp(835, 1120, halus(jepit((t - 10) / 32)));
        const langkah = (Math.sin((t - 10) / 5.5) + 1) / 2;
        mamaPose = campurPose(POSE_MAMA.jalan1, POSE_MAMA.jalan2, langkah);
        mamaMiring = Math.sin(t / 10) * 2;
        mamaPutar = Math.sin(t / 9) * 1.2;
      }
      mamaY = tapakMama(mamaPose, 1, 1);

      // Icul merayap dari kiri lalu menyambar HP di t=40.
      const merayap = transisi(t, 6, 34);
      const siap = transisi(t, 32, 40);
      const pegang = transisi(t, 40, 50);
      x = t < 40 ? lerp(360, 480, merayap) : 480;
      const poseDasar = campurPose(poseMerayap(Math.sin(t / 7)), poseSambar, siap);
      pose = campurPose(poseDasar, poseBerdiriHp, pegang);
      miring = Math.sin(t / 8) * 2 - 3 * siap;
      putar = -2 * pegang;
      panik = 0.32 + 0.22 * siap;
      keringat = 0.2 + 0.2 * siap;
      rxBayangan = 150;
      opBayangan = 0.22;

      const hip = tapak(pose, 1, 0);
      const tangan = tanganIculDunia(pose, x, hip, "kanan");
      const masuk = transisi(t, 40, 48);
      hpMamaAktif = true;
      hpMamaLayar = t < 40 ? "chat" : "wajah";
      hpMamaSkala = lerp(0.38, 0.66, masuk);
      hpMamaPutar =
        lerp(-6, -4, masuk) +
        (t >= 40 ? Math.exp(-(t - 40) / 4) * Math.sin((t - 40) * 2.2) * 3 : 0);
      hpMamaX = lerp(hpRestX, tangan.x + 71, masuk);
      hpMamaY = lerp(hpRestY, tangan.y - 222, masuk);
      break;
    }
    case 10: {
      // Shot 11: "RAISUL!" (suara Mama dari luar layar).
      // Icul menempelkan HP Mama ke wajahnya dan memasang muka galak ala Mama.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;
      const flinch = t >= 7 && t < 12 ? Math.exp(-(t - 7) / 3) : 0;
      x = 500;
      pose = {
        ...poseBerdiriHp,
        sikuKiri: poseBerdiriHp.sikuKiri + Math.sin(t / 6) * 2,
      };
      panik = t < 7 ? 0.18 : t < 12 ? 0.7 : 0.24;
      putar = -2 + flinch * Math.sin((t - 7) * 2.4) * 3;
      miring = -4 + flinch * 10 + Math.sin(t / 9) * 1.2;
      alisMarah = t >= 7 && t < 12 ? 0 : 1;
      keringat = 0.3 + 0.2 * flinch;
      rxBayangan = 158;
      opBayangan = 0.26;

      const hip = tapak(pose, 1, 0);
      const tangan = tanganIculDunia(pose, x, hip, "kanan");
      hpMamaAktif = true;
      hpMamaLayar = "wajah";
      hpMamaSkala = 0.66;
      hpMamaPutar = -4 + Math.sin(t / 8) * 1.4;
      hpMamaX = tangan.x + 71;
      hpMamaY = tangan.y - 222;
      break;
    }
    case 11: {
      // Shot 12: "Wajah tidak dikenali. Tapi mirip."
      // HP Mama memindai lalu menolak wajah Icul.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;
      const tolak = t >= 54;
      const jolt = tolak ? Math.exp(-(t - 54) / 7) : 0;
      x = 500 + jolt * Math.sin((t - 54) * 2.4) * 4;
      pose = {
        ...poseBerdiriHp,
        sikuKiri: poseBerdiriHp.sikuKiri + Math.sin(t / 7) * 2,
      };
      panik = 0.24 + 0.36 * jolt;
      putar = Math.sin(t / 16) * 1.2;
      miring = -4 + Math.sin(t / 12) * 2 - 3 * jolt;
      keringat = 0.22 + 0.18 * transisi(t, 54, 62);
      rxBayangan = 158;
      opBayangan = 0.26;

      const hip = tapak(pose, 1, 0);
      const tangan = tanganIculDunia(pose, x, hip, "kanan");
      hpMamaAktif = true;
      hpMamaLayar = tolak ? "ditolak" : "wajah";
      hpMamaSkala = 0.66;
      hpMamaPutar =
        -4 + Math.sin(t / 9) * 1.2 + jolt * Math.sin((t - 54) * 2.5) * 4;
      hpMamaX = tangan.x + 71;
      hpMamaY = tangan.y - 222 + jolt * Math.sin((t - 54) * 2) * 3;
      break;
    }
    case 12: {
      // Shot 13: "Lo balik... demi gue." — BZZT, HP Icul hidup lagi 1%.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = mulutSuara;
      x = 500;
      pose = {
        ...poseBerdiriHp,
        sikuKiri: poseBerdiriHp.sikuKiri + Math.sin(t / 7) * 2,
      };
      panik = 0.55 - 0.4 * transisi(t, 8, 16);
      putar = Math.sin(t / 14) * 1.2;
      miring = -5 + Math.sin(t / 11) * 2;
      keringat = 0.25;
      kilat = 0.16 * Math.exp(-t / 2);
      rxBayangan = 158;
      opBayangan = 0.26;

      hpAktif = true;
      hpLayar = "lowbat";
      hpX = 370;
      hpY = 1060 + Math.sin(t / 9) * 2;
      hpSkala = 0.65;
      hpPutar =
        -5 +
        (t < 8 ? Math.exp(-t / 5) * Math.sin(t * 3.2) * 5 : 0) +
        Math.sin(t / 10) * 1.2;
      break;
    }
    case 13: {
      // Shot 14: menu hapus pesan, jempol gemetar, TAP salah.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;
      x = 375;
      pose = {
        ...poseTegang,
        bahuKiri: poseTegang.bahuKiri + Math.sin(t * 2.1) * 1.5,
        sikuKiri: poseTegang.sikuKiri + Math.sin(t * 2.6) * 4,
      };
      const tegang = jepit((t - 18) / 26);
      panik = 0.2 + 0.45 * tegang - 0.35 * transisi(t, 58, 64);
      miring = 4 + Math.sin(t / 9) * 1.5;
      putar = Math.sin(t / 13);
      mata = t < 60;
      keringat = 0.15 + 0.22 * tegang - 0.2 * transisi(t, 58, 64);
      kilat = t >= 46 ? 0.2 * Math.exp(-(t - 46) / 2) : 0;
      rxBayangan = 152;
      opBayangan = 0.24;

      hpAktif = true;
      hpLayar = t >= 58 ? "dihapus" : "menu";
      hpSorot = t >= 58 ? null : t >= 46 ? "saya" : t >= 18 ? "semua" : null;
      hpX = 566;
      hpY = 895 + Math.sin(t / 11) * 2;
      hpSkala = 0.9;
      hpPutar =
        -1.5 +
        (t >= 46 ? Math.exp(-(t - 46) / 5) * Math.sin((t - 46) * 2.4) * 1.6 : 0);

      // Jempol besar dari kanan bawah: hover opsi 1, gemetar, lalu tap opsi 2.
      const masuk = transisi(t, 0, 10);
      const turun = transisi(t, 43, 46);
      const keluar = transisi(t, 58, 64);
      const tremor =
        (t < 30 ? 2 + 2 * transisi(t, 22, 30) : 6) * (1 - keluar) * masuk;
      const tipY = lerp(lerp(985, 1073, turun), 1210, keluar);
      const tipX = lerp(620, 700, keluar);
      jariAktif = masuk > 0.01 && keluar < 0.99;
      jariAlpha = masuk * (1 - keluar);
      jariTipX = tipX + Math.sin(t * 2.8) * tremor;
      jariTipY =
        tipY +
        Math.cos(t * 3.4) * tremor * 0.7 +
        (t >= 46 ? 4 * Math.exp(-(t - 46) / 3) : 0);
      tapRing = t >= 46 ? 1 - transisi(t, 46, 58) : 0;
      break;
    }
    case 14: {
      // Shot 15: "Misi selesai." — Icul bangga (belum membaca baik-baik layar).
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = mulutSuara;
      x = 500;
      naik = 5 * Math.abs(Math.sin(t / 4));
      pose = {
        ...poseBerdiriHp,
        sikuKiri: poseBerdiriHp.sikuKiri + Math.sin(t / 5) * 2,
      };
      panik = 0.05;
      mata = false;
      miring = -5 + Math.sin(t / 8) * 2;
      putar = Math.sin(t / 8) * 1.5;
      gepeng = 1 + 0.015 * Math.sin(t / 5);
      keringat = 0.15;
      rxBayangan = 158;
      opBayangan = 0.26;

      hpAktif = true;
      hpLayar = "dihapus";
      hpX = 680 + Math.sin(t / 9) * 2;
      hpY = 890 + Math.sin(t / 7) * 4 - naik * 0.6;
      hpSkala = 0.86;
      hpPutar = -2 + Math.sin(t / 8) * 1.6;
      break;
    }
    case 15: {
      // Shot 16: "...Untuk SAYA?" — Icul membaca layar dan panik.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = mulutSuara;
      x = 500;
      const sadar = transisi(t, 5, 12);
      pose = campurPose(poseBerdiriHp, posePanikHp, sadar);
      panik = lerp(0.05, 0.95, sadar);
      mata = t >= 5;
      putar = Math.sin(t * 2.4) * 2 * sadar;
      miring = -5 + Math.sin(t * 2.8) * 4 * sadar;
      gepeng = 1 + 0.02 * Math.sin(t * 3.1) * sadar;
      keringat = 0.15 + 0.65 * sadar;
      if (t === 8) {
        benturan.push({ mulai: 8, kekuatan: 4, durasi: 10 });
      }
      rxBayangan = 158;
      opBayangan = 0.26;

      hpAktif = true;
      hpLayar = "dihapus";
      hpX = 680 + Math.sin(t * 3.1) * 3 * sadar;
      hpY = 890 + Math.cos(t * 3.7) * 2.5 * sadar;
      hpSkala = 0.86;
      hpPutar = -2 + Math.sin(t * 2.7) * 2.5 * sadar;
      break;
    }
    case 16: {
      // Shot 17: CEKLEK! Lampu nyala, Mama di belakang Icul menyambar HP.
      gelap = 0;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;
      nyalaRuang = t < 3 ? 0 : t === 4 ? 0.55 : 1;
      saklarRuang = t >= 3 ? 1 : 0;
      if (t >= 3) {
        kilat = 0.72 * Math.exp(-(t - 3) / 2.6);
        benturan.push({ mulai: 3, kekuatan: 11, durasi: 12 });
      }
      cahayaHp = t < 3 ? 0.72 : 0;

      // Icul kaget memegang HP, lalu tangan kosong terangkat setelah disambar.
      const disambar = transisi(t, 20, 28);
      const menoleh = transisi(t, 28, 40);
      x = 392 + Math.sin(t * 2.8) * 2.5 * (1 - disambar);
      pose = campurPose(posePanikHp, kaget, disambar);
      panik = 0.95;
      putar = Math.sin(t * 2.7) * 2.2 * (1 - disambar) - 3 * disambar;
      miring =
        Math.sin(t * 3.1) * 4 * (1 - disambar) - 4 * disambar;
      gepeng = 1 + 0.014 * Math.sin(t * 3.1);
      keringat = 0.85;
      rxBayangan = 158;
      opBayangan = 0.26;

      // Mama di belakang Icul: menyambar HP lalu menatap layarnya.
      mamaAktif = true;
      mamaX = 740;
      mamaY = 1300;
      mamaHadap = "kiri";
      mamaPose = campurPose(poseMamaSambar, POSE_MAMA.baca, menoleh);
      mamaEkspresi = t >= 30 ? "membaca" : "diam";
      mamaMulut = t >= 30 ? 0.08 : 0;
      mamaMiring = t >= 30 ? -2 + Math.sin(t / 9) * 2 : 3;
      mamaPutar = Math.sin(t * 2.4) * 1.2 * (1 - menoleh);
      mamaSabar = lerp(100, 86, transisi(t, 24, 44));
      mamaKilau =
        t >= 30 ? 0.25 + 0.15 * Math.abs(Math.sin(t / 5)) : 0.05;

      // HP Icul berpindah dari tangan Icul ke tangan kanan Mama.
      hpAktif = true;
      hpSkala = 0.58;
      hpLayar = t >= 30 ? "chat" : "dihapus";
      const hpDiIcul = hpDariTangan(
        tanganIculDunia(
          posePanikHp,
          392,
          tapak(posePanikHp, 1, 0),
          "kanan",
        ),
        0.58,
        -8,
      );
      const tanganMama = posisiTanganMama(mamaPose, "kanan", 1, "kiri");
      const hpDiMama = {
        x: mamaX + tanganMama.dx - 28,
        y: mamaY + tanganMama.dy - 38,
      };
      const ambil = transisi(t, 20, 27);
      const ayunAmbil = Math.sin(ambil * Math.PI);
      hpX =
        lerp(hpDiIcul.x, hpDiMama.x, ambil) +
        Math.sin(t * 1.8) * 2 * (1 - ambil) -
        6 * ayunAmbil;
      hpY =
        lerp(hpDiIcul.y, hpDiMama.y, ambil) +
        Math.cos(t * 2.1) * 1.6 * (1 - ambil) -
        24 * ayunAmbil;
      hpPutar = lerp(-8, -2, ambil) + Math.sin(t * 2.2) * 1.2;
      break;
    }
    case 17: {
      // Shot 18: Mama membaca chat, hening, lalu HP Icul mati lagi.
      gelap = 0;
      nyalaRuang = 1;
      saklarRuang = 1;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0;

      // Icul terpaku dengan tangan terangkat; gemetar mereda saat hening.
      const turun = transisi(t, 150, 176);
      const hening = transisi(t, 150, 168);
      const gemetar = 1 - transisi(t, 148, 168);
      x = 280 + Math.sin(t / 14) * 1.4 * gemetar;
      pose = {
        ...kaget,
        bahuKiri: kaget.bahuKiri + Math.sin(t * 2.1) * 1.8 * gemetar,
        sikuKiri: kaget.sikuKiri + Math.sin(t * 2.7) * 2.5 * gemetar,
        bahuKanan: kaget.bahuKanan - Math.sin(t * 2.1) * 1.8 * gemetar,
        sikuKanan: kaget.sikuKanan - Math.sin(t * 2.7) * 2.5 * gemetar,
      };
      panik = 0.92;
      putar = Math.sin(t / 16) * 1.2 * gemetar - 1.5;
      miring = -4 + Math.sin(t * 2.9) * 2.5 * gemetar;
      gepeng = 1 + 0.012 * Math.sin(t / 5);
      keringat = 0.65 - 0.18 * transisi(t, 70, 150);
      mata = !(t >= 172 && t < 176);
      rxBayangan = 152;
      opBayangan = 0.25;

      // Mama membaca layar HP, lalu menurunkannya pelan saat hening.
      mamaAktif = true;
      mamaX = 740;
      mamaY = 1300;
      mamaHadap = "kiri";
      mamaEkspresi = "membaca";
      const baca = campurPose(POSE_MAMA.baca, poseMamaBacaTurun, turun);
      mamaPose = {
        ...baca,
        bahuKanan: baca.bahuKanan + Math.sin(t / 18) * 1.6,
        sikuKanan: baca.sikuKanan + Math.sin(t / 22) * 2.4,
      };
      mamaMulut =
        t < 168
          ? 0.08 + 0.1 * Math.abs(Math.sin(t / 17)) * (1 - hening * 0.4)
          : 0.04;
      mamaMiring = -2 + Math.sin(t / 24) * 1.6 - 4 * turun;
      mamaPutar = Math.sin(t / 26) * 1.1;
      mamaSabar =
        86 -
        38 * transisi(t, 0, 80) -
        24 * transisi(t, 82, 152) -
        2 * transisi(t, 162, 190);
      mamaKilau =
        0.25 +
        0.25 * Math.abs(Math.sin(t / 9)) * (1 - 0.7 * transisi(t, 166, 180));

      // HP Icul: layar chat berkedip lalu mati total di tengah hening.
      hpAktif = true;
      const kedipMati =
        t >= 164 && t < 172 && (t === 166 || t === 168 || t === 170);
      hpLayar = t >= 172 || kedipMati ? "mati" : "chat";
      hpSkala = 1;
      hpPutar = -2 + Math.sin(t / 16) * 1.4 - 4 * turun;
      const tanganMama = posisiTanganMama(mamaPose, "kanan", 1, "kiri");
      hpX = mamaX + tanganMama.dx - 28 + Math.sin(t / 15) * 2;
      hpY = mamaY + tanganMama.dy - 38 + Math.sin(t / 19) * 2.5;
      if (t === 172) {
        benturan.push({ mulai: 172, kekuatan: 3, durasi: 8 });
      }
      break;
    }
    case 18: {
      // Shot 19: "RAISUL!" — Mama meledak, kamera bergetar.
      gelap = 0;
      nyalaRuang = 1;
      saklarRuang = 1;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = 0.35;

      // Icul terpental kaget di kiri.
      const terpental = transisi(t, 0, 7);
      x = 350 - 18 * terpental + Math.sin(t * 3.1) * 1.5;
      pose = kaget;
      panik = 1;
      putar = -7 * terpental + Math.sin(t * 2.8) * 1.6;
      miring = -8 + Math.sin(t * 3.4) * 3;
      gepeng = 1 + 0.025 * Math.sin(t * 3.2);
      naik = 10 * Math.exp(-t / 6);
      keringat = 1;
      rxBayangan = 152;
      opBayangan = 0.24;

      kilat = 0.5 * Math.exp(-t / 2.8);
      if (t === 0) {
        benturan.push({ mulai: 0, kekuatan: 24, durasi: 24 });
      }

      // Mama marah 1,15x dengan lensa kacamata menyilaukan dan SABAR 0%.
      mamaAktif = true;
      mamaX = 730 + Math.sin(t * 2.9) * 2.5;
      mamaY = 1300;
      mamaHadap = "kiri";
      mamaEkspresi = "marah";
      mamaPose = {
        ...poseMamaMeledak,
        bahuKanan: poseMamaMeledak.bahuKanan + Math.sin(t * 3.1) * 3,
        sikuKanan: poseMamaMeledak.sikuKanan + Math.sin(t * 3.7) * 2.5,
        bahuKiri: poseMamaMeledak.bahuKiri + Math.sin(t * 2.8 + 1) * 2.6,
        sikuKiri: poseMamaMeledak.sikuKiri + Math.sin(t * 3.3 + 1) * 3,
      };
      mamaMulut = 1;
      mamaMiring = -4 + Math.sin(t * 3.3) * 2.2;
      mamaPutar = -2.5 + Math.sin(t * 3.4) * 2;
      mamaSabar = lerp(22, 0, transisi(t, 0, 3));
      mamaKilau = 1;
      break;
    }
    case 19: {
      // Shot 20: "Typo, Ma." — Icul datar, Mama mendidih di belakangnya.
      gelap = 0;
      nyalaRuang = 1;
      saklarRuang = 1;
      tampilIcul = true;
      tampilBayangan = true;
      mulut = mulutSuara * 0.8;
      x = 430;
      pose = diam;
      panik = 0.06;
      putar = 0;
      miring = -1.5 + Math.sin(t / 16) * 0.8;
      gepeng = 1;
      keringat = 0;
      mata = !(t >= 25 && t < 28);
      rxBayangan = 152;
      opBayangan = 0.25;

      mamaAktif = true;
      mamaX = 610;
      mamaY = 1300;
      mamaHadap = "kiri";
      mamaEkspresi = "marah";
      mamaPose = {
        ...poseMamaMeledak,
        bahuKiri: poseMamaMeledak.bahuKiri + Math.sin(t / 4.5) * 1.8,
        sikuKiri: poseMamaMeledak.sikuKiri + Math.sin(t / 4.5) * 2.4,
        bahuKanan: poseMamaMeledak.bahuKanan + Math.sin(t / 5.2) * 1.4,
        sikuKanan: poseMamaMeledak.sikuKanan + Math.sin(t / 5.2) * 2,
      };
      mamaMulut = 1;
      mamaMiring = -3 + Math.sin(t / 5) * 1.5;
      mamaPutar = Math.sin(t / 7) * 1;
      mamaSabar = 0;
      mamaKilau = 0.95;
      break;
    }
    case 20: {
      // Shot 21: kartu penutup layar gelap (teks di KartuPenutup).
      nyalaRuang = 0;
      saklarRuang = 0;
      tampilIcul = false;
      tampilBayangan = false;
      judulOpasitas = 0;
      break;
    }
    default: {
      tampilIcul = false;
      tampilBayangan = false;
      break;
    }
  }

  // Posisi akhir pinggul: dihitung dari tapak kaki agar tidak melewati lantai.
  const y = yPaksa ?? tapak(pose, gepeng, naik);

  // HP yang mengikuti tangan Icul (koordinat lokal diskalakan & diputar).
  if (hpAktif && hpIkutTangan) {
    const th = posisiTanganIcul(pose, hpIkutTangan);
    const rad = (putar * Math.PI) / 180;
    const tx = (th.x + hpGeserX) * skala;
    const ty = (th.y + hpGeserY) * skala;
    hpX = x + tx * Math.cos(rad) - ty * Math.sin(rad) * gepeng;
    hpY = y + tx * Math.sin(rad) + ty * Math.cos(rad) * gepeng;
  }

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
  const rxBy = rxBayangan ?? Math.max(70, 172 * skala - naik * 0.4);
  const opBy = opBayangan ?? Math.max(0.06, 0.3 - naik * 0.0011);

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
  if (shot === 1) {
    teksKomik.push({
      teks: "DUK",
      x: 812,
      y: 588,
      mulai: 21,
      durasi: 26,
      rotasi: 6,
      skala: 0.95,
      warna: "#FDBA74",
    });
  }
  if (shot === 2) {
    teksKomik.push({
      teks: "PRANG",
      x: 688,
      y: 468,
      mulai: 44,
      durasi: 18,
      rotasi: -5,
      skala: 1.24,
      warna: "#FDE047",
    });
  }
  if (shot === 12) {
    teksKomik.push({
      teks: "BZZT",
      x: 330,
      y: 790,
      mulai: 0,
      durasi: 20,
      rotasi: -8,
      skala: 1.05,
      warna: "#FDE047",
    });
  }
  if (shot === 16) {
    teksKomik.push({
      teks: "CEKLEK",
      x: 318,
      y: 486,
      mulai: 3,
      durasi: 22,
      rotasi: -6,
      skala: 1.06,
      warna: "#FDE047",
    });
  }

  // Elemen dunia yang dipakai ulang di blok lokasi berbeda.
  const bayanganEl = tampilBayangan ? (
    <ellipse
      cx={xBy}
      cy={yBayangan}
      rx={rxBy}
      ry={shot === 7 ? 18 : 24}
      fill="#000000"
      opacity={opBy}
    />
  ) : null;

  const tokohEl = tampilIcul ? (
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
  ) : null;

  const keringatEl =
    tampilIcul && keringat > 0.02 ? (
      <KeringatBeterbangan
        x={faceX}
        y={faceY}
        frame={frame}
        kekuatan={keringat}
        skala={skala * gepeng}
      />
    ) : null;

  const hpIculEl = hpAktif ? (
    <HpIcul
      x={hpX}
      y={hpY}
      skala={hpSkala}
      putar={hpPutar}
      layar={hpLayar}
      sorot={hpSorot}
      redup={hpRedup}
    />
  ) : null;

  const hpMamaEl = hpMamaAktif ? (
    <HpMama
      x={hpMamaX}
      y={hpMamaY}
      skala={hpMamaSkala}
      putar={hpMamaPutar}
      layar={hpMamaLayar}
      redup={hpMamaRedup}
    />
  ) : null;

  const mamaEl = mamaAktif ? (
    <Mama
      x={mamaX}
      y={mamaY}
      skala={1}
      pose={mamaPose}
      putar={mamaPutar}
      hadap={mamaHadap}
      ekspresi={mamaEkspresi}
      mulut={mamaMulut}
      miring={mamaMiring}
      t={t}
      kilauKacamata={mamaKilau}
      sabar={mamaSabar}
      tampilSabar={mamaTampilSabar}
    />
  ) : null;

  const debuEl = debu.map((d, i) => (
    <KepulanDebu
      key={i}
      x={d.x}
      y={d.y}
      k={d.k}
      skala={d.skala}
      warna={d.warna}
    />
  ));

  return (
    <>
      <AbsoluteFill
        style={{
          backgroundColor: BIRU_TUA,
          fontFamily: HURUF,
          overflow: "hidden",
        }}
      >
        {/* Suara episode, musik latar, dan efek.mp3 tiap ganti shot */}
        <Audio src={staticFile("ep02/suara.mp3")} />
        <AudioEfek mulaiShot={MULAI_SHOT} />
        {/* Dentuman tambahan saat gelas pecah (shot 03, frame 44) */}
        <Sequence
          from={MULAI_SHOT[2] + 44}
          durationInFrames={DURASI_EFEK_SUARA}
        >
          <Audio src={staticFile("efek.mp3")} volume={0.62} />
        </Sequence>
        {/* Efek tambahan saat Icul menyambar HP (shot 10, frame 40) */}
        <Sequence
          from={MULAI_SHOT[9] + 40}
          durationInFrames={DURASI_EFEK_SUARA}
        >
          <Audio src={staticFile("efek.mp3")} volume={0.45} />
        </Sequence>
        {/* Efek tambahan saat jempol salah tap (shot 14, frame 46) */}
        <Sequence
          from={MULAI_SHOT[13] + 46}
          durationInFrames={DURASI_EFEK_SUARA}
        >
          <Audio src={staticFile("efek.mp3")} volume={0.5} />
        </Sequence>
        {/* Efek tambahan saat lampu menyala CEKLEK (shot 17, frame 3) */}
        <Sequence
          from={MULAI_SHOT[16] + 3}
          durationInFrames={DURASI_EFEK_SUARA}
        >
          <Audio src={staticFile("efek.mp3")} volume={0.5} />
        </Sequence>
        {/* Efek tambahan saat HP Icul mati lagi (shot 18, frame 172) */}
        <Sequence
          from={MULAI_SHOT[17] + 172}
          durationInFrames={DURASI_EFEK_SUARA}
        >
          <Audio src={staticFile("efek.mp3")} volume={0.35} />
        </Sequence>
      
        {/* Satu layar SVG: dunia di dalam kamera + HUD di luar kamera */}
        <svg
          viewBox="0 0 1080 1920"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0, display: "block" }}
        >
          <defs>
            <radialGradient id="cahaya-hp" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity={0.72} />
              <stop offset="42%" stopColor="#38BDF8" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="sorot-pintu" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="lava-lantai" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity={0.85} />
              <stop offset="45%" stopColor="#DC2626" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#7C2D12" stopOpacity={0} />
            </linearGradient>
          </defs>
      
          <g transform={transformKamera}>
            {/* ---- Latar belakang & tengah sesuai lokasi ---- */}
            {lokasi === "ruang-tengah-terang" ? (
              <>
                <RuangTengahBelakang nyala={nyalaRuang} saklar={saklarRuang} />
                <RuangTengahTengah nyala={nyalaRuang} />
      
                {/* Ledakan marah Mama (shot 19) */}
                {shot === 18 ? (
                  <g>
                    <circle
                      cx={mamaX}
                      cy={796}
                      r={520}
                      fill="url(#ledakan-mama)"
                      opacity={0.82 * (0.7 + 0.3 * Math.exp(-t / 7))}
                    />
                    <g opacity={0.9}>
                      {Array.from({ length: 18 }, (_, i) => {
                        const sudut = ((i * 360) / 18 + 10) * (Math.PI / 180);
                        const r1 = 236 + (i % 3) * 30;
                        const r2 =
                          r1 + 92 + 30 * Math.sin(t * 1.35 + i * 1.7);
                        return (
                          <line
                            key={i}
                            x1={mamaX + Math.cos(sudut) * r1}
                            y1={796 + Math.sin(sudut) * r1}
                            x2={mamaX + Math.cos(sudut) * r2}
                            y2={796 + Math.sin(sudut) * r2}
                            stroke={i % 2 === 0 ? "#FDE047" : "#FB923C"}
                            strokeWidth={i % 2 === 0 ? 16 : 10}
                            strokeLinecap="round"
                          />
                        );
                      })}
                    </g>
                  </g>
                ) : null}
      
                {/* Bayangan lantai */}
                {bayanganEl}
                {mamaAktif ? (
                  <ellipse
                    cx={mamaX}
                    cy={LANTAI_Y - 2}
                    rx={shot === 18 || shot === 19 ? 185 : 160}
                    ry={22}
                    fill="#000000"
                    opacity={0.26}
                  />
                ) : null}
      
                {/* Shot 17: Mama di belakang Icul; shot 18-20: Icul lalu Mama */}
                {shot === 16 ? mamaEl : null}
                {tokohEl}
                {shot !== 16 ? mamaEl : null}
      
                {/* HP Icul: disambar Mama, dibaca, lalu mati */}
                {hpIculEl}
      
                {/* Efek di depan tokoh */}
                {keringatEl}
                {debuEl}
      
                <RuangTengahDepan nyala={nyalaRuang} />
              </>
            ) : null}
            {lokasi === "kamar" ? (
              <>
                <LapisanBelakang geser={0} gelap={gelap} />
                <LapisanTengah geser={0} gelap={gelap} />
              </>
            ) : null}
            {lokasi === "pintu-kamar" ? (
              <>
                <PintuKamarBelakang gelap={gelap} />
                {lava > 0 ? (
                  <g opacity={lava}>
                    <rect
                      x={-240}
                      y={1292}
                      width={1560}
                      height={420}
                      fill="url(#lava-lantai)"
                    />
                    <path
                      d="M -120 1318 L 60 1306 L 170 1322 L 310 1306 L 450 1324 L 600 1308 L 750 1324 L 900 1308 L 1050 1322 L 1200 1306"
                      fill="none"
                      stroke="#FDE047"
                      strokeWidth={9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.75 + 0.2 * Math.sin(frame / 5)}
                    />
                    <path
                      d="M -60 1348 L 110 1334 L 250 1352 L 420 1336 L 590 1354 L 760 1338 L 930 1354 L 1120 1336"
                      fill="none"
                      stroke="#FB923C"
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.7}
                    />
                  </g>
                ) : null}
                <PintuKamarTengah gelap={gelap} />
              </>
            ) : null}
            {lokasi === "ruang-tengah" ? (
              <>
                <RuangTengahBelakang nyala={0} />
                {/* Shot 09: Icul bersembunyi di balik jemuran (di belakang lapis tengah) */}
                {shot === 8 ? (
                  <>
                    {bayanganEl}
                    {tokohEl}
                  </>
                ) : null}
                <RuangTengahTengah nyala={0} />
      
                {/* HP Mama di atas meja (shot 10) */}
                {hpMamaAktif && shot === 9 ? (
                  <>
                    <circle
                      cx={hpMamaX}
                      cy={hpMamaY}
                      r={230}
                      fill="url(#cahaya-hp)"
                      opacity={0.4}
                    />
                    {hpMamaEl}
                  </>
                ) : null}
      
                {shot !== 8 ? (
                  <>
                    {/* Pendar layar HP di ruang gelap */}
                    {hpAktif ? (
                      <circle
                        cx={hpX}
                        cy={hpY}
                        r={320}
                        fill="url(#cahaya-hp)"
                        opacity={0.42}
                      />
                    ) : null}
                    {hpMamaAktif && shot !== 9 ? (
                      <circle
                        cx={hpMamaX}
                        cy={hpMamaY}
                        r={260}
                        fill="url(#cahaya-hp)"
                        opacity={0.36}
                      />
                    ) : null}
      
                    {bayanganEl}
                    {tokohEl}
      
                    {/* Alis marah ala Mama di wajah Icul (shot 11) */}
                    {alisMarah > 0.01 && tampilIcul ? (
                      <g
                        transform={`translate(${x}, ${y - naik}) rotate(${putar}) translate(0, -300) rotate(${miring})`}
                        opacity={alisMarah}
                      >
                        <path
                          d="M -58 -48 L -14 -28 M 58 -48 L 14 -28"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={12}
                          strokeLinecap="round"
                        />
                      </g>
                    ) : null}
      
                    {hpIculEl}
                    {hpMamaAktif && shot !== 9 ? hpMamaEl : null}
                  </>
                ) : null}
      
                {/* Mama (shot 09-10) */}
                {mamaAktif ? (
                  <>
                    <ellipse
                      cx={mamaX}
                      cy={LANTAI_Y - 2}
                      rx={155}
                      ry={22}
                      fill="#000000"
                      opacity={0.26}
                    />
                    <Mama
                      x={mamaX}
                      y={mamaY}
                      skala={1}
                      pose={mamaPose}
                      putar={mamaPutar}
                      hadap={mamaHadap}
                      ekspresi={mamaEkspresi}
                      mulut={mamaMulut}
                      miring={mamaMiring}
                      t={t}
                      kilauKacamata={mamaKilau}
                      sabar={mamaSabar}
                      tampilSabar={mamaTampilSabar}
                    />
                  </>
                ) : null}
      
                {/* HP Mama digenggam Mama (shot 09) */}
                {hpMamaAktif && shot === 8 ? hpMamaEl : null}
      
                {/* Kerucut senter HP Mama (shot 09) */}
                {senterAktif ? (
                  <g>
                    <SinarSenter
                      x={senterX}
                      y={senterY}
                      arah={senterArah}
                      panjang={720}
                      bukaan={24}
                      intensitas={1.5}
                    />
                    <SinarSenter
                      x={senterX}
                      y={senterY}
                      arah={senterArah}
                      panjang={760}
                      bukaan={30}
                      intensitas={1.2}
                    />
                  </g>
                ) : null}
      
                {/* Jari/jempol menu hapus (shot 14) */}
                {jariAktif ? (
                  <g opacity={jariAlpha}>
                    <line
                      x1={760}
                      y1={1270}
                      x2={700}
                      y2={1170}
                      stroke="#FFFFFF"
                      strokeWidth={58}
                      strokeLinecap="round"
                    />
                    <line
                      x1={760}
                      y1={1270}
                      x2={700}
                      y2={1170}
                      stroke="#FFC83D"
                      strokeWidth={40}
                      strokeLinecap="round"
                    />
                    <line
                      x1={700}
                      y1={1170}
                      x2={jariTipX}
                      y2={jariTipY}
                      stroke="#FFFFFF"
                      strokeWidth={28}
                      strokeLinecap="round"
                    />
                    <circle cx={jariTipX} cy={jariTipY} r={16} fill="#FFFFFF" />
                  </g>
                ) : null}
      
                {/* Cincin tap (shot 14) */}
                {tapRing > 0.01 ? (
                  <circle
                    cx={tapRingX}
                    cy={tapRingY}
                    r={16 + 38 * (1 - tapRing)}
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth={7}
                    opacity={tapRing * 0.9}
                  />
                ) : null}
      
                {/* Efek di depan tokoh */}
                {keringatEl}
                {debuEl}
      
                <RuangTengahDepan nyala={0} />
              </>
            ) : null}
      
            {/* Pendar cahaya HP di kamar gelap (shot 01) */}
            {cahayaHp > 0 ? (
              <g opacity={cahayaHp}>
                <circle cx={hpX} cy={hpY} r={330} fill="url(#cahaya-hp)" />
                <ellipse
                  cx={hpX - 30}
                  cy={LANTAI_Y - 10}
                  rx={210}
                  ry={52}
                  fill="#38BDF8"
                  opacity={0.16}
                />
              </g>
            ) : null}
      
            {/* Sorotan panggung & angin di pintu kamar (shot 07) */}
            {shot === 6 ? (
              <>
                <circle cx={540} cy={770} r={470} fill="url(#sorot-pintu)" />
                <g
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={0.18}
                >
                  {Array.from({ length: 7 }, (_, i) => {
                    const yGaris = 480 + i * 88;
                    const geser =
                      ((frame * (13 + i * 3) + i * 173) % 1560) - 240;
                    return (
                      <line
                        key={i}
                        x1={1260 - geser}
                        y1={yGaris}
                        x2={1260 - geser - (150 + (i % 3) * 46)}
                        y2={yGaris}
                      />
                    );
                  })}
                </g>
              </>
            ) : null}
      
            {/* ---- Properti dunia di belakang tokoh ---- */}
            {pecahanTampil && shot !== 7 ? (
              <PecahanGelas
                x={pecahanX}
                y={pecahanY}
                skala={pecahanSkala}
                putar={pecahanPutar}
                kilau={pecahanKilau}
              />
            ) : null}
            {gelasTampil ? (
              <GelasMama
                x={gelasX}
                y={gelasY}
                skala={gelasSkala}
                putar={gelasPutar}
              />
            ) : null}
            {bantalTampil ? (
              <>
                <PecahanGelas
                  x={176}
                  y={1312}
                  skala={0.82}
                  putar={-3}
                  kilau={0.55 + 0.25 * Math.sin(frame / 7)}
                />
                <g
                  transform={`translate(${BANTAL_X} ${LANTAI_Y}) scale(${1 + 0.07 * bantalRemas}, ${1 - 0.13 * bantalRemas}) translate(${-BANTAL_X} ${-LANTAI_Y})`}
                >
                  <DuaBantal x={BANTAL_X} skala={BANTAL_SKALA} />
                </g>
              </>
            ) : null}
      
            {/* Bayangan Icul */}
            {lokasi !== "ruang-tengah" && lokasi !== "ruang-tengah-terang"
              ? bayanganEl
              : null}
      
            {/* Tokoh Icul */}
            {lokasi !== "ruang-tengah" && lokasi !== "ruang-tengah-terang"
              ? tokohEl
              : null}
      
            {/* HP Icul di depan tokoh */}
            {lokasi !== "ruang-tengah" && lokasi !== "ruang-tengah-terang"
              ? hpIculEl
              : null}
      
            {/* Efek di depan tokoh: keringat & debu */}
            {lokasi !== "ruang-tengah" && lokasi !== "ruang-tengah-terang"
              ? keringatEl
              : null}
            {lokasi !== "ruang-tengah" && lokasi !== "ruang-tengah-terang"
              ? debuEl
              : null}
      
            {/* Bara api melayang di atas lantai lava (shot 08) */}
            {lava > 0 ? (
              <g opacity={lava}>
                {Array.from({ length: 12 }, (_, i) => {
                  const fase = (frame * 0.018 + i * 0.137) % 1;
                  const ex = 40 + ((i * 197) % 1000) + Math.sin(frame / 9 + i) * 22;
                  const ey = 1320 - fase * 330;
                  return (
                    <circle
                      key={i}
                      cx={ex}
                      cy={ey}
                      r={9 - fase * 4}
                      fill={i % 2 === 0 ? "#FDBA74" : "#FDE047"}
                      opacity={(1 - fase) * 0.75}
                    />
                  );
                })}
              </g>
            ) : null}
      
            {/* ---- Lapis depan latar sesuai lokasi ---- */}
            {lokasi === "kamar" ? (
              <LapisanDepan geser={0} gelap={gelap} />
            ) : null}
            {lokasi === "pintu-kamar" ? <PintuKamarDepan gelap={gelap} /> : null}
      
          </g>
      
          {/* Kartu penutup layar gelap (shot 21) */}
          {shot === 20 ? <KartuPenutup t={t} /> : null}
      
          {/* HUD SVG di luar kamera */}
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
      
        {/* HUD teks: judul, badge, stempel */}
        <HudTeks
          shot={shot}
          t={t}
          durasi={durasi}
          frame={frame}
          judulOpasitas={judulOpasitas}
        />
      
        {/* Kilat putih saat gelas pecah, di bawah subtitle */}
        <KilatPutih kekuatan={kilat} />
      
        {/* Subtitle dari naskah episode, selalu di atas semua lapisan */}
        <Subtitle naskah={NASKAH} />
      
        {/* Watermark logo studio di kiri atas */}
        <Watermark />
      </AbsoluteFill>
    </>
  );
};
