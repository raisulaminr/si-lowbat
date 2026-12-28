import React from "react";
import { useCurrentFrame } from "remotion";

/** Kecepatan geser tiap lapis relatif terhadap gerak kamera. */
export const KECEPATAN_PINTU_KAMAR = {
  belakang: 0.3,
  tengah: 0.6,
  depan: 1,
} as const;

const GARIS_LANTAI = [-180, 60, 300, 780, 1020, 1260];
const GARIS_MENDATAR_LANTAI = [1335, 1430, 1560, 1740, 1960];
const GARIS_DINDING = Array.from({ length: 12 }, (_, i) => -160 + i * 130);

export type LapisPintuKamarProps = {
  /** Geseran latar dalam piksel dunia; tiap lapis bergerak sesuai kecepatannya. */
  geser?: number;
  /** 0..1 = malam/blackout; redupkan latar dan beri garis tepi cyan. */
  gelap?: number;
};

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

/** Geseran kamera untuk satu lapis, dihitung dari frame saat ini. */
const useGeserLapis = (kecepatan: number, geser: number) => {
  const frame = useCurrentFrame();
  const kameraX = Math.sin(frame / 75 + 0.8) * 42 + Math.sin(frame / 165) * 16;
  const kameraY = Math.cos(frame / 108 + 0.4) * 12;
  return {
    x: -kameraX * kecepatan - geser * kecepatan,
    y: -kameraY * kecepatan,
  };
};

/**
 * Lapis belakang pintu kamar: dinding malam, lantai, lis, dan permadani.
 * Koordinat dunia ep02, serasi dengan palet Kamar.
 */
export const PintuKamarBelakang: React.FC<LapisPintuKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_PINTU_KAMAR.belakang, geser);
  const redup = jepit(gelap);

  return (
    <>
      <defs>
        <linearGradient id="pintu-dinding" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C2144" />
          <stop offset="100%" stopColor="#193F72" />
        </linearGradient>
        <linearGradient id="pintu-lantai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#183963" />
          <stop offset="100%" stopColor="#081930" />
        </linearGradient>
      </defs>

      <g transform={`translate(${gerak.x}, ${gerak.y})`}>
        {/* Dinding */}
        <rect
          x={-200}
          y={-200}
          width={1480}
          height={1462}
          fill="url(#pintu-dinding)"
        />
        {GARIS_DINDING.map((x, i) => (
          <line
            key={i}
            x1={x}
            y1={-120}
            x2={x}
            y2={1196}
            stroke="#FFFFFF"
            strokeWidth={2}
            opacity={0.045}
          />
        ))}

        {/* Lis dinding dan lantai */}
        <rect x={-200} y={1196} width={1480} height={66} fill="#0A1D3B" />
        <rect
          x={-200}
          y={1196}
          width={1480}
          height={9}
          fill="#2B5FA3"
          opacity={0.8}
        />
        <rect
          x={-200}
          y={1260}
          width={1480}
          height={920}
          fill="url(#pintu-lantai)"
        />
        {GARIS_LANTAI.map((x, i) => (
          <line
            key={i}
            x1={540}
            y1={1260}
            x2={x}
            y2={2100}
            stroke="#4B7BBF"
            strokeWidth={4}
            opacity={0.14}
          />
        ))}
        {GARIS_MENDATAR_LANTAI.map((y, i) => (
          <line
            key={i}
            x1={-200}
            y1={y}
            x2={1280}
            y2={y}
            stroke="#4B7BBF"
            strokeWidth={4}
            opacity={0.12}
          />
        ))}

        {/* Permadani di depan pintu */}
        <ellipse cx={540} cy={1352} rx={336} ry={96} fill="#173F76" />
        <ellipse
          cx={540}
          cy={1352}
          rx={336}
          ry={96}
          fill="none"
          stroke="#2E62A8"
          strokeWidth={10}
        />
        <ellipse
          cx={540}
          cy={1352}
          rx={238}
          ry={58}
          fill="none"
          stroke="#2E62A8"
          strokeWidth={6}
          opacity={0.55}
        />

        {/* Mode gelap: redupkan latar + garis tepi cyan */}
        {redup > 0.001 ? (
          <g>
            <rect
              x={-200}
              y={-200}
              width={1480}
              height={2320}
              fill="#020617"
              opacity={0.58 * redup}
            />
            <g
              fill="none"
              stroke="#22D3EE"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55 * redup}
            >
              <line x1={-200} y1={1260} x2={1280} y2={1260} />
              <ellipse cx={540} cy={1352} rx={336} ry={96} opacity={0.75} />
            </g>
          </g>
        ) : null}
      </g>
    </>
  );
};

