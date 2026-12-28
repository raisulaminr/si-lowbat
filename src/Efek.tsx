import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  staticFile,
} from "remotion";

const FPS = 30;
const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

const mod = (nilai: number, pembagi: number) =>
  ((nilai % pembagi) + pembagi) % pembagi;

/** Durasi satu kali putar efek.mp3 (sekitar 0,5 detik). */
export const DURASI_EFEK_SUARA = 20;

/**
 * Audio episode: musik latar volume 0.12 dan efek.mp3 yang diputar ulang
 * dengan Sequence di awal tiap shot.
 */
export const AudioEfek: React.FC<{ mulaiShot: number[] }> = ({ mulaiShot }) => (
  <>
    <Audio src={staticFile("musik.mp3")} volume={0.12} />
    {mulaiShot.map((frameMulai, i) => (
      <Sequence key={i} from={frameMulai} durationInFrames={DURASI_EFEK_SUARA}>
        <Audio src={staticFile("efek.mp3")} volume={0.5} />
      </Sequence>
    ))}
  </>
);

// ---------------------------------------------------------------------------
// Garis kecepatan saat lari (koordinat layar 1080x1920, di bawah HUD/subtitle)
// ---------------------------------------------------------------------------

const JUMLAH_GARIS = 24;

export type GarisKecepatanProps = {
  frame: number;
  /** 0 = tidak tampak, 1 = kencang penuh. */
  kekuatan?: number;
  /** Arah lari tokoh; garis melesat ke arah sebaliknya. */
  arah?: "kanan" | "kiri";
  warna?: string;
};

