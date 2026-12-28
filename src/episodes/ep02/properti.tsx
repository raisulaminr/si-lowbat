import React from "react";
import { useCurrentFrame } from "remotion";

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

const PUTIH = "#FFFFFF";
const DARK = "#0B1020";

const jepit = (nilai: number, min: number, maks: number) =>
  Math.min(maks, Math.max(min, nilai));

/* ========================================================================== */
/*  GELAS "PUNYA MAMA" & PECAHANNYA                                           */
/* ========================================================================== */

export type GelasMamaProps = {
  /** Titik tengah alas gelas (untuk menaruh di atas meja). */
  x: number;
  y: number;
  skala?: number;
  putar?: number;
};

/** Gelas kaca bening dengan label stiker "PUNYA MAMA" di bagian depan. */
export const GelasMama: React.FC<GelasMamaProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}>
    <ellipse cx={0} cy={2} rx={52} ry={9} fill="#000000" opacity={0.24} />

    {/* Badan gelas */}
    <path
      d="M -44 -146 L -36 -8 Q -34 0 -24 0 H 24 Q 34 0 36 -8 L 44 -146 Z"
      fill="#BAE6FD"
      opacity={0.34}
    />
    <path
      d="M -38 -136 L -31 -12 Q -30 -6 -22 -6 H 22 Q 30 -6 31 -12 L 38 -136 Z"
      fill="none"
      stroke="#E0F2FE"
      strokeWidth={3}
      opacity={0.55}
    />
    {/* Permukaan air / dasar kaca */}
    <path
      d="M -36 -14 Q 0 -6 36 -14 L 34 -6 Q 30 0 24 0 H -24 Q -30 0 -34 -6 Z"
      fill="#7DD3FC"
      opacity={0.45}
    />
    {/* Pantulan cahaya */}
    <path
      d="M -27 -126 L -21 -36"
      fill="none"
      stroke={PUTIH}
      strokeWidth={7}
      strokeLinecap="round"
      opacity={0.72}
    />
    <path
      d="M 27 -122 L 24 -88"
      fill="none"
      stroke={PUTIH}
      strokeWidth={4}
      strokeLinecap="round"
      opacity={0.5}
    />

    {/* Mulut gelas */}
    <ellipse
      cx={0}
      cy={-146}
      rx={44}
      ry={10}
      fill="#E0F2FE"
      opacity={0.48}
      stroke={PUTIH}
      strokeWidth={5}
    />

    {/* Garis luar tebal khas Si Lowbat */}
    <path
      d="M -44 -146 L -36 -8 Q -34 0 -24 0 H 24 Q 34 0 36 -8 L 44 -146"
      fill="none"
      stroke={PUTIH}
      strokeWidth={6}
      strokeLinejoin="round"
      strokeLinecap="round"
    />

    {/* Label "PUNYA MAMA" */}
    <g transform="rotate(-3 0 -76)">
      <rect
        x={-38}
        y={-106}
        width={76}
        height={60}
        rx={8}
        fill="#FFF7E6"
        stroke={DARK}
        strokeWidth={4}
      />
      <rect x={-25} y={-111} width={50} height={10} rx={3} fill="#FDE68A" opacity={0.9} />
      <text
        x={0}
        y={-78}
        textAnchor="middle"
        fill="#B91C1C"
        fontSize={18}
        fontWeight={900}
        fontFamily={HURUF}
      >
        PUNYA
      </text>
      <text
        x={0}
        y={-55}
        textAnchor="middle"
        fill={DARK}
        fontSize={21}
        fontWeight={900}
        fontFamily={HURUF}
      >
        MAMA
      </text>
    </g>
  </g>
);

const PECAHAN = [
  { x: -98, y: 8, putar: -24, s: 1.05, fill: "#E0F2FE", bentuk: "0,0 36,-12 24,12 -6,8" },
  { x: -60, y: -16, putar: 18, s: 0.8, fill: "#BAE6FD", bentuk: "0,0 26,-8 30,6 8,10" },
  { x: -32, y: 22, putar: -8, s: 0.95, fill: "#7DD3FC", bentuk: "0,0 30,-10 18,12 -10,6" },
  { x: 16, y: -12, putar: 38, s: 0.7, fill: "#E0F2FE", bentuk: "0,0 22,-8 16,10" },
  { x: 56, y: 12, putar: -14, s: 1.25, fill: "#BAE6FD", bentuk: "0,0 44,-18 30,16 6,10" },
  { x: 104, y: -6, putar: 42, s: 0.85, fill: "#E0F2FE", bentuk: "0,0 24,-8 18,12" },
  { x: 132, y: 16, putar: 10, s: 0.65, fill: "#7DD3FC", bentuk: "0,0 20,-6 12,10" },
  { x: -128, y: 24, putar: 35, s: 0.75, fill: "#BAE6FD", bentuk: "0,0 22,-8 14,10" },
  { x: 8, y: 30, putar: 62, s: 0.7, fill: "#E0F2FE", bentuk: "0,0 20,-6 14,10" },
  { x: 78, y: -26, putar: -46, s: 0.6, fill: "#BAE6FD", bentuk: "0,0 18,-6 12,8" },
  { x: -84, y: 30, putar: 8, s: 0.55, fill: "#7DD3FC", bentuk: "0,0 16,-5 10,8" },
];

