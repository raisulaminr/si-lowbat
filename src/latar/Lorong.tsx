import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

/** Kecepatan tiap lapis lorong terhadap gerak kamera. */
export const KECEPATAN_LORONG = {
  belakang: 0.3,
  tengah: 0.6,
  depan: 1,
} as const;

export type LapisLorongProps = {
  /** Geseran latar dalam piksel dunia; tiap lapis bergerak sesuai kecepatannya. */
  geser?: number;
};

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const mod = (nilai: number, periode: number) =>
  ((nilai % periode) + periode) % periode;

const goyang = (frame: number, kecepatan: number, amplitudo: number) =>
  Math.sin(frame / 70 + kecepatan * 3) * amplitudo;

/**
 * Lapis belakang lorong: dinding panjang, lantai, langit-langit, dan
 * deretan pintu kecil yang mengecil ke arah titik hilang di kanan.
 */
export const LorongBelakang: React.FC<LapisLorongProps> = ({ geser = 0 }) => {
  const frame = useCurrentFrame();
  const geserLapis = geser * KECEPATAN_LORONG.belakang;
  const ayun = goyang(frame, 1, 12);
  const VP = { x: 992, y: 930 };

  // Pintu-pintu jauh: mengecil halus seiring makin ke kanan (kejauhan).
  const pintuJauh = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = mod(i * 150 + 40 - geserLapis, 1500) - 200 + ayun;
    const tinggi = interpolate(x, [-200, 1080], [310, 58], OPSI_JEPIT);
    const lebar = tinggi * 0.3;
    const dasar = interpolate(x, [-200, 1080], [1180, 968], OPSI_JEPIT);
    return { x, tinggi, lebar, dasar, i };
  });

  return (
    <g>
      <defs>
        <linearGradient id="lorong-dinding" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071827" />
          <stop offset="55%" stopColor="#0F3248" />
          <stop offset="100%" stopColor="#0A2437" />
        </linearGradient>
        <linearGradient id="lorong-lantai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#15405A" />
          <stop offset="100%" stopColor="#05121E" />
        </linearGradient>
        <radialGradient id="lorong-cahaya" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity={0.55} />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Dinding dan langit-langit */}
      <rect x={-900} y={-600} width={2880} height={1860} fill="url(#lorong-dinding)" />
      <rect x={-900} y={-600} width={2880} height={810} fill="#04101C" opacity={0.55} />

      {/* Panel dinding yang memanjang ke titik hilang */}
      <g opacity={0.35}>
        {[180, 420, 640, 830, 950].map((y, i) => (
          <line
            key={i}
            x1={-900}
            y1={260 - i * 64}
            x2={VP.x}
            y2={VP.y - (i - 0.5) * 34}
            stroke="#7DD3FC"
            strokeWidth={i === 0 ? 8 : 3}
            opacity={i === 0 ? 0.55 : 0.4}
          />
        ))}
        {[1330, 1100, 990].map((y, i) => (
          <line
            key={`b${i}`}
            x1={-900}
            y1={y + 180}
            x2={VP.x}
            y2={VP.y + i * 16}
            stroke="#7DD3FC"
            strokeWidth={3}
            opacity={0.36}
          />
        ))}
      </g>

      {/* Cahaya di ujung lorong */}
      <ellipse cx={VP.x} cy={VP.y} rx={260} ry={230} fill="url(#lorong-cahaya)" />
      <rect
        x={VP.x - 26}
        y={VP.y - 46}
        width={52}
        height={92}
        rx={8}
        fill="#BAE6FD"
        opacity={0.65}
      />

      {/* Deretan pintu yang mengecil di kejauhan */}
      <g>
        {pintuJauh.map((p) => (
          <g key={p.i} opacity={interpolate(p.x, [900, 1080], [0.85, 0.35], OPSI_JEPIT)}>
            <rect
              x={p.x - p.lebar / 2 - 4}
              y={p.dasar - p.tinggi - 5}
              width={p.lebar + 8}
              height={p.tinggi + 6}
              rx={Math.max(2, p.lebar * 0.1)}
              fill="#2B6F8F"
            />
            <rect
              x={p.x - p.lebar / 2}
              y={p.dasar - p.tinggi}
              width={p.lebar}
              height={p.tinggi}
              rx={Math.max(1, p.lebar * 0.06)}
              fill="#0B2538"
            />
            <circle
              cx={p.x + p.lebar * 0.22}
              cy={p.dasar - p.tinggi * 0.48}
              r={Math.max(1.5, p.lebar * 0.06)}
              fill="#FACC15"
            />
            <rect
              x={p.x - p.lebar * 0.34}
              y={p.dasar - p.tinggi - 22 - p.tinggi * 0.03}
              width={p.lebar * 0.68}
              height={Math.max(6, p.tinggi * 0.08)}
              rx={3}
              fill="#38BDF8"
              opacity={0.7}
            />
          </g>
        ))}
      </g>

      {/* Lampu dinding berulang, bergeser paling lambat */}
      <g transform={`translate(${-geserLapis * 0.55 + ayun}, 0)`}>
        {Array.from({ length: 10 }, (_, i) => {
          const x = i * 300 - 900;
          const y = 500;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={120} ry={130} fill="url(#lorong-cahaya)" />
              <rect x={x - 26} y={y - 16} width={52} height={16} rx={7} fill="#E0F2FE" />
              <rect x={x - 14} y={y} width={28} height={34} rx={6} fill="#38BDF8" opacity={0.6} />
            </g>
          );
        })}
      </g>

      {/* Lantai dan garis perspektif */}
      <path
        d={`M -900 1260 L ${VP.x} ${VP.y + 40} L ${VP.x} ${VP.y + 22} L -900 930 Z`}
        fill="#0B2C41"
        opacity={0.75}
      />
      <rect x={-900} y={1260} width={2880} height={900} fill="url(#lorong-lantai)" />
      <g opacity={0.3}>
        {[-900, -500, -100, 300, 650, 880].map((x, i) => (
          <line
            key={i}
            x1={x}
            y1={2100}
            x2={VP.x}
            y2={VP.y + 30}
            stroke="#7DD3FC"
            strokeWidth={4}
          />
        ))}
      </g>
      {[1340, 1430, 1570, 1770, 2020].map((y, i) => (
        <line
          key={i}
          x1={-900}
          y1={y}
          x2={1700}
          y2={y}
          stroke="#7DD3FC"
          strokeWidth={4}
          opacity={0.16}
        />
      ))}
    </g>
  );
};