/** Lapis tengah: pintu kamar Icul, hiasan dinding, dan saklar. */
export const PintuKamarTengah: React.FC<LapisPintuKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_PINTU_KAMAR.tengah, geser);
  const redup = jepit(gelap);

  return (
    <g transform={`translate(${gerak.x}, ${gerak.y})`}>
      {/* Kusen dan daun pintu */}
      <g>
        <rect
          x={318}
          y={388}
          width={444}
          height={878}
          rx={18}
          fill="#24508F"
        />
        <rect
          x={346}
          y={416}
          width={388}
          height={850}
          rx={12}
          fill="#1A4380"
        />
        {/* Panel atas & bawah */}
        <rect
          x={390}
          y={468}
          width={300}
          height={262}
          rx={12}
          fill="#12315C"
          stroke="#1F4A85"
          strokeWidth={9}
        />
        <rect
          x={390}
          y={822}
          width={300}
          height={370}
          rx={12}
          fill="#12315C"
          stroke="#1F4A85"
          strokeWidth={9}
        />
        {/* Stiker petir khas kamar Icul */}
        <path
          d="M 552 540 L 494 632 L 534 632 L 514 702 L 584 600 L 544 600 Z"
          fill="#FACC15"
          stroke="#FDE68A"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Gagang pintu */}
        <circle cx={684} cy={852} r={19} fill="#FACC15" />
        <circle cx={684} cy={852} r={8} fill="#B45309" opacity={0.6} />
      </g>

      {/* Hiasan dinding kiri: bingkai baterai */}
      <g>
        <rect
          x={104}
          y={512}
          width={176}
          height={156}
          rx={16}
          fill="#12315C"
          stroke="#2B5FA3"
          strokeWidth={9}
        />
        <rect
          x={146}
          y={562}
          width={82}
          height={44}
          rx={10}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={7}
        />
        <rect x={230} y={572} width={12} height={24} rx={4} fill="#7DD3FC" />
        <rect x={156} y={572} width={16} height={24} rx={4} fill="#EF4444" />
      </g>

      {/* Saklar lampu di kanan pintu */}
      <g>
        <rect
          x={914}
          y={566}
          width={74}
          height={108}
          rx={14}
          fill="#1F4782"
          stroke="#2B5FA3"
          strokeWidth={7}
        />
        <rect x={938} y={588} width={26} height={40} rx={7} fill="#D7E6FF" />
      </g>

      {/* Mode gelap: redupkan + garis tepi cyan */}
      {redup > 0.001 ? (
        <g>
          <rect
            x={-200}
            y={-200}
            width={1480}
            height={2320}
            fill="#020617"
            opacity={0.58 * redup}
          />
          <g
            fill="none"
            stroke="#22D3EE"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55 * redup}
          >
            <rect x={318} y={388} width={444} height={878} rx={18} />
            <rect x={346} y={416} width={388} height={850} rx={12} opacity={0.7} />
            <rect x={390} y={468} width={300} height={262} rx={12} opacity={0.55} />
            <rect x={390} y={822} width={300} height={370} rx={12} opacity={0.55} />
            <path d="M 552 540 L 494 632 L 534 632 L 514 702 L 584 600 L 544 600 Z" />
            <circle cx={684} cy={852} r={19} />
            <rect x={104} y={512} width={176} height={156} rx={16} />
            <rect x={914} y={566} width={74} height={108} rx={14} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/** Lapis depan: pot dan sandal di tepi bawah layar (di bawah area subtitle). */
export const PintuKamarDepan: React.FC<LapisPintuKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_PINTU_KAMAR.depan, geser);
  const redup = jepit(gelap);

  return (
    <g transform={`translate(${gerak.x}, ${gerak.y})`}>
      <g opacity={1 - 0.5 * redup}>
        {/* Pot tanaman di kiri bawah */}
        <g>
          <ellipse cx={150} cy={1776} rx={112} ry={22} fill="#000000" opacity={0.22} />
          <ellipse cx={150} cy={1704} rx={60} ry={18} fill="#0F5132" />
          <path
            d="M 150 1702 Q 104 1636 116 1568 Q 146 1618 150 1688 Z"
            fill="#22C55E"
          />
          <path
            d="M 150 1702 Q 196 1630 188 1554 Q 154 1612 150 1688 Z"
            fill="#16A34A"
          />
          <path
            d="M 150 1700 Q 150 1620 148 1560 Q 170 1630 156 1700 Z"
            fill="#4ADE80"
          />
          <path
            d="M 104 1698 H 196 L 182 1774 Q 180 1788 166 1788 H 134 Q 120 1788 118 1774 Z"
            fill="#B45309"
          />
          <rect x={94} y={1688} width={112} height={24} rx={12} fill="#D97706" />
        </g>

        {/* Sandal jepit di kanan bawah */}
        <g transform="translate(894 1700) rotate(8)">
          <ellipse cx={0} cy={26} rx={92} ry={18} fill="#000000" opacity={0.2} />
          <ellipse cx={0} cy={0} rx={70} ry={22} fill="#111827" />
          <ellipse cx={0} cy={-5} rx={63} ry={16} fill="#38BDF8" />
          <path
            d="M -34 -8 Q 0 -40 34 -8"
            fill="none"
            stroke="#0284C7"
            strokeWidth={11}
            strokeLinecap="round"
          />
        </g>
      </g>

      {redup > 0.001 ? (
        <g
          fill="none"
          stroke="#22D3EE"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.5 * redup}
        >
          <path
            d="M 104 1698 H 196 L 182 1774 Q 180 1788 166 1788 H 134 Q 120 1788 118 1774 Z"
          />
          <ellipse cx={894} cy={1700} rx={70} ry={22} />
        </g>
      ) : null}
    </g>
  );
};

/** Versi lengkap latar pintu kamar untuk pemakaian berdiri sendiri. */
export const PintuKamar: React.FC<{ gelap?: number }> = ({ gelap = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      backgroundColor: "#081A36",
    }}
  >
    <svg
      viewBox="0 0 1080 1920"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block" }}
    >
      <PintuKamarBelakang gelap={gelap} />
      <PintuKamarTengah gelap={gelap} />
      <PintuKamarDepan gelap={gelap} />
    </svg>
  </div>
);