export type PecahanGelasProps = {
  /** Titik tengah pecahan di lantai. */
  x: number;
  y: number;
  skala?: number;
  putar?: number;
  /** 0..1 kekuatan kilau cahaya pada serpihan kaca. */
  kilau?: number;
};

/** Pecahan gelas "PUNYA MAMA" berserakan di lantai, lengkap dengan serpihan label. */
export const PecahanGelas: React.FC<PecahanGelasProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
  kilau = 0.7,
}) => {
  const k = jepit(kilau, 0, 1);
  const ukuranBintang = 12 + 8 * k;
  return (
    <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}>
      {/* Genangan / kilau lantai */}
      <ellipse cx={0} cy={8} rx={154} ry={34} fill="#7DD3FC" opacity={0.16} />
      <ellipse cx={0} cy={8} rx={168} ry={38} fill="none" stroke="#BAE6FD" strokeWidth={4} opacity={0.3} />

      {PECAHAN.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.putar}) scale(${p.s})`}>
          <polygon
            points={p.bentuk}
            fill={p.fill}
            opacity={0.86}
            stroke={PUTIH}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path
            d="M 4 0 L 18 -4"
            fill="none"
            stroke={PUTIH}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.65}
          />
        </g>
      ))}

      {/* Serpihan label "MAMA" yang ikut pecah */}
      <g transform="translate(-26 26) rotate(-9)">
        <rect x={-30} y={-15} width={60} height={30} rx={5} fill="#FFF7E6" stroke={DARK} strokeWidth={4} />
        <text
          x={0}
          y={7}
          textAnchor="middle"
          fill="#B91C1C"
          fontSize={17}
          fontWeight={900}
          fontFamily={HURUF}
        >
          MAMA
        </text>
      </g>

      {/* Kilau bintang di beberapa serpihan */}
      {[
        { cx: -68, cy: -22, s: 0.85 },
        { cx: 78, cy: -18, s: 1 },
        { cx: 134, cy: 10, s: 0.65 },
        { cx: -122, cy: 26, s: 0.6 },
      ].map((b, i) => (
        <g key={i} transform={`translate(${b.cx} ${b.cy}) scale(${b.s})`} opacity={0.55 + 0.45 * k}>
          <path
            d={`M 0 ${-ukuranBintang} Q 0 0 ${ukuranBintang} 0 Q 0 0 0 ${ukuranBintang} Q 0 0 ${-ukuranBintang} 0 Q 0 0 0 ${-ukuranBintang} Z`}
            fill={PUTIH}
          />
          <circle cx={0} cy={0} r={4} fill="#38BDF8" />
        </g>
      ))}
    </g>
  );
};

/* ========================================================================== */
/*  BANTAL UNTUK LOMBATAN "LANTAI ADALAH LAVA"                                */
/* ========================================================================== */

export type BantalProps = {
  /** Titik tengah bantal. */
  x: number;
  y: number;
  lebar?: number;
  tinggi?: number;
  putar?: number;
  skala?: number;
  warna?: string;
  warnaMotif?: string;
};

/** Bantal empuk bergaya kartun dengan garis putih tebal. */
export const Bantal: React.FC<BantalProps> = ({
  x,
  y,
  lebar = 286,
  tinggi = 132,
  putar = 0,
  skala = 1,
  warna = "#F9A8D4",
  warnaMotif = "#EC4899",
}) => {
  const kiri = -lebar / 2;
  const atas = -tinggi / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}>
      <rect
        x={kiri}
        y={atas}
        width={lebar}
        height={tinggi}
        rx={42}
        fill={warna}
        stroke={PUTIH}
        strokeWidth={11}
        strokeLinejoin="round"
      />
      {/* Bayangan lembut di sisi bawah */}
      <path
        d={`M ${kiri + 30} ${tinggi / 2 - 16} Q 0 ${tinggi / 2 + 2} ${lebar / 2 - 30} ${tinggi / 2 - 16}`}
        fill="none"
        stroke={warnaMotif}
        strokeWidth={9}
        strokeLinecap="round"
        opacity={0.4}
      />
      {/* Kilau kain */}
      <path
        d={`M ${kiri + 34} ${atas + 30} Q ${kiri + 70} ${atas + 18} ${kiri + 110} ${atas + 22}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={9}
        strokeLinecap="round"
        opacity={0.6}
      />
      {/* Motif wajik */}
      <path
        d={`M 0 ${atas + 38} L 42 0 L 0 ${tinggi / 2 - 34} L -42 0 Z`}
        fill="none"
        stroke={warnaMotif}
        strokeWidth={8}
        strokeLinejoin="round"
        opacity={0.6}
      />
      <circle cx={0} cy={0} r={10} fill={PUTIH} opacity={0.8} />
    </g>
  );
};

