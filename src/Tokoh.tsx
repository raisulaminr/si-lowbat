import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { Pose, diam } from "./pose";
import { BIRU_TUA, KUNING_HOODIE, PUTIH } from "./warna";

export type ArahHadap = "kiri" | "kanan";

export type TokohProps = {
  /** 0 = mulut tertutup, 1 = mulut terbuka lebar */
  mulut?: number;
  /** true = mata terbuka, false = mata terpejam */
  mata?: boolean;
  /** Kemiringan kepala dalam derajat (hanya kepala yang miring) */
  miring?: number;
  /** Geser seluruh tokoh ke atas dalam piksel (dipertahankan untuk kompatibilitas) */
  naik?: number;
  /** Sudut semua sendi */
  pose?: Pose;
  /** Tingkat baterai 0 sampai 100 */
  baterai?: number;
  /** true = isi baterai merah dan berkedip (baterai lemah) */
  bateraiKedip?: boolean;
  /** Posisi pinggul tokoh pada koordinat dunia SVG */
  x?: number;
  /** Posisi pinggul tokoh pada koordinat dunia SVG */
  y?: number;
  /** Skala seluruh badan, 1 = ukuran normal */
  skala?: number;
  /** Putaran seluruh badan dalam derajat, berporos di pinggul */
  putar?: number;
  /** Arah hadap tokoh; "kiri" mencerminkan seluruh badan */
  hadap?: ArahHadap;
  /**
   * Squash and stretch vertikal. 1 = normal, < 1 = gepeng (pendek dan lebar),
   * > 1 = memanjang (tinggi dan ramping). Volume dijaga tetap.
   */
  gepeng?: number;
  /** 0 = mata biasa, 1 = mata membelalak panik */
  panik?: number;
  /** 0 = warna kepala biasa, 1 = muka membiru menahan napas */
  membiru?: number;
  /** 0 = pipi biasa, 1 = pipi menggembung */
  pipi?: number;
  /** true = hanya mata yang digambar (situasi gelap) */
  hanyaMata?: boolean;
  /** false = ikon baterai di atas kepala disembunyikan (mis. saat salto) */
  tampilBaterai?: boolean;
};

const jepit = (nilai: number, min: number, maks: number) =>
  Math.min(maks, Math.max(min, nilai));

// Posisi pinggul bawaan agar tokoh pas di tengah frame vertikal 1080x1920.
export const TENGAH_X = 540;
export const TENGAH_Y = 1100;
/** Jarak pusat kepala di atas titik pinggul, dalam satuan lokal. */
export const KEPALA_ABOVE_ROOT = 300;

// Ukuran tubuh dalam satuan lokal SVG.
const KEPALA_R = 95;
const KEPALA_Y = -KEPALA_ABOVE_ROOT;
const BAHU_X = 72;
const BAHU_Y = -150;
const LENGAN_ATAS = 86;
const LENGAN_BAWAH = 86;
const PINGGUL_X = 30;
const PINGGUL_Y = 8;
const PAHA = 100;
const BETIS = 104;
const GARIS_BADAN = 16;
const GARIS_KEPALA = 14;
const GARIS_HOODIE = 12;

