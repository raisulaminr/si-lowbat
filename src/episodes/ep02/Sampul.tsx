import React from "react";
import { AbsoluteFill } from "remotion";
import { Mama, POSE_MAMA } from "../../karakter/Mama";
import {
  RuangTengahBelakang,
  RuangTengahTengah,
} from "../../latar/RuangTengah";
import { Tokoh } from "../../Tokoh";
import { BIRU_TUA, PUTIH } from "../../warna";
import { HpIcul } from "./properti";

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

/** Jumlah frame penutup di akhir episode yang menampilkan sampul. */
export const DURASI_PENUTUP = 15;

const HITAM = "#0B1020";
const KUNING_JUDUL = "#FFD21F";
const MERAH = "#EF4444";

/** Pose Icul panik memegang HP di sampul (sama dengan shot 16-17). */
const POSE_PANIK_HP = {
  bahuKiri: 150,
  sikuKiri: -220,
  bahuKanan: -10,
  sikuKanan: -12,
  pinggulKiri: 16,
  lututKiri: -18,
  pinggulKanan: -16,
  lututKanan: 18,
};

/** Garis cahaya merah yang memancar dari belakang tokoh. */
const SINAR_MERAH = Array.from({ length: 18 }, (_, i) => {
  const sudut = (i * 360) / 18 + 4;
  const rad = (sudut * Math.PI) / 180;
  const dalam = 190 + (i % 3) * 24;
  const luar = 560 + (i % 4) * 55;
  return {
    x1: 565 + Math.cos(rad) * dalam,
    y1: 1040 + Math.sin(rad) * dalam,
    x2: 565 + Math.cos(rad) * luar,
    y2: 1040 + Math.sin(rad) * luar,
    tebal: i % 2 === 0 ? 22 : 12,
    opasitas: i % 2 === 0 ? 0.3 : 0.2,
  };
});

/** Tetesan keringat di sekitar kepala Icul. */
const KERINGAT = [
  { x: 252, y: 918, putar: -28, skala: 0.95 },
  { x: 520, y: 892, putar: 22, skala: 0.82 },
  { x: 230, y: 1022, putar: -48, skala: 0.66 },
  { x: 532, y: 1006, putar: 36, skala: 0.6 },
];

const TetesKeringat: React.FC<{
  x: number;
  y: number;
  putar: number;
  skala: number;
}> = ({ x, y, putar, skala }) => (
  <path
    d="M 0 -32 C 15 -10 21 4 21 15 C 21 29 11 37 0 37 C -11 37 -21 29 -21 15 C -21 4 -15 -10 0 -32 Z"
    transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}
    fill="#7DD3FC"
    stroke={PUTIH}
    strokeWidth={6}
    strokeLinejoin="round"
  />
);