export type DuaBantalProps = {
  x: number;
  y?: number;
  skala?: number;
  /** Warna bantal kiri/kanan; default pink dan biru muda. */
  warnaKiri?: string;
  warnaKanan?: string;
};

/** Dua bantal berjajar di lantai; titik `(x, y)` adalah tengah alas lantai. */
export const DuaBantal: React.FC<DuaBantalProps> = ({
  x,
  y = 1300,
  skala = 1,
  warnaKiri = "#F9A8D4",
  warnaKanan = "#7DD3FC",
}) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`}>
    <ellipse cx={-166} cy={4} rx={154} ry={22} fill="#000000" opacity={0.28} />
    <ellipse cx={166} cy={4} rx={154} ry={22} fill="#000000" opacity={0.28} />
    <Bantal
      x={-166}
      y={-68}
      putar={-4}
      warna={warnaKiri}
      warnaMotif="#EC4899"
    />
    <Bantal
      x={166}
      y={-66}
      putar={4}
      warna={warnaKanan}
      warnaMotif="#0284C7"
    />
  </g>
);

/* ========================================================================== */
/*  JEPITAN JEMURAN                                                           */
/* ========================================================================== */

export type JepitanProps = {
  /** Titik tengah jepitan. */
  x: number;
  y: number;
  skala?: number;
  putar?: number;
  warna?: string;
};

/** Jepitan jemuran model dua bilah dengan pegas di tengah. */
export const Jepitan: React.FC<JepitanProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
  warna = "#FDE68A",
}) => (
  <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}>
    {/* Bilah kiri & kanan */}
    <path
      d="M -4 -54 H -14 Q -22 -54 -22 -44 V 44 Q -22 56 -10 56 H -4 Z"
      fill={warna}
      stroke={PUTIH}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path
      d="M 4 -54 H 14 Q 22 -54 22 -44 V 44 Q 22 56 10 56 H 4 Z"
      fill={warna}
      stroke={PUTIH}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <line
      x1={0}
      y1={-52}
      x2={0}
      y2={54}
      stroke={DARK}
      strokeWidth={5}
      strokeLinecap="round"
      opacity={0.55}
    />
    {/* Pegas */}
    <circle cx={0} cy={-6} r={15} fill="none" stroke={DARK} strokeWidth={8} />
    <circle cx={0} cy={-6} r={15} fill="none" stroke="#F59E0B" strokeWidth={4} />
    <line x1={-20} y1={-6} x2={20} y2={-6} stroke={DARK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

/* ========================================================================== */
/*  SOROT SENTER HP                                                           */
/* ========================================================================== */

export type SinarSenterProps = {
  x: number;
  y: number;
  /** Arah sinar dalam derajat: 0 = kanan, 90 = bawah, 180 = kiri, -90 = atas. */
  arah?: number;
  panjang?: number;
  /** Setengah sudut bukaan kerucut dalam derajat. */
  bukaan?: number;
  intensitas?: number;
  warna?: string;
};

/** Kerucut cahaya senter HP untuk adegan gelap (tanpa gradient id, deterministik). */
export const SinarSenter: React.FC<SinarSenterProps> = ({
  x,
  y,
  arah = 0,
  panjang = 680,
  bukaan = 22,
  intensitas = 1,
  warna = "#E0F2FE",
}) => {
  const k = jepit(intensitas, 0, 1.5);
  const baji = (lebar: number, jauh: number, op: number) => {
    const sudut = (bukaan * lebar * Math.PI) / 180;
    const x1 = Math.cos(-sudut) * jauh;
    const y1 = Math.sin(-sudut) * jauh;
    const x2 = Math.cos(sudut) * jauh;
    const y2 = Math.sin(sudut) * jauh;
    return (
      <path
        d={`M 0 0 L ${x1} ${y1} A ${jauh} ${jauh} 0 0 1 ${x2} ${y2} Z`}
        fill={warna}
        opacity={op * k}
      />
    );
  };

  return (
    <g transform={`translate(${x} ${y}) rotate(${arah})`}>
      {baji(1, panjang, 0.07)}
      {baji(0.72, panjang * 0.94, 0.09)}
      {baji(0.44, panjang * 0.86, 0.11)}
      <circle cx={0} cy={0} r={64} fill={warna} opacity={0.12 * k} />
      <circle cx={0} cy={0} r={36} fill={warna} opacity={0.28 * k} />
      <circle cx={0} cy={0} r={17} fill={PUTIH} opacity={0.7 * k} />
    </g>
  );
};

/* ========================================================================== */
/*  LAYAR-LAYAR HP (UI ORISINAL)                                              */
/* ========================================================================== */

/** Bingkai HP serba guna; koordinat lokal 300×640, layar 264×580. */
const BingkaiPonsel: React.FC<{
  id: string;
  x: number;
  y: number;
  skala: number;
  putar: number;
  mati?: boolean;
  redup?: number;
  anak?: React.ReactNode;
}> = ({ id, x, y, skala, putar, mati = false, redup = 0, anak }) => {
  const gelap = jepit(redup, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${skala})`}>
      <defs>
        <clipPath id={`klip-layar-${id}`}>
          <rect x={-132} y={-290} width={264} height={580} rx={28} />
        </clipPath>
      </defs>

      {/* Tombol samping */}
      <rect x={148} y={-152} width={10} height={72} rx={5} fill="#334155" />
      <rect x={-158} y={-194} width={10} height={46} rx={5} fill="#334155" />

      {/* Badan HP */}
      <rect
        x={-150}
        y={-320}
        width={300}
        height={640}
        rx={46}
        fill="#0B1220"
        stroke="#475569"
        strokeWidth={8}
      />
      <rect x={-138} y={-308} width={276} height={616} rx={38} fill="#020617" />
      <rect
        x={-132}
        y={-290}
        width={264}
        height={580}
        rx={28}
        fill={mati ? "#020617" : "#0B1220"}
      />

      <g clipPath={`url(#klip-layar-${id})`}>
        {!mati ? <g opacity={1 - 0.5 * gelap}>{anak}</g> : null}
        {!mati && gelap > 0.001 ? (
          <rect
            x={-132}
            y={-290}
            width={264}
            height={580}
            fill="#020617"
            opacity={0.86 * gelap}
          />
        ) : null}
        {/* Pantulan kaca layar */}
        <path
          d="M -116 -284 L -44 -284 L -116 -160 Z"
          fill="#FFFFFF"
          opacity={mati ? 0.055 : 0.1}
        />
        <path
          d="M -116 -132 L -60 -132 L -116 -44 Z"
          fill="#FFFFFF"
          opacity={mati ? 0.025 : 0.045}
        />
      </g>

      {/* Lubang kamera / notch */}
      <rect x={-40} y={-306} width={80} height={24} rx={12} fill="#020617" />
      <circle cx={22} cy={-294} r={4} fill="#1E293B" />
      <rect x={-36} y={276} width={72} height={5} rx={2.5} fill={PUTIH} opacity={0.4} />
    </g>
  );
};