export const GarisKecepatan: React.FC<GarisKecepatanProps> = ({
  frame,
  kekuatan = 0,
  arah = "kanan",
  warna = "#E0F2FE",
}) => {
  const k = jepit(kekuatan);
  if (k <= 0.01) return null;

  // Tokoh lari ke kanan -> garis melesat ke kiri, dan sebaliknya.
  const arahGerak = arah === "kanan" ? -1 : 1;

  return (
    <g opacity={k}>
      {Array.from({ length: JUMLAH_GARIS }, (_, i) => {
        const y = 230 + ((i * 197) % 1010);
        const kecepatan = 62 + (i % 5) * 18;
        const x = mod(i * 163 + frame * kecepatan * arahGerak, 1680) - 300;
        const panjang = 120 + (i % 4) * 62;
        const tebal = 5 + (i % 3) * 3;
        const kedip = 0.68 + 0.32 * Math.sin(frame / 3 + i * 1.7);
        const opasitas = (0.3 + (i % 4) * 0.11) * kedip;
        const condong = (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 5);
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + panjang * -arahGerak}
            y2={y + condong}
            stroke={warna}
            strokeWidth={tebal}
            strokeLinecap="round"
            opacity={opasitas}
          />
        );
      })}
      {/* Beberapa garis tebal dekat tepi layar untuk kesan melesat */}
      {[0, 1, 2].map((i) => {
        const y = 360 + i * 330;
        const kecepatan = 96 + i * 18;
        const x = mod(i * 431 + frame * kecepatan * arahGerak, 1800) - 360;
        return (
          <line
            key={`tebal-${i}`}
            x1={x}
            y1={y}
            x2={x + (i === 1 ? 430 : 300) * -arahGerak}
            y2={y + (i === 1 ? -12 : 8)}
            stroke={warna}
            strokeWidth={11}
            strokeLinecap="round"
            opacity={0.2}
          />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Kepulan debu saat mendarat / benturan (koordinat dunia)
// ---------------------------------------------------------------------------

export type KepulanDebuProps = {
  /** Titik pusat benturan di lantai dunia. */
  x: number;
  y: number;
  /** 0 = debu baru muncul, 1 = sudah menghilang. */
  k: number;
  skala?: number;
  warna?: string;
};

export const KepulanDebu: React.FC<KepulanDebuProps> = ({
  x,
  y,
  k,
  skala = 1,
  warna = "#E2E8F0",
}) => {
  const p = jepit(k);
  if (p <= 0 || p >= 1) return null;

  const opasitas = interpolate(
    p,
    [0, 0.18, 0.62, 1],
    [0, 0.8, 0.5, 0],
    OPSI_JEPIT,
  );
  const radius = interpolate(p, [0, 1], [18, 62], OPSI_JEPIT);
  const cincin = interpolate(p, [0, 1], [26, 190], OPSI_JEPIT);

  const kepul = [
    { x: -1, y: 0.1, r: 1, naik: 0.5 },
    { x: 1, y: 0.08, r: 0.95, naik: 0.42 },
    { x: -0.52, y: -0.34, r: 0.78, naik: 1.15 },
    { x: 0.55, y: -0.3, r: 0.86, naik: 1.05 },
    { x: 0.05, y: -0.62, r: 0.66, naik: 1.55 },
    { x: -0.98, y: -0.26, r: 0.6, naik: 0.9 },
    { x: 1.02, y: -0.22, r: 0.62, naik: 0.85 },
  ];

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${skala})`}
      opacity={opasitas}
    >
      {/* Cincin hentakan di lantai */}
      <ellipse
        cx={0}
        cy={4}
        rx={cincin}
        ry={cincin * 0.26}
        fill="none"
        stroke={warna}
        strokeWidth={10}
        opacity={0.55}
      />
      {kepul.map((c, i) => {
        const jarak = interpolate(p, [0, 1], [34, 148], OPSI_JEPIT);
        const cx = c.x * jarak * (0.8 + (i % 3) * 0.1);
        const cy = -12 - p * 74 * c.naik + c.y * 26;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={radius * c.r} fill={warna} />
            <circle
              cx={cx - radius * c.r * 0.28}
              cy={cy - radius * c.r * 0.28}
              r={radius * c.r * 0.42}
              fill="#FFFFFF"
              opacity={0.42}
            />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Keringat beterbangan saat panik (koordinat dunia, berpusat di kepala)
// ---------------------------------------------------------------------------

const JUMLAH_KERINGAT = 10;

export type KeringatBeterbanganProps = {
  /** Titik pusat kepala di dunia. */
  x: number;
  y: number;
  frame: number;
  /** 0 = tidak ada, 1 = panik penuh. */
  kekuatan?: number;
  skala?: number;
};

export const KeringatBeterbangan: React.FC<KeringatBeterbanganProps> = ({
  x,
  y,
  frame,
  kekuatan = 0,
  skala = 1,
}) => {
  const k = jepit(kekuatan);
  if (k <= 0.02) return null;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {Array.from({ length: JUMLAH_KERINGAT }, (_, i) => {
        const fase = mod(frame * (0.052 + (i % 3) * 0.009) + i * 0.371, 1);
        const sudutDerajat =
          (i * 360) / JUMLAH_KERINGAT +
          18 +
          Math.sin(frame / 9 + i * 1.3) * 16;
        const sudut = (sudutDerajat * Math.PI) / 180;
        const jarak =
          (108 + 158 * fase) * skala * (0.88 + (i % 3) * 0.11);
        const px = Math.cos(sudut) * jarak;
        const py = Math.sin(sudut) * jarak * 0.86 - 16 * fase;
        const opasitas = k * Math.sin(Math.PI * fase) * 0.95;
        const ukuran =
          skala * (0.78 + (i % 2) * 0.26) * (1.05 - fase * 0.32);
        const rotasi = sudutDerajat + 90;
        return (
          <g
            key={i}
            transform={`translate(${px}, ${py}) rotate(${rotasi}) scale(${ukuran})`}
            opacity={opasitas}
          >
            <path
              d="M 0 -19 C 12 -3 13 11 0 19 C -13 11 -12 -3 0 -19 Z"
              fill="#BAE6FD"
              stroke="#0C4A6E"
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <ellipse cx={-4} cy={2} rx={3} ry={6} fill="#FFFFFF" opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Teks komik (koordinat layar, selalu di atas dunia tapi di bawah subtitle)
// ---------------------------------------------------------------------------

export type TeksKomikProps = {
  teks: string;
  x: number;
  y: number;
  /** Frame sejak teks mulai muncul. */
  t: number;
  durasi?: number;
  rotasi?: number;
  skala?: number;
  ukuran?: number;
  warna?: string;
  warnaGaris?: string;
};

export const TeksKomik: React.FC<TeksKomikProps> = ({
  teks,
  x,
  y,
  t,
  durasi = 22,
  rotasi = 0,
  skala = 1,
  ukuran = 112,
  warna = "#FDE047",
  warnaGaris = "#0F172A",
}) => {
  if (t < 0 || t > durasi) return null;

  const pop = spring({
    frame: Math.min(t, 18),
    fps: FPS,
    config: { damping: 8, stiffness: 260, mass: 0.5 },
  });
  const pudar = 1 - jepit((t - (durasi - 6)) / 6);
  const skalaAkhir =
    (0.32 + 0.68 * pop) * skala * (0.94 + 0.06 * Math.sin(t * 0.9));
  const putar = rotasi + Math.sin(t * 0.55) * 3.2;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${putar}) scale(${skalaAkhir})`}
      opacity={pudar}
    >
      {/* Ledakan garis aksi di belakang teks */}
      <g opacity={0.9}>
        {Array.from({ length: 12 }, (_, i) => {
          const sudut = (i * 360) / 12 + 8;
          const luar = 176 + (i % 2) * 34;
          const dalam = 132 + (i % 2) * 14;
          return (
            <line
              key={i}
              x1={Math.cos((sudut * Math.PI) / 180) * dalam}
              y1={Math.sin((sudut * Math.PI) / 180) * dalam * 0.62}
              x2={Math.cos((sudut * Math.PI) / 180) * luar}
              y2={Math.sin((sudut * Math.PI) / 180) * luar * 0.62}
              stroke={warna}
              strokeWidth={i % 2 === 0 ? 15 : 9}
              strokeLinecap="round"
              opacity={0.85}
            />
          );
        })}
      </g>

      {/* Bayangan teks */}
      <text
        x={10}
        y={12}
        textAnchor="middle"
        fontFamily={HURUF}
        fontWeight={900}
        fontSize={ukuran}
        fill="#7C2D12"
        stroke="#7C2D12"
        strokeWidth={24}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {teks}
      </text>

      {/* Teks utama dengan garis tebal ala komik */}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily={HURUF}
        fontWeight={900}
        fontSize={ukuran}
        fill={warna}
        stroke={warnaGaris}
        strokeWidth={20}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {teks}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------
// Kilatan putih saat colok charger (di bawah subtitle)
// ---------------------------------------------------------------------------

export const KilatPutih: React.FC<{ kekuatan: number; warna?: string }> = ({
  kekuatan,
  warna = "#FEF9C3",
}) => {
  const k = jepit(kekuatan);
  if (k <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: warna,
        opacity: k,
        pointerEvents: "none",
      }}
    />
  );
};

// ---------------------------------------------------------------------------
// Getar layar saat benturan / mendarat
// ---------------------------------------------------------------------------

export type Benturan = {
  /** Waktu mulai benturan dalam frame relatif shot. */
  mulai: number;
  /** Kekuatan getar dalam piksel. */
  kekuatan: number;
  durasi?: number;
};

export type HasilGetaran = {
  x: number;
  y: number;
  rot: number;
};

/**
 * Getaran layar yang meredam cepat setelah benturan. Dipakai untuk menggeser
 * dan memiringkan kamera sesaat tanpa menyentuh HUD maupun subtitle.
 */
export const hitungGetaran = (
  t: number,
  daftar: Benturan[],
): HasilGetaran => {
  let x = 0;
  let y = 0;
  let rot = 0;

  daftar.forEach((b, i) => {
    const durasi = b.durasi ?? 16;
    const lewat = t - b.mulai;
    if (lewat < 0 || lewat > durasi) return;
    const redam = Math.pow(1 - lewat / durasi, 2);
    const amplitudo = b.kekuatan * redam;
    x += Math.sin(lewat * 2.9 + i * 1.7) * amplitudo;
    y += Math.cos(lewat * 3.7 + i * 2.3) * amplitudo * 0.8;
    rot += Math.sin(lewat * 3.3 + i * 1.1) * amplitudo * 0.09;
  });

  return { x, y, rot };
};