/**
 * Lapis tengah lorong: pintu-pintu kamar berukuran sedang yang datang dari
 * kejauhan lalu membesar saat mendekat, bergeser lebih cepat dari dinding.
 */
export const LorongTengah: React.FC<LapisLorongProps> = ({ geser = 0 }) => {
  const frame = useCurrentFrame();
  const geserLapis = geser * KECEPATAN_LORONG.tengah;
  const ayun = goyang(frame, 2, 18);

  const pintu = Array.from({ length: 5 }, (_, i) => {
    const x = mod(i * 360 + 70 - geserLapis, 1800) - 300 + ayun;
    const tinggi = interpolate(x, [-300, 1160], [860, 260], OPSI_JEPIT);
    const lebar = tinggi * 0.31;
    const dasar = interpolate(x, [-300, 1160], [1310, 1010], OPSI_JEPIT);
    return { x, tinggi, lebar, dasar, i };
  });

  return (
    <g>
      <defs>
        <linearGradient id="lorong-pintu" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1A4E6C" />
          <stop offset="100%" stopColor="#0B2A40" />
        </linearGradient>
        <linearGradient id="lorong-kusen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B8FB5" />
          <stop offset="100%" stopColor="#1D5A78" />
        </linearGradient>
      </defs>
      {pintu.map((p) => {
        const xKiri = p.x - p.lebar / 2;
        const yAtas = p.dasar - p.tinggi;
        const r = Math.max(4, p.lebar * 0.08);
        const tebal = Math.max(3, p.lebar * 0.07);
        return (
          <g key={p.i}>
            {/* Kusen */}
            <rect
              x={xKiri - tebal}
              y={yAtas - tebal}
              width={p.lebar + tebal * 2}
              height={p.tinggi + tebal}
              rx={r}
              fill="url(#lorong-kusen)"
            />
            {/* Daun pintu */}
            <rect x={xKiri} y={yAtas} width={p.lebar} height={p.tinggi} rx={r} fill="url(#lorong-pintu)" />
            {/* Panel atas dan bawah */}
            <rect
              x={xKiri + p.lebar * 0.13}
              y={yAtas + p.tinggi * 0.08}
              width={p.lebar * 0.74}
              height={p.tinggi * 0.36}
              rx={r * 0.6}
              fill="#0A2336"
              stroke="#2F7FA3"
              strokeWidth={Math.max(2, tebal * 0.4)}
            />
            <rect
              x={xKiri + p.lebar * 0.13}
              y={yAtas + p.tinggi * 0.52}
              width={p.lebar * 0.74}
              height={p.tinggi * 0.39}
              rx={r * 0.6}
              fill="#0A2336"
              stroke="#2F7FA3"
              strokeWidth={Math.max(2, tebal * 0.4)}
            />
            {/* Gagang pintu */}
            <circle
              cx={xKiri + p.lebar * 0.82}
              cy={yAtas + p.tinggi * 0.56}
              r={Math.max(3.5, p.lebar * 0.055)}
              fill="#FACC15"
            />
            {/* Papan nomor kamar */}
            <rect
              x={p.x - p.lebar * 0.27}
              y={yAtas - p.tinggi * 0.13}
              width={p.lebar * 0.54}
              height={p.tinggi * 0.085}
              rx={4}
              fill="#0B1F3F"
              stroke="#7DD3FC"
              strokeWidth={Math.max(1.5, tebal * 0.28)}
            />
            <rect
              x={xKiri + p.lebar * 0.13}
              y={yAtas + p.tinggi * 0.16}
              width={p.lebar * 0.74}
              height={p.tinggi * 0.05}
              rx={3}
              fill="#7DD3FC"
              opacity={0.25}
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Lapis depan lorong: pilar depan yang melintas paling cepat, garis lantai,
 * dan papan penanda arah di dekat lantai.
 */
export const LorongDepan: React.FC<LapisLorongProps> = ({ geser = 0 }) => {
  const ayun = goyang(useCurrentFrame(), 3, 26);
  const geserLapis = geser * KECEPATAN_LORONG.depan;

  const pilar = [-1, 0, 1, 2, 3].map((i) => {
    const x = mod(i * 820 + 120 - geserLapis, 1640) - 280 + ayun;
    return { x, i };
  });

  return (
    <g>
      <defs>
        <linearGradient id="lorong-pilar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#04101C" />
          <stop offset="45%" stopColor="#0D2B3F" />
          <stop offset="100%" stopColor="#071827" />
        </linearGradient>
      </defs>

      {pilar.map((p) => (
        <g key={p.i}>
          <rect x={p.x} y={-500} width={46} height={2800} fill="url(#lorong-pilar)" opacity={0.86} />
          <rect x={p.x + 40} y={-500} width={6} height={2800} fill="#38BDF8" opacity={0.18} />
          {/* Lampu kecil di pilar */}
          <rect x={p.x + 10} y={880} width={26} height={84} rx={9} fill="#0B1F3F" />
          <rect
            x={p.x + 15}
            y={896}
            width={16} height={54}
            rx={6}
            fill="#FACC15"
            opacity={0.85}
          />
        </g>
      ))}

      {/* Garis lantai depan: selalu di bawah batas kaki tokoh (y=1300) */}
      <rect x={-900} y={1302} width={2880} height={12} fill="#7DD3FC" opacity={0.14} />
      <rect x={-900} y={1334} width={2880} height={8} fill="#7DD3FC" opacity={0.09} />
      <g transform={`translate(${-mod(geserLapis, 360)}, 0)`}>
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M ${i * 360 - 120} 1322 l 36 0 l 18 16 l -18 16 l -36 0 l 18 -16 Z`}
            fill="#FACC15"
            opacity={0.28}
          />
        ))}
      </g>
    </g>
  );
};