/** Bar kepala chat untuk HP Icul: kontak bernama MAMA. */
const KepalaChatMama: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={78} fill="#111C33" />
    <line x1={-132} y1={-212} x2={132} y2={-212} stroke="#1E293B" strokeWidth={3} />
    <path
      d="M -112 -258 L -122 -250 L -112 -242"
      fill="none"
      stroke="#E2E8F0"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx={-92} cy={-251} r={25} fill="#EC4899" stroke={PUTIH} strokeWidth={3} />
    <text
      x={-92}
      y={-241}
      textAnchor="middle"
      fill={PUTIH}
      fontSize={26}
      fontWeight={900}
      fontFamily={HURUF}
    >
      M
    </text>
    <text x={-58} y={-245} fill={PUTIH} fontSize={30} fontWeight={900} fontFamily={HURUF}>
      MAMA
    </text>
    <text x={-58} y={-221} fill="#4ADE80" fontSize={12} fontWeight={700} fontFamily={HURUF}>
      online
    </text>
    {/* Indikator baterai 1% */}
    <g transform="translate(96 -258)">
      <rect x={0} y={0} width={26} height={14} rx={4} fill="none" stroke="#EF4444" strokeWidth={3} />
      <rect x={28} y={4} width={4} height={6} rx={2} fill="#EF4444" />
      <rect x={3} y={3} width={5} height={8} rx={1.5} fill="#EF4444" />
    </g>
  </g>
);

/** Bar kepala chat untuk HP Mama: kontak bernama RAISUL. */
const KepalaChatIcul: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={78} fill="#111C33" />
    <line x1={-132} y1={-212} x2={132} y2={-212} stroke="#1E293B" strokeWidth={3} />
    <path
      d="M -112 -258 L -122 -250 L -112 -242"
      fill="none"
      stroke="#E2E8F0"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx={-92} cy={-251} r={25} fill="#FACC15" stroke={PUTIH} strokeWidth={3} />
    <text
      x={-92}
      y={-241}
      textAnchor="middle"
      fill={DARK}
      fontSize={26}
      fontWeight={900}
      fontFamily={HURUF}
    >
      R
    </text>
    <text x={-58} y={-245} fill={PUTIH} fontSize={26} fontWeight={900} fontFamily={HURUF}>
      RAISUL
    </text>
    <text x={-58} y={-221} fill="#4ADE80" fontSize={12} fontWeight={700} fontFamily={HURUF}>
      online
    </text>
  </g>
);

