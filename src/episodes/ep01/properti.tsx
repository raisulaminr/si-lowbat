import React from "react";
import { interpolate } from "remotion";

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

export type PonselRaksasaProps = {
  x: number;
  y: number;
  skala?: number;
  putar?: number;
  /** 0 = layar terang, 1 = layar gelap/meredup. */
  redup?: number;
  /** 0 = konten layar normal, 1 = konten tergeser turun keluar layar. */
  turun?: number;
  /** 0 = tombol normal, 1 = tombol ditekan penuh. */
  tekanan?: number;
};

/** HP raksasa untuk adegan "Gue matiin data" dan "Gue turunin layar". */
export const PonselRaksasa: React.FC<PonselRaksasaProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
  redup = 0,
  turun = 0,
  tekanan = 0,
}) => {
  const gelap = jepit(redup);
  const geser = jepit(turun) * 440;
  const tekan = jepit(tekanan);
  const layarRedup = 1 - 0.6 * gelap;
  const jariTombol = 76 - 9 * tekan;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${putar}) scale(${skala})`}>
      <defs>
        <clipPath id="klip-layar-hp">
          <rect x={-150} y={-334} width={300} height={668} rx={32} />
        </clipPath>
        <linearGradient id="latar-layar-hp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="badan-hp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>

      {/* Bayangan dan dudukan HP di lantai */}
      <ellipse cx={0} cy={384} rx={210} ry={28} fill="#000000" opacity={0.32} />
      <rect x={-92} y={348} width={184} height={42} rx={14} fill="#111827" />

      {/* Badan HP */}
      <rect
        x={-166}
        y={-356}
        width={332}
        height={712}
        rx={46}
        fill="url(#badan-hp)"
        stroke="#475569"
        strokeWidth={8}
      />
      <rect x={-150} y={-334} width={300} height={668} rx={32} fill="#0B1220" />

      <g clipPath="url(#klip-layar-hp)">
        <g
          transform={`translate(0, ${geser})`}
          opacity={layarRedup}
        >
          {/* Latar layar */}
          <rect x={-150} y={-334} width={300} height={668} fill="url(#latar-layar-hp)" />
          <circle cx={70} cy={-250} r={130} fill="#38BDF8" opacity={0.22} />
          <circle cx={-110} cy={160} r={150} fill="#818CF8" opacity={0.2} />

          {/* Lubang kamera dan status bar */}
          <rect x={-42} y={-326} width={84} height={22} rx={11} fill="#020617" />
          <text x={-132} y={-268} fill="#E0F2FE" fontSize={24} fontWeight={900} fontFamily={HURUF}>
            23.59
          </text>
          <g transform="translate(86, -286)">
            <rect x={0} y={0} width={40} height={20} rx={5} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />
            <rect x={44} y={6} width={5} height={8} rx={2} fill="#FFFFFF" />
            <rect x={5} y={5} width={7} height={10} rx={2} fill="#EF4444" />
          </g>

          {/* Judul layar */}
          <text
            x={0}
            y={-208}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={24}
            fontWeight={800}
            letterSpacing={4}
            fontFamily={HURUF}
          >
            PENGATURAN
          </text>

          {/* Baris DATA dengan sakelar */}
          <rect x={-128} y={-172} width={256} height={92} rx={22} fill="#0F172A" opacity={0.55} />
          <text x={-108} y={-116} fill="#FFFFFF" fontSize={38} fontWeight={900} fontFamily={HURUF}>
            DATA
          </text>
          <rect x={42} y={-142} width={74} height={38} rx={19} fill={tekan > 0.4 ? "#475569" : "#22C55E"} />
          <circle cx={61 + 36 * jepit(tekan * 2)} cy={-123} r={15} fill="#FFFFFF" />

          {/* Tombol daya raksasa */}
          <circle
            cx={0}
            cy={92}
            r={84 + 16 * tekan}
            fill="#FCA5A5"
            opacity={tekan > 0.02 ? 0.45 : 0}
          />
          <circle
            cx={0}
            cy={92}
            r={jariTombol}
            fill={tekan > 0.35 ? "#B91C1C" : "#EF4444"}
            stroke="#FEE2E2"
            strokeWidth={7}
          />
          <path
            d="M -26 76 A 34 34 0 1 0 26 76"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line x1={0} y1={58} x2={0} y2={96} stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" />
          <text
            x={0}
            y={214}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={23}
            fontWeight={900}
            fontFamily={HURUF}
          >
            MATIKAN DATA
          </text>
          <text
            x={0}
            y={252}
            textAnchor="middle"
            fill="#BAE6FD"
            fontSize={18}
            fontWeight={700}
            fontFamily={HURUF}
          >
            baterai tinggal 1%
          </text>
        </g>

        {/* Bagian layar yang sudah kosong saat konten turun */}
        {geser > 0 ? (
          <rect x={-150} y={-334} width={300} height={Math.min(668, geser + 2)} fill="#020617" />
        ) : null}

        {/* Lapisan peredup layar */}
        <rect
          x={-150}
          y={-334}
          width={300}
          height={668}
          fill="#020617"
          opacity={Math.min(0.9, gelap * 0.86)}
        />
      </g>

      {/* Pantulan kaca */}
      <path
        d="M -128 -310 L -56 -310 L -128 -130 Z"
        fill="#FFFFFF"
        opacity={0.12}
      />
    </g>
  );
};

/** Gunung cucian berwarna-warni yang dilompati Icul. */
export const GunungCucian: React.FC<{
  x: number;
  y: number;
  skala?: number;
}> = ({ x, y, skala = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${skala})`}>
    <defs>
      <linearGradient id="cucian-merah" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F87171" />
        <stop offset="100%" stopColor="#DC2626" />
      </linearGradient>
      <linearGradient id="cucian-kuning" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <ellipse cx={0} cy={8} rx={232} ry={30} fill="#000000" opacity={0.28} />

    {/* Tumpukan bawah */}
    <path
      d="M -206 0 Q -236 -58 -178 -92 Q -160 -42 -92 -28 Q -20 -52 42 -28 Q 122 -46 150 -96 Q 232 -58 204 0 Z"
      fill="#1D4ED8"
    />
    {/* Handuk biru */}
    <path
      d="M -176 -32 Q -210 -130 -118 -178 Q -64 -200 -28 -146 Q -52 -62 -96 -16 Q -142 -10 -176 -32 Z"
      fill="#38BDF8"
    />
    <path
      d="M -150 -56 Q -158 -120 -100 -150"
      fill="none"
      stroke="#BAE6FD"
      strokeWidth={10}
      strokeLinecap="round"
      opacity={0.8}
    />
    {/* Hoodie merah */}
    <path
      d="M -74 -18 Q -132 -96 -84 -188 Q -44 -256 42 -238 Q 122 -226 136 -132 Q 150 -50 96 -12 Q 10 14 -74 -18 Z"
      fill="url(#cucian-merah)"
    />
    <path
      d="M 10 -168 Q 56 -140 60 -84"
      fill="none"
      stroke="#FECACA"
      strokeWidth={9}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path
      d="M -18 -156 Q 22 -136 28 -94"
      fill="none"
      stroke="#FECACA"
      strokeWidth={8}
      strokeLinecap="round"
      opacity={0.55}
    />
    {/* Kaus kuning di puncak */}
    <path
      d="M -66 -150 Q -92 -236 -28 -278 Q 22 -300 58 -248 Q 82 -188 38 -134 Q -14 -96 -66 -150 Z"
      fill="url(#cucian-kuning)"
    />
    <path
      d="M -28 -200 Q 2 -238 34 -214"
      fill="none"
      stroke="#FEF9C3"
      strokeWidth={9}
      strokeLinecap="round"
      opacity={0.8}
    />
    {/* Kaus kaki ungu menjulang */}
    <path
      d="M -12 -262 Q -26 -328 12 -346 Q 44 -356 52 -316 Q 54 -286 34 -258 Z"
      fill="#A78BFA"
    />
    <path
      d="M 4 -326 Q 26 -334 40 -314"
      fill="none"
      stroke="#EDE9FE"
      strokeWidth={8}
      strokeLinecap="round"
    />
    {/* Baju hijau dan pita pink */}
    <path
      d="M 86 -20 Q 118 -110 176 -122 Q 216 -76 190 -18 Q 142 4 86 -20 Z"
      fill="#10B981"
    />
    <path
      d="M 110 -52 Q 148 -94 180 -72"
      fill="none"
      stroke="#A7F3D0"
      strokeWidth={9}
      strokeLinecap="round"
      opacity={0.8}
    />
    <path
      d="M -120 -104 Q -72 -126 -36 -98"
      fill="none"
      stroke="#F472B6"
      strokeWidth={13}
      strokeLinecap="round"
    />
    {/* Gelembung sabun */}
    {[
      { cx: -180, cy: -168, r: 20 },
      { cx: 156, cy: -170, r: 24 },
      { cx: 92, cy: -282, r: 15 },
      { cx: -132, cy: -236, r: 12 },
    ].map((b, i) => (
      <g key={i}>
        <circle cx={b.cx} cy={b.cy} r={b.r} fill="#E0F2FE" opacity={0.35} />
        <circle cx={b.cx} cy={b.cy} r={b.r} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
        <circle cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.3} r={b.r * 0.2} fill="#FFFFFF" opacity={0.8} />
      </g>
    ))}
  </g>
);

