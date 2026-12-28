import React from "react";
import { AbsoluteFill } from "remotion";
import { LapisanBelakang, LapisanTengah } from "../../latar/Kamar";
import { Tokoh } from "../../Tokoh";
import { kaget } from "../../pose";
import { BIRU_TUA, PUTIH } from "../../warna";

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

/** Jumlah frame penutup di akhir episode yang menampilkan sampul. */
export const DURASI_PENUTUP = 15;

const HITAM = "#0B1020";
const KUNING_JUDUL = "#FFD21F";
const MERAH = "#EF4444";

/** Garis cahaya merah yang memancar dari belakang tokoh. */
const SINAR_MERAH = Array.from({ length: 18 }, (_, i) => {
  const sudut = (i * 360) / 18 + 4;
  const rad = (sudut * Math.PI) / 180;
  const dalam = 190 + (i % 3) * 24;
  const luar = 560 + (i % 4) * 55;
  return {
    x1: 540 + Math.cos(rad) * dalam,
    y1: 1010 + Math.sin(rad) * dalam,
    x2: 540 + Math.cos(rad) * luar,
    y2: 1010 + Math.sin(rad) * luar,
    tebal: i % 2 === 0 ? 22 : 12,
    opasitas: i % 2 === 0 ? 0.3 : 0.2,
  };
});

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

        {/* Latar kamar Icul */}
        <LapisanBelakang geser={0} />
        <LapisanTengah geser={0} />

        {/* Redupkan kamar agar cahaya merah dan judul menonjol */}
        <rect x={0} y={0} width={1080} height={1920} fill="#020617" opacity={0.46} />

        {/* Cahaya merah besar di belakang tokoh */}
        <g>
          <circle cx={540} cy={1010} r={600} fill="url(#sampul-merah)" />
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
            cx={540}
            cy={1010}
            r={392}
            fill="none"
            stroke="#FCA5A5"
            strokeWidth={10}
            opacity={0.28}
          />
          <circle
            cx={540}
            cy={1010}
            r={486}
            fill="none"
            stroke="#F87171"
            strokeWidth={6}
            opacity={0.2}
          />
          <circle cx={540} cy={1010} r={430} fill="url(#sampul-merah-inti)" />
        </g>

        {/* Bayangan Icul di lantai */}
        <ellipse
          cx={540}
          cy={1594}
          rx={236}
          ry={34}
          fill="#000000"
          opacity={0.4}
        />

        {/* Judul raksasa "BATERAI 1%" di belakang tokoh */}
        <g transform="translate(540 498) rotate(-4)" textAnchor="middle">
          {/* Bayangan tebal */}
          <g transform="translate(10 14)" fill="#000000" opacity={0.55}>
            <text
              x={0}
              y={-72}
              fontFamily={HURUF}
              fontWeight={900}
              fontSize={150}
              letterSpacing={2}
              stroke="#000000"
              strokeWidth={22}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              BATERAI
            </text>
            <text
              x={0}
              y={170}
              fontFamily={HURUF}
              fontWeight={900}
              fontSize={286}
              stroke="#000000"
              strokeWidth={30}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              1%
            </text>
          </g>
          {/* Teks utama kuning dengan garis tepi hitam tebal */}
          <text
            x={0}
            y={-72}
            fontFamily={HURUF}
            fontWeight={900}
            fontSize={150}
            letterSpacing={2}
            fill={KUNING_JUDUL}
            stroke={HITAM}
            strokeWidth={22}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            BATERAI
          </text>
          <text
            x={0}
            y={170}
            fontFamily={HURUF}
            fontWeight={900}
            fontSize={286}
            fill={KUNING_JUDUL}
            stroke={HITAM}
            strokeWidth={30}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            1%
          </text>
        </g>

        {/* Icul besar: pose kaget, mulut 0.8, baterai 1% */}
        <Tokoh
          x={540}
          y={1300}
          skala={1.42}
          pose={kaget}
          mulut={0.8}
          mata
          miring={-6}
          baterai={1}
          bateraiKedip
        />

        {/* Vignette tipis agar fokus ke tengah */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#sampul-gelap)" />

        {/* Label kecil "Si Lowbat · Eps 1" */}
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
            Si Lowbat · Eps 1
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