/** Isi chat di HP Icul: pesan terkirim ke kontak MAMA. */
const LayarChatIcul: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={580} fill="#0B1220" />
    <circle cx={70} cy={-80} r={120} fill="#1D4ED8" opacity={0.08} />
    <circle cx={-90} cy={160} r={130} fill="#0EA5E9" opacity={0.06} />
    <KepalaChatMama />

    {/* Gelembung pesan keluar */}
    <g>
      <path d="M 108 -58 L 126 -40 L 94 -54 Z" fill="#2563EB" stroke="#60A5FA" strokeWidth={2.5} strokeLinejoin="round" />
      <rect
        x={-96}
        y={-178}
        width={216}
        height={122}
        rx={20}
        fill="#2563EB"
        stroke="#60A5FA"
        strokeWidth={3}
      />
      <text x={-80} y={-145} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        Lex, gawat.
      </text>
      <text x={-80} y={-115} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        Gue mecahin gelas
      </text>
      <text x={-80} y={-85} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        kesayangan Mama.
      </text>
      <text x={114} y={-35} textAnchor="end" fill="#BAE6FD" fontSize={13} fontWeight={700} fontFamily={HURUF}>
        23.59 ✓✓
      </text>
    </g>

    {/* Kolom ketik */}
    <rect x={-120} y={232} width={240} height={42} rx={21} fill="#1E293B" stroke="#334155" strokeWidth={2.5} />
    <text x={-102} y={259} fill="#94A3B8" fontSize={13} fontWeight={700} fontFamily={HURUF}>
      Ketik pesan...
    </text>
    <circle cx={104} cy={253} r={16} fill="#2563EB" />
    <path d="M 98 253 H 110 M 105 247 L 111 253 L 105 259" fill="none" stroke={PUTIH} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Isi chat di HP Mama: pesan masuk dari RAISUL. */
const LayarChatMama: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={580} fill="#0B1220" />
    <circle cx={-80} cy={-90} r={120} fill="#7C3AED" opacity={0.08} />
    <circle cx={90} cy={170} r={130} fill="#EC4899" opacity={0.06} />
    <KepalaChatIcul />

    {/* Gelembung pesan masuk */}
    <g>
      <path d="M -108 -58 L -126 -40 L -94 -54 Z" fill="#1E293B" stroke="#475569" strokeWidth={2.5} strokeLinejoin="round" />
      <rect
        x={-120}
        y={-178}
        width={216}
        height={122}
        rx={20}
        fill="#1E293B"
        stroke="#475569"
        strokeWidth={3}
      />
      <text x={-104} y={-145} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        Lex, gawat.
      </text>
      <text x={-104} y={-115} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        Gue mecahin gelas
      </text>
      <text x={-104} y={-85} fill={PUTIH} fontSize={18} fontWeight={700} fontFamily={HURUF}>
        kesayangan Mama.
      </text>
      <text x={-108} y={-35} fill="#94A3B8" fontSize={13} fontWeight={700} fontFamily={HURUF}>
        23.59
      </text>
    </g>

    {/* Kolom ketik */}
    <rect x={-120} y={232} width={240} height={42} rx={21} fill="#1E293B" stroke="#334155" strokeWidth={2.5} />
    <text x={-102} y={259} fill="#94A3B8" fontSize={13} fontWeight={700} fontFamily={HURUF}>
      Balas pesan...
    </text>
    <circle cx={104} cy={253} r={16} fill="#334155" />
    <path d="M 98 253 H 110 M 105 247 L 111 253 L 105 259" fill="none" stroke="#94A3B8" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Layar HP Icul yang hidup lagi dengan baterai 1%. */
const LayarLowbatIcul: React.FC = () => {
  const frame = useCurrentFrame();
  const kedip = Math.floor(frame / 8) % 2 === 0;
  return (
    <g>
      <g opacity={0.3}>
        <LayarChatIcul />
      </g>
      <rect x={-132} y={-290} width={264} height={580} fill="#020617" opacity={0.74} />

      <circle cx={0} cy={20} r={118} fill="#EF4444" opacity={0.14} />

      {/* Ikon baterai lemah */}
      <g transform="translate(0 -148)">
        <rect x={-74} y={-36} width={148} height={72} rx={17} fill="none" stroke={PUTIH} strokeWidth={8} />
        <rect x={76} y={-14} width={15} height={28} rx={6} fill={PUTIH} />
        {kedip ? (
          <rect x={-62} y={-24} width={13} height={48} rx={6} fill="#EF4444" />
        ) : null}
        <line x1={6} y1={-26} x2={-12} y2={0} stroke="#FCA5A5" strokeWidth={7} strokeLinecap="round" opacity={kedip ? 1 : 0.25} />
        <line x1={-12} y1={0} x2={6} y2={0} stroke="#FCA5A5" strokeWidth={7} strokeLinecap="round" opacity={kedip ? 1 : 0.25} />
        <line x1={6} y1={0} x2={-6} y2={26} stroke="#FCA5A5" strokeWidth={7} strokeLinecap="round" opacity={kedip ? 1 : 0.25} />
      </g>

      <text x={0} y={-36} textAnchor="middle" fill="#FCA5A5" fontSize={22} fontWeight={900} fontFamily={HURUF}>
        BATERAI LEMAH
      </text>
      <text
        x={0}
        y={82}
        textAnchor="middle"
        fill="#EF4444"
        stroke={PUTIH}
        strokeWidth={9}
        paintOrder="stroke"
        strokeLinejoin="round"
        fontSize={92}
        fontWeight={900}
        fontFamily={HURUF}
      >
        1%
      </text>
      <text x={0} y={126} textAnchor="middle" fill={PUTIH} fontSize={19} fontWeight={900} fontFamily={HURUF}>
        TERSISA
      </text>
      <text x={0} y={196} textAnchor="middle" fill="#94A3B8" fontSize={13} fontWeight={700} fontFamily={HURUF}>
        pesan terkirim
      </text>
    </g>
  );
};