/** Sepasang sandal jepit yang dilewati Icul saat berguling. */
export const SandalRaksasa: React.FC<{
  x: number;
  y: number;
  skala?: number;
  terlempar?: number;
}> = ({ x, y, skala = 1, terlempar = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${skala})`}>
    <ellipse cx={0} cy={6} rx={156} ry={26} fill="#000000" opacity={0.25} />
    <g transform={`translate(-62, ${-26 - 120 * terlempar}) rotate(${-14 + 180 * terlempar})`}>
      <ellipse cx={0} cy={0} rx={70} ry={27} fill="#111827" />
      <ellipse cx={0} cy={-6} rx={63} ry={21} fill="#22D3EE" />
      <path d="M -38 -10 Q 0 -52 38 -10" fill="none" stroke="#0E7490" strokeWidth={13} strokeLinecap="round" />
      <line x1={0} y1={-45} x2={0} y2={-12} stroke="#0E7490" strokeWidth={12} strokeLinecap="round" />
    </g>
    <g transform={`translate(64, ${-22 - 90 * terlempar}) rotate(${10 - 150 * terlempar})`}>
      <ellipse cx={0} cy={0} rx={70} ry={27} fill="#111827" />
      <ellipse cx={0} cy={-6} rx={63} ry={21} fill="#38BDF8" />
      <path d="M -38 -10 Q 0 -52 38 -10" fill="none" stroke="#0284C7" strokeWidth={13} strokeLinecap="round" />
      <line x1={0} y1={-45} x2={0} y2={-12} stroke="#0284C7" strokeWidth={12} strokeLinecap="round" />
    </g>
  </g>
);

/** Bayangan raksasa Mama yang melintas di lorong. */
export const BayanganMama: React.FC<{
  x: number;
  y: number;
  skala?: number;
  opacity?: number;
  balik?: boolean;
}> = ({ x, y, skala = 1, opacity = 0.55, balik = false }) => (
  <g
    transform={`translate(${x}, ${y}) scale(${balik ? -skala : skala}, ${skala})`}
    opacity={opacity}
    fill="#020617"
  >
    {/* Badan dan gaun panjang */}
    <path d="M -86 -520 Q -150 -500 -166 -390 L -214 -50 Q -220 0 -160 0 L 170 0 Q 224 0 214 -56 L 156 -396 Q 140 -500 84 -520 Z" />
    {/* Kerah dan bahu */}
    <path d="M -108 -520 Q 0 -584 108 -520 Q 140 -488 130 -456 Q 0 -506 -130 -456 Q -140 -488 -108 -520 Z" />
    {/* Kepala */}
    <circle cx={0} cy={-636} r={102} />
    {/* Sanggul rambut */}
    <circle cx={4} cy={-754} r={58} />
    <rect x={-26} y={-724} width={56} height={42} rx={18} />
    {/* Lengan kiri mengayun dan tas belanja */}
    <path d="M -128 -470 Q -226 -420 -238 -308 Q -246 -260 -206 -252 Q -170 -250 -166 -294 Q -156 -368 -104 -400 Z" />
    <path
      d="M -246 -244 Q -284 -160 -244 -120 L -164 -120 Q -132 -166 -160 -244 Z"
      opacity={0.9}
    />
    <path
      d="M -226 -244 Q -224 -306 -184 -304 Q -148 -300 -144 -244"
      fill="none"
      stroke="#020617"
      strokeWidth={16}
    />
    {/* Lengan kanan terangkat menunjuk */}
    <path d="M 122 -484 Q 208 -462 258 -540 Q 280 -566 256 -590 Q 232 -606 208 -574 Q 176 -520 112 -524 Z" />
    {/* Sandal raksasa di kaki */}
    <ellipse cx={-86} cy={6} rx={118} ry={30} />
    <ellipse cx={132} cy={10} rx={108} ry={28} />
    {/* Kilau mata dan senyum tipis agar jelas ini siluet Mama */}
    <ellipse cx={-36} cy={-648} rx={15} ry={8} fill="#7DD3FC" opacity={0.5} />
    <ellipse cx={42} cy={-648} rx={15} ry={8} fill="#7DD3FC" opacity={0.5} />
  </g>
);

/** Ledakan cahaya saat charger tertancap di stopkontak. */
export const LedakanCahaya: React.FC<{
  x: number;
  y: number;
  /** Frame sejak ledakan mulai (0 = ledakan baru terjadi). */
  t: number;
}> = ({ x, y, t }) => {
  const k = jepit(t / 26);
  const skala = interpolate(k, [0, 0.25, 1], [0.15, 1, 1.9], OPSI_JEPIT);
  const opacity = interpolate(k, [0, 0.12, 0.5, 1], [1, 1, 0.65, 0], OPSI_JEPIT);
  const putar = t * 3.4;
  const jari = 18;

  if (t < 0 || t > 26) return null;

  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <circle cx={0} cy={0} r={interpolate(k, [0, 1], [120, 640], OPSI_JEPIT)} fill="#FEF3C7" opacity={0.28} />
      <g transform={`rotate(${putar}) scale(${skala})`}>
        {Array.from({ length: jari }, (_, i) => {
          const panjang = i % 2 === 0 ? 560 : 360;
          const lebar = i % 2 === 0 ? 0.085 : 0.055;
          return (
            <polygon
              key={i}
              points={`0,0 ${panjang * lebar},-24 ${panjang},0 ${panjang * lebar},24`}
              fill={i % 2 === 0 ? "#FDE047" : "#FFFFFF"}
              transform={`rotate(${(i * 360) / jari})`}
              opacity={0.92}
            />
          );
        })}
        <circle cx={0} cy={0} r={170} fill="#FEF9C3" />
        <circle cx={0} cy={0} r={108} fill="#FFFFFF" />
      </g>
    </g>
  );
};