export const Sampul: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BIRU_TUA,
        fontFamily: HURUF,
        overflow: "hidden",
      }}
    >
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <defs>
          <radialGradient id="sampul-merah" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF5A5A" stopOpacity="0.95" />
            <stop offset="32%" stopColor={MERAH} stopOpacity="0.72" />
            <stop offset="68%" stopColor="#B91C1C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sampul-merah-inti" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEE2E2" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#F87171" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sampul-gelap" cx="50%" cy="52%" r="72%">
            <stop offset="0%" stopColor="#020617" stopOpacity="0" />
            <stop offset="72%" stopColor="#020617" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.72" />
          </radialGradient>
        </defs>

        {/* Latar ruang tengah yang diredupkan */}
        <RuangTengahBelakang geser={0} nyala={1} />
        <RuangTengahTengah geser={0} nyala={1} />
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          fill="#020617"
          opacity={0.62}
        />

        {/* Cahaya merah besar di belakang tokoh */}
        <g>
          <circle cx={565} cy={1040} r={610} fill="url(#sampul-merah)" />
          {SINAR_MERAH.map((s, i) => (
            <line
              key={i}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke="#FCA5A5"
              strokeWidth={s.tebal}
              strokeLinecap="round"
              opacity={s.opasitas}
            />
          ))}
          <circle
            cx={565}
            cy={1040}
            r={392}
            fill="none"
            stroke="#FCA5A5"
            strokeWidth={10}
            opacity={0.28}
          />
          <circle
            cx={565}
            cy={1040}
            r={486}
            fill="none"
            stroke="#F87171"
            strokeWidth={6}
            opacity={0.2}
          />
          <circle cx={565} cy={1040} r={430} fill="url(#sampul-merah-inti)" />
        </g>

        {/* Judul raksasa "MISI TARIK PESAN" di belakang tokoh */}
        <g transform="translate(540 515) rotate(-4)" textAnchor="middle">
          {/* Bayangan tebal */}
          <g transform="translate(10 14)" fill="#000000" opacity={0.55}>
            <text
              x={0}
              y={-40}
              fontFamily={HURUF}
              fontWeight={900}
              fontSize={132}
              letterSpacing={2}
              stroke="#000000"
              strokeWidth={24}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              MISI TARIK
            </text>
            <text
              x={0}
              y={175}
              fontFamily={HURUF}
              fontWeight={900}
              fontSize={216}
              stroke="#000000"
              strokeWidth={30}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              PESAN
            </text>
          </g>
          {/* Teks utama kuning dengan garis tepi hitam tebal */}
          <text
            x={0}
            y={-40}
            fontFamily={HURUF}
            fontWeight={900}
            fontSize={132}
            letterSpacing={2}
            fill={KUNING_JUDUL}
            stroke={HITAM}
            strokeWidth={24}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            MISI TARIK
          </text>
          <text
            x={0}
            y={175}
            fontFamily={HURUF}
            fontWeight={900}
            fontSize={216}
            fill={KUNING_JUDUL}
            stroke={HITAM}
            strokeWidth={30}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            PESAN
          </text>
        </g>

        {/* Bayangan tokoh di lantai */}
        <ellipse
          cx={736}
          cy={1578}
          rx={204}
          ry={20}
          fill="#000000"
          opacity={0.4}
        />
        <ellipse
          cx={400}
          cy={1580}
          rx={184}
          ry={20}
          fill="#000000"
          opacity={0.42}
        />

        {/* Mama marah di belakang Icul */}
        <Mama
          x={736}
          y={1582}
          skala={1.22}
          pose={POSE_MAMA.marah}
          hadap="kiri"
          ekspresi="marah"
          mulut={1}
          miring={-4}
          t={0}
          kilauKacamata={1}
          sabar={0}
          tampilSabar={false}
        />

        {/* Icul panik memegang HP */}
        <Tokoh
          x={386}
          y={1318}
          skala={1.22}
          pose={POSE_PANIK_HP}
          mulut={0.78}
          mata
          miring={-7}
          baterai={1}
          bateraiKedip
          panik={1}
        />

        {/* HP Icul: pesan terhapus untuk saya */}
        <HpIcul
          id="sampul-hp-icul"
          x={551}
          y={1139}
          skala={0.56}
          putar={-12}
          layar="dihapus"
        />

        {/* Keringat panik */}
        {KERINGAT.map((k, i) => (
          <TetesKeringat key={i} {...k} />
        ))}

        {/* Vignette tipis agar fokus ke tengah */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#sampul-gelap)" />

        {/* Label kecil "Si Lowbat · Eps 2" */}
        <g>
          <rect
            x={318}
            y={268}
            width={444}
            height={58}
            rx={29}
            fill="#0B1020"
            opacity={0.78}
          />
          <text
            x={540}
            y={309}
            textAnchor="middle"
            fontFamily={HURUF}
            fontWeight={800}
            fontSize={35}
            letterSpacing={4}
            fill={PUTIH}
          >
            Si Lowbat · Eps 2
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