const IkonGrup: React.FC<{ x: number; y: number; warna: string }> = ({
  x,
  y,
  warna,
}) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={warna} strokeWidth={4} strokeLinecap="round">
    <circle cx={-9} cy={-10} r={8} />
    <path d="M -24 14 Q -24 -2 -9 -2 Q 2 -2 4 8" />
    <circle cx={12} cy={-6} r={7} />
    <path d="M 2 16 Q 4 2 16 2 Q 28 2 28 16" />
  </g>
);

const IkonSatuOrang: React.FC<{ x: number; y: number; warna: string }> = ({
  x,
  y,
  warna,
}) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={warna} strokeWidth={4} strokeLinecap="round">
    <circle cx={0} cy={-10} r={9} />
    <path d="M -17 16 Q -17 0 0 0 Q 17 0 17 16" />
  </g>
);

/** Layar menu hapus pesan di HP Icul: pilih "semua orang" atau "saya". */
const LayarMenuHapus: React.FC<{ sorot?: "semua" | "saya" | null }> = ({
  sorot = null,
}) => {
  const pil = (pilihan: "semua" | "saya") => {
    const aktif = sorot === pilihan;
    return {
      fill: aktif ? "#FACC15" : "#1E293B",
      stroke: aktif ? PUTIH : "#475569",
      teks: aktif ? DARK : PUTIH,
    };
  };
  const semua = pil("semua");
  const saya = pil("saya");
  return (
    <g>
      <g opacity={0.28}>
        <LayarChatIcul />
      </g>
      <rect x={-132} y={-290} width={264} height={580} fill="#020617" opacity={0.74} />

      {/* Lembar menu bawah */}
      <rect x={-132} y={-36} width={264} height={326} rx={26} fill="#0F1B33" stroke="#38BDF8" strokeWidth={4} />
      <rect x={-34} y={-24} width={68} height={7} rx={3.5} fill="#64748B" />
      <text x={0} y={8} textAnchor="middle" fill={PUTIH} fontSize={18} fontWeight={900} fontFamily={HURUF}>
        Hapus pesan ini?
      </text>

      {/* Opsi 1: Hapus untuk semua orang */}
      <g>
        <rect x={-116} y={24} width={232} height={88} rx={18} fill={semua.fill} stroke={semua.stroke} strokeWidth={3} />
        <text x={-102} y={56} fill={semua.teks} fontSize={18} fontWeight={900} fontFamily={HURUF}>
          Hapus untuk
        </text>
        <text x={-102} y={84} fill={semua.teks} fontSize={20} fontWeight={900} fontFamily={HURUF}>
          semua orang
        </text>
        <IkonGrup x={86} y={68} warna={semua.teks} />
      </g>

      {/* Opsi 2: Hapus untuk saya */}
      <g>
        <rect x={-116} y={122} width={232} height={88} rx={18} fill={saya.fill} stroke={saya.stroke} strokeWidth={3} />
        <text x={-102} y={154} fill={saya.teks} fontSize={18} fontWeight={900} fontFamily={HURUF}>
          Hapus untuk
        </text>
        <text x={-102} y={182} fill={saya.teks} fontSize={20} fontWeight={900} fontFamily={HURUF}>
          saya
        </text>
        <IkonSatuOrang x={86} y={166} warna={saya.teks} />
      </g>

      {/* Batal */}
      <rect x={-112} y={222} width={224} height={38} rx={12} fill="#1E293B" stroke="#334155" strokeWidth={2.5} />
      <text x={0} y={248} textAnchor="middle" fill="#CBD5E1" fontSize={16} fontWeight={900} fontFamily={HURUF}>
        Batal
      </text>
    </g>
  );
};