const Lengan: React.FC<{
  x: number;
  bahu: number;
  siku: number;
}> = ({ x, bahu, siku }) => {
  return (
    <g transform={`translate(${x}, ${BAHU_Y}) rotate(${bahu})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={LENGAN_ATAS}
        stroke={PUTIH}
        strokeWidth={GARIS_BADAN}
        strokeLinecap="round"
      />
      <g transform={`translate(0, ${LENGAN_ATAS}) rotate(${siku})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={LENGAN_BAWAH}
          stroke={PUTIH}
          strokeWidth={GARIS_BADAN}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

const Kaki: React.FC<{
  x: number;
  pinggul: number;
  lutut: number;
}> = ({ x, pinggul, lutut }) => {
  return (
    <g transform={`translate(${x}, ${PINGGUL_Y}) rotate(${pinggul})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={PAHA}
        stroke={PUTIH}
        strokeWidth={GARIS_BADAN}
        strokeLinecap="round"
      />
      <g transform={`translate(0, ${PAHA}) rotate(${lutut})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={BETIS}
          stroke={PUTIH}
          strokeWidth={GARIS_BADAN}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

const Baterai: React.FC<{ level: number; kedip: boolean }> = ({
  level,
  kedip,
}) => {
  const frame = useCurrentFrame();
  const nilai = jepit(level, 0, 100);
  const bagian = nilai / 100;
  const merah = kedip || nilai <= 10;
  const warna = merah
    ? "#EF4444"
    : interpolateColors(
        nilai,
        [0, 45, 100],
        ["#EF4444", "#FACC15", "#22C55E"],
      );
  const lebarIsi = Math.max(kedip ? 14 : 0, 74 * bagian);
  const nyala = !kedip || Math.floor(frame / 8) % 2 === 0;

  return (
    <g>
      {/* Badan baterai */}
      <rect
        x={-48}
        y={-24}
        width={96}
        height={48}
        rx={12}
        fill="none"
        stroke={PUTIH}
        strokeWidth={8}
      />
      {/* Kutub positif */}
      <rect x={52} y={-11} width={12} height={22} rx={5} fill={PUTIH} />
      {/* Isi baterai sesuai persentase, berkedip bila lemah */}
      {lebarIsi > 0 ? (
        <rect
          x={-37}
          y={-13}
          width={lebarIsi}
          height={26}
          rx={6}
          fill={warna}
          opacity={nyala ? 1 : 0.12}
        />
      ) : null}
    </g>
  );
};

const Mata: React.FC<{ terbuka: boolean; panik: number }> = ({
  terbuka,
  panik,
}) => {
  const p = jepit(panik, 0, 1);
  if (!terbuka) {
    return (
      <g
        fill="none"
        stroke={PUTIH}
        strokeWidth={9}
        strokeLinecap="round"
      >
        <path d="M -46 -10 Q -34 2 -22 -10" />
        <path d="M 22 -10 Q 34 2 46 -10" />
      </g>
    );
  }
  return (
    <g>
      <g fill={PUTIH}>
        <ellipse cx={-34} cy={-14} rx={12 + 6 * p} ry={17 + 8 * p} />
        <ellipse cx={34} cy={-14} rx={12 + 6 * p} ry={17 + 8 * p} />
      </g>
      {p > 0.05 ? (
        <g fill={BIRU_TUA} opacity={jepit(p * 1.4, 0, 1)}>
          <circle cx={-30} cy={-10} r={3 + 3.5 * p} />
          <circle cx={38} cy={-10} r={3 + 3.5 * p} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Tokoh Icul sebagai grup SVG (bukan elemen <svg> tersendiri), sehingga bisa
 * diletakkan bersama latar di dalam satu SVG dunia. Titik (x, y) adalah pinggul
 * tokoh; seluruh badan bisa diputar, dicerminkan, dan digepengkan dari situ.
 */
export const Tokoh: React.FC<TokohProps> = ({
  mulut = 0,
  mata = true,
  miring = 0,
  naik = 0,
  pose = diam,
  baterai = 100,
  bateraiKedip = false,
  x = TENGAH_X,
  y = TENGAH_Y,
  skala = 1,
  putar = 0,
  hadap = "kanan",
  gepeng = 1,
  panik = 0,
  membiru = 0,
  pipi = 0,
  hanyaMata = false,
  tampilBaterai = true,
}) => {
  const bukaanMulut = jepit(mulut, 0, 1);
  const rxMulut = 18 + 10 * bukaanMulut;
  const ryMulut = 3 + 20 * bukaanMulut;

  // Squash and stretch menjaga volume: makin gepeng, makin lebar.
  const remas = jepit(gepeng, 0.35, 1.8);
  const arah = hadap === "kiri" ? -1 : 1;
  const skalaX = (skala * arah) / remas;
  const skalaY = skala * remas;
  const transformAkar = `translate(${x}, ${y - naik}) rotate(${putar}) scale(${skalaX}, ${skalaY})`;

  // Mode gelap: hanya sepasang mata yang tampak.
  if (hanyaMata) {
    return (
      <g transform={transformAkar}>
        <g transform={`translate(0, ${KEPALA_Y}) rotate(${miring})`}>
          <Mata terbuka={mata} panik={panik} />
        </g>
      </g>
    );
  }

  const gembung = jepit(pipi, 0, 1);
  const warnaMuka = interpolateColors(
    jepit(membiru, 0, 1),
    [0, 1],
    [BIRU_TUA, "#2F7BEA"],
  );
  const rxKepala = KEPALA_R + 8 * gembung;
  const ryKepala = KEPALA_R - 2 * gembung;

  return (
    <g transform={transformAkar}>
      {/* Leher */}
      <line
        x1={0}
        y1={-208}
        x2={0}
        y2={-176}
        stroke={PUTIH}
        strokeWidth={GARIS_BADAN}
        strokeLinecap="round"
      />

      {/* Kaki: dua ruas, berputar di pinggul dan lutut */}
      <Kaki
        x={-PINGGUL_X}
        pinggul={pose.pinggulKiri}
        lutut={pose.lututKiri}
      />
      <Kaki
        x={PINGGUL_X}
        pinggul={pose.pinggulKanan}
        lutut={pose.lututKanan}
      />

      {/* Hoodie kuning */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M -60 -184 Q -82 -180 -82 -150 L -74 -8 Q -72 20 -42 20 L 42 20 Q 72 20 74 -8 L 82 -150 Q 82 -180 60 -184 Z"
          fill={KUNING_HOODIE}
          stroke={PUTIH}
          strokeWidth={GARIS_HOODIE}
        />
        {/* Kerah hoodie */}
        <path
          d="M -44 -180 Q 0 -156 44 -180"
          fill="none"
          stroke={PUTIH}
          strokeWidth={9}
        />
        {/* Tali hoodie */}
        <line
          x1={-20}
          y1={-168}
          x2={-25}
          y2={-128}
          stroke={PUTIH}
          strokeWidth={8}
        />
        <line
          x1={20}
          y1={-168}
          x2={25}
          y2={-128}
          stroke={PUTIH}
          strokeWidth={8}
        />
        {/* Kantung depan */}
        <path
          d="M -34 -28 L -27 -66 L 27 -66 L 34 -28"
          fill="none"
          stroke={PUTIH}
          strokeWidth={8}
        />
      </g>

      {/* Lengan: dua ruas, berputar di bahu dan siku */}
      <Lengan
        x={-BAHU_X}
        bahu={pose.bahuKiri}
        siku={pose.sikuKiri}
      />
      <Lengan x={BAHU_X} bahu={pose.bahuKanan} siku={pose.sikuKanan} />

      {/* Kepala: hanya grup ini yang terpengaruh props miring */}
      <g transform={`translate(0, ${KEPALA_Y}) rotate(${miring})`}>
        {/* Ikon baterai kecil di atas kepala */}
        {tampilBaterai ? (
          <g transform={`translate(0, ${-(KEPALA_R + 58)})`}>
            <Baterai level={baterai} kedip={bateraiKedip} />
          </g>
        ) : null}

        {/* Kepala: melebar saat pipi menggembung, membiru saat menahan napas */}
        <ellipse
          cx={0}
          cy={0}
          rx={rxKepala}
          ry={ryKepala}
          fill={warnaMuka}
          stroke={PUTIH}
          strokeWidth={GARIS_KEPALA}
        />

        {/* Pipi menggembung */}
        {gembung > 0.02 ? (
          <g>
            <circle
              cx={-(rxKepala - 22)}
              cy={34}
              r={4 + 26 * gembung}
              fill="#60A5FA"
              opacity={0.92}
            />
            <circle
              cx={rxKepala - 22}
              cy={34}
              r={4 + 26 * gembung}
              fill="#60A5FA"
              opacity={0.92}
            />
          </g>
        ) : null}

        {/* Mata */}
        <Mata terbuka={mata} panik={panik} />

        {/* Mulut: makin besar seiring nilai mulut mendekati 1 */}
        <ellipse cx={0} cy={42} rx={rxMulut} ry={ryMulut} fill={PUTIH} />
      </g>
    </g>
  );
};