/** Layar HP Icul setelah pesan salah terhapus: hanya untuk dirinya sendiri. */
const LayarDihapusUntukSaya: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={580} fill="#0B1220" />
    <KepalaChatMama />

    {/* Gelembung sistem: pesan telah dihapus untuk Anda */}
    <rect
      x={-96}
      y={-190}
      width={192}
      height={102}
      rx={18}
      fill="#1E293B"
      stroke="#64748B"
      strokeWidth={2.5}
      strokeDasharray="10 7"
    />
    <text x={0} y={-156} textAnchor="middle" fill="#CBD5E1" fontSize={14} fontWeight={700} fontFamily={HURUF}>
      Pesan ini telah
    </text>
    <text x={0} y={-132} textAnchor="middle" fill="#CBD5E1" fontSize={14} fontWeight={700} fontFamily={HURUF}>
      dihapus untuk
    </text>
    <text x={0} y={-108} textAnchor="middle" fill="#CBD5E1" fontSize={14} fontWeight={700} fontFamily={HURUF}>
      Anda.
    </text>

    {/* Stempel besar "UNTUK SAYA" */}
    <rect x={-104} y={-54} width={208} height={148} rx={20} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={4} />
    <text x={0} y={-20} textAnchor="middle" fill="#FECACA" fontSize={15} fontWeight={900} letterSpacing={2} fontFamily={HURUF}>
      PESAN DIHAPUS
    </text>
    <text x={0} y={16} textAnchor="middle" fill={PUTIH} fontSize={18} fontWeight={900} letterSpacing={2} fontFamily={HURUF}>
      UNTUK
    </text>
    <text
      x={0}
      y={76}
      textAnchor="middle"
      fill="#FDE047"
      stroke={DARK}
      strokeWidth={6}
      paintOrder="stroke"
      strokeLinejoin="round"
      fontSize={58}
      fontWeight={900}
      fontFamily={HURUF}
    >
      SAYA
    </text>

    <rect x={-88} y={122} width={176} height={32} rx={16} fill="#1E293B" stroke="#475569" strokeWidth={2.5} />
    <text x={0} y={145} textAnchor="middle" fill="#FCA5A5" fontSize={13} fontWeight={900} fontFamily={HURUF}>
      hanya di HP ini
    </text>

    <rect x={-120} y={232} width={240} height={42} rx={21} fill="#1E293B" stroke="#334155" strokeWidth={2.5} />
    <text x={-102} y={259} fill="#94A3B8" fontSize={13} fontWeight={700} fontFamily={HURUF}>
      Ketik pesan...
    </text>
  </g>
);

/** Layar senter HP Mama. */
const LayarSenter: React.FC = () => (
  <g>
    <rect x={-132} y={-290} width={264} height={580} fill="#E0F2FE" />
    <circle cx={0} cy={-40} r={150} fill={PUTIH} opacity={0.65} />
    {/* Ikon senter */}
    <g transform="translate(0 -88)">
      <rect x={-30} y={-34} width={60} height={138} rx={18} fill="#0F172A" />
      <path d="M -30 -34 L 30 -34 L 52 -102 L -52 -102 Z" fill="#0F172A" />
      <rect x={-44} y={-112} width={88} height={16} rx={8} fill="#38BDF8" />
      <line x1={-2} y1={4} x2={-2} y2={66} stroke="#38BDF8" strokeWidth={8} strokeLinecap="round" />
      <path d="M -74 -120 L -92 -144 M 0 -128 V -154 M 74 -120 L 92 -144" fill="none" stroke="#0EA5E9" strokeWidth={8} strokeLinecap="round" />
    </g>
    <text x={0} y={126} textAnchor="middle" fill="#0F172A" fontSize={25} fontWeight={900} letterSpacing={3} fontFamily={HURUF}>
      SENTER
    </text>
    <text x={0} y={158} textAnchor="middle" fill="#0369A1" fontSize={15} fontWeight={900} fontFamily={HURUF}>
      ON
    </text>
    <rect x={-36} y={276} width={72} height={5} rx={2.5} fill="#0F172A" opacity={0.4} />
  </g>
);

/** Layar pengenalan wajah di HP Mama (memindai / ditolak). */
const LayarPengenalan: React.FC<{ status: "memindai" | "ditolak" }> = ({
  status,
}) => {
  const frame = useCurrentFrame();
  const memindai = status === "memindai";
  const progres = (frame % 54) / 54;
  const yPindai = -158 + progres * 250;
  const lebarProgres = 188 * (memindai ? progres : 1);

  return (
    <g>
      <rect x={-132} y={-290} width={264} height={580} fill="#07152D" />
      <defs>
        <linearGradient id="latar-pindai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B2445" />
          <stop offset="100%" stopColor="#061226" />
        </linearGradient>
      </defs>
      <rect x={-132} y={-290} width={264} height={72} fill="#0A1B35" />
      <line x1={-132} y1={-218} x2={132} y2={-218} stroke="#1E3A5F" strokeWidth={3} />
      <text x={0} y={-246} textAnchor="middle" fill="#7DD3FC" fontSize={17} fontWeight={900} letterSpacing={1} fontFamily={HURUF}>
        PENGENALAN WAJAH
      </text>

      {/* Kotak bidik */}
      <rect x={-96} y={-170} width={192} height={270} rx={26} fill="url(#latar-pindai)" stroke="#38BDF8" strokeWidth={4} />

      {/* Siluet wajah yang dipindai */}
      <g opacity={memindai ? 1 : 0.4} fill="none" stroke="#38BDF8" strokeLinecap="round">
        <ellipse cx={0} cy={-54} rx={46} ry={58} fill="#12365F" strokeWidth={4} />
        <path d="M -50 56 Q -46 12 0 12 Q 46 12 50 56" strokeWidth={4} />
        <circle cx={-17} cy={-62} r={5} fill="#7DD3FC" stroke="none" />
        <circle cx={17} cy={-62} r={5} fill="#7DD3FC" stroke="none" />
        <path d="M -26 -84 L -10 -88 M 26 -84 L 10 -88" strokeWidth={4} />
        <path d="M -12 -28 Q 0 -20 12 -28" strokeWidth={4} />
      </g>

      {/* Sudut bidik */}
      <g fill="none" stroke="#7DD3FC" strokeWidth={8} strokeLinecap="round">
        <path d="M -82 -140 V -158 H -64 M 82 -140 V -158 H 64" />
        <path d="M -82 78 V 96 H -64 M 82 78 V 96 H 64" />
      </g>

      {memindai ? (
        <g>
          <rect x={-92} y={yPindai - 16} width={184} height={32} fill="#22D3EE" opacity={0.18} />
          <line x1={-92} y1={yPindai} x2={92} y2={yPindai} stroke="#7DD3FC" strokeWidth={4} />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={-34} r={44} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={6} />
          <path d="M -16 -50 L 16 -18 M 16 -50 L -16 -18" fill="none" stroke={PUTIH} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}

      {memindai ? (
        <g>
          <text x={0} y={136} textAnchor="middle" fill={PUTIH} fontSize={20} fontWeight={900} fontFamily={HURUF}>
            Memindai wajah...
          </text>
          <rect x={-94} y={156} width={188} height={12} rx={6} fill="#1E293B" />
          <rect x={-94} y={156} width={lebarProgres} height={12} rx={6} fill="#38BDF8" />
          <text x={0} y={204} textAnchor="middle" fill="#7DD3FC" fontSize={13} fontWeight={700} fontFamily={HURUF}>
            tahan wajah di depan kamera
          </text>
        </g>
      ) : (
        <g>
          <text x={0} y={138} textAnchor="middle" fill="#FEF2F2" fontSize={18.5} fontWeight={900} fontFamily={HURUF}>
            Wajah tidak dikenali.
          </text>
          <text
            x={0}
            y={176}
            textAnchor="middle"
            fill="#FACC15"
            stroke={DARK}
            strokeWidth={6}
            paintOrder="stroke"
            strokeLinejoin="round"
            fontSize={29}
            fontWeight={900}
            fontFamily={HURUF}
          >
            Tapi mirip.
          </text>
          <rect x={-72} y={198} width={144} height={36} rx={18} fill="#1E293B" stroke="#475569" strokeWidth={2.5} />
          <text x={0} y={222} textAnchor="middle" fill="#CBD5E1" fontSize={14} fontWeight={900} fontFamily={HURUF}>
            Coba lagi
          </text>
        </g>
      )}

      <rect x={-36} y={276} width={72} height={5} rx={2.5} fill={PUTIH} opacity={0.4} />
    </g>
  );
};

/* ========================================================================== */
/*  KOMPONEN HP ICUL & HP MAMA                                                */
/* ========================================================================== */

export type LayarIcul = "chat" | "mati" | "lowbat" | "menu" | "dihapus";

export type HpIculProps = {
  x: number;
  y: number;
  skala?: number;
  putar?: number;
  /** Awalan id unik untuk clipPath bila ada lebih dari satu HP di satu layar. */
  id?: string;
  layar?: LayarIcul;
  /** Sorotan opsi saat layar menu hapus. */
  sorot?: "semua" | "saya" | null;
  redup?: number;
};

/** HP milik Icul. Layar: chat ke MAMA, mati, lowbat 1%, menu hapus, dihapus. */
export const HpIcul: React.FC<HpIculProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
  id = "hp-icul",
  layar = "chat",
  sorot = null,
  redup = 0,
}) => {
  const mati = layar === "mati";
  let anak: React.ReactNode = null;
  if (layar === "chat") anak = <LayarChatIcul />;
  else if (layar === "lowbat") anak = <LayarLowbatIcul />;
  else if (layar === "menu") anak = <LayarMenuHapus sorot={sorot} />;
  else if (layar === "dihapus") anak = <LayarDihapusUntukSaya />;

  return (
    <BingkaiPonsel
      id={id}
      x={x}
      y={y}
      skala={skala}
      putar={putar}
      mati={mati}
      redup={redup}
      anak={anak}
    />
  );
};

export type LayarMama = "senter" | "wajah" | "ditolak" | "chat" | "mati";

export type HpMamaProps = {
  x: number;
  y: number;
  skala?: number;
  putar?: number;
  id?: string;
  layar?: LayarMama;
  redup?: number;
};

/** HP milik Mama. Layar: senter, pengenalan wajah, ditolak, chat, mati. */
export const HpMama: React.FC<HpMamaProps> = ({
  x,
  y,
  skala = 1,
  putar = 0,
  id = "hp-mama",
  layar = "senter",
  redup = 0,
}) => {
  const mati = layar === "mati";
  let anak: React.ReactNode = null;
  if (layar === "senter") anak = <LayarSenter />;
  else if (layar === "wajah") anak = <LayarPengenalan status="memindai" />;
  else if (layar === "ditolak") anak = <LayarPengenalan status="ditolak" />;
  else if (layar === "chat") anak = <LayarChatMama />;

  return (
    <BingkaiPonsel
      id={id}
      x={x}
      y={y}
      skala={skala}
      putar={putar}
      mati={mati}
      redup={redup}
      anak={anak}
    />
  );
};
