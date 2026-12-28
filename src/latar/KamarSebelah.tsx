import React from "react";
import { useCurrentFrame } from "remotion";

/** Kecepatan tiap lapis kamar sebelah terhadap gerak kamera. */
export const KECEPATAN_KAMAR_SEBELAH = {
  belakang: 0.3,
  tengah: 0.6,
  depan: 1,
} as const;

export type LapisKamarSebelahProps = {
  /** Geseran latar dalam piksel dunia; tiap lapis bergerak sesuai kecepatannya. */
  geser?: number;
};

const goyang = (frame: number, kecepatan: number, amplitudo: number) =>
  Math.sin(frame / 68 + kecepatan * 4) * amplitudo;

/**
 * Lapis belakang kamar sebelah: dinding ungu hangat, jendela, lantai,
 * dan karpet. Paletnya sengaja berbeda dari kamar Icul yang biru dingin.
 */
export const KamarSebelahBelakang: React.FC<LapisKamarSebelahProps> = ({
  geser = 0,
}) => {
  const frame = useCurrentFrame();
  const x = -geser * KECEPATAN_KAMAR_SEBELAH.belakang + goyang(frame, 1, 14);
  const y = goyang(frame, 0.5, 8);

  return (
    <g>
      <defs>
        <linearGradient id="sebelah-dinding" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B1238" />
          <stop offset="100%" stopColor="#3A2463" />
        </linearGradient>
        <linearGradient id="sebelah-lantai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B1B47" />
          <stop offset="100%" stopColor="#0D071C" />
        </linearGradient>
        <linearGradient id="sebelah-kaca" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120C2B" />
          <stop offset="100%" stopColor="#3B2A72" />
        </linearGradient>
        <linearGradient id="sebelah-karpet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="50%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      <g transform={`translate(${x}, ${y})`}>
        <rect x={-900} y={-600} width={2880} height={1860} fill="url(#sebelah-dinding)" />

        {/* Motif garis vertikal dinding */}
        {Array.from({ length: 20 }, (_, i) => {
          const gx = -800 + i * 150;
          return (
            <line
              key={i}
              x1={gx}
              y1={-200}
              x2={gx}
              y2={1210}
              stroke="#E9D5FF"
              strokeWidth={3}
              opacity={0.06}
            />
          );
        })}

        {/* Jendela dengan bulan */}
        <g>
          <rect x={92} y={380} width={330} height={470} rx={26} fill="#E9D5FF" opacity={0.85} />
          <rect x={118} y={406} width={278} height={418} rx={14} fill="url(#sebelah-kaca)" />
          <circle cx={310} cy={520} r={40} fill="#FDE68A" />
          <circle cx={322} cy={510} r={9} fill="#EAB308" opacity={0.5} />
          <circle cx={176} cy={486} r={4} fill="#FFFFFF" opacity={0.8} />
          <circle cx={210} cy={640} r={3} fill="#FFFFFF" opacity={0.7} />
          <circle cx={350} cy={700} r={4} fill="#FFFFFF" opacity={0.65} />
          <line x1={257} y1={406} x2={257} y2={824} stroke="#E9D5FF" strokeWidth={10} />
          <line x1={118} y1={612} x2={396} y2={612} stroke="#E9D5FF" strokeWidth={10} />
          {/* Tirai */}
          <path d="M 62 360 H 132 V 830 Q 92 846 62 826 Z" fill="#A855F7" opacity={0.75} />
          <path d="M 382 360 H 452 V 826 Q 414 846 382 830 Z" fill="#A855F7" opacity={0.75} />
          <rect x={48} y={344} width={420} height={18} rx={9} fill="#6D28D9" />
          <circle cx={48} cy={353} r={14} fill="#FACC15" />
          <circle cx={468} cy={353} r={14} fill="#FACC15" />
        </g>

        {/* Hiasan bingkai bulan dan bintang di kanan atas */}
        <g>
          <rect
            x={690}
            y={420}
            width={214}
            height={190}
            rx={18}
            fill="#241747"
            stroke="#7C3AED"
            strokeWidth={10}
          />
          <path
            d="M 820 462 A 54 54 0 1 0 820 566 A 42 42 0 1 1 820 462 Z"
            fill="#FDE68A"
          />
          <circle cx={744} cy={476} r={7} fill="#FDE68A" />
          <circle cx={862} cy={494} r={5} fill="#FDE68A" />
        </g>

        {/* Lis dinding dan lantai */}
        <rect x={-900} y={1194} width={2880} height={46} fill="#170D30" />
        <rect x={-900} y={1194} width={2880} height={9} fill="#A855F7" opacity={0.55} />
        <rect x={-900} y={1238} width={2880} height={980} fill="url(#sebelah-lantai)" />
        {[-700, -350, 0, 350, 700, 1050, 1400, 1750].map((gx, i) => (
          <line
            key={i}
            x1={540}
            y1={1238}
            x2={gx}
            y2={2200}
            stroke="#C084FC"
            strokeWidth={4}
            opacity={0.12}
          />
        ))}
        {[1318, 1420, 1560, 1760, 2020].map((gy, i) => (
          <line
            key={i}
            x1={-900}
            y1={gy}
            x2={1980}
            y2={gy}
            stroke="#C084FC"
            strokeWidth={4}
            opacity={0.12}
          />
        ))}

        {/* Karpet ungu bergaris */}
        <ellipse cx={560} cy={1340} rx={390} ry={86} fill="#241747" />
        <ellipse
          cx={560}
          cy={1340}
          rx={390}
          ry={86}
          fill="none"
          stroke="url(#sebelah-karpet)"
          strokeWidth={12}
          opacity={0.7}
        />
        <ellipse
          cx={560}
          cy={1340}
          rx={270}
          ry={50}
          fill="none"
          stroke="#E9D5FF"
          strokeWidth={5}
          opacity={0.28}
        />
      </g>
    </g>
  );
};

/**
 * Lapis tengah kamar sebelah: lemari buku di kiri, meja dengan stopkontak
 * dan stasiun charger di kanan, serta stopkontak tempat charger ditancapkan.
 */
export const KamarSebelahTengah: React.FC<LapisKamarSebelahProps> = ({
  geser = 0,
}) => {
  const frame = useCurrentFrame();
  const x = -geser * KECEPATAN_KAMAR_SEBELAH.tengah + goyang(frame, 2, 22);
  const y = goyang(frame, 1, 10);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <linearGradient id="sebelah-meja" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id="sebelah-lemari" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2A72" />
          <stop offset="100%" stopColor="#1E1240" />
        </linearGradient>
      </defs>

      {/* Lemari buku di kiri */}
      <g>
        <rect x={82} y={760} width={300} height={470} rx={18} fill="url(#sebelah-lemari)" />
        <rect x={100} y={778} width={264} height={434} rx={10} fill="#150C2E" />
        {[778, 922, 1066].map((rak, i) => (
          <g key={i}>
            <rect x={104} y={rak + 128} width={256} height={12} fill="#4C1D95" />
            {[0, 1, 2, 3, 4, 5].map((b) => {
              const warna = ["#F472B6", "#FACC15", "#38BDF8", "#34D399", "#FB923C", "#A78BFA"][
                (b + i) % 6
              ];
              return (
                <rect
                  key={b}
                  x={116 + b * 38}
                  y={rak + 128 - (86 + ((b * 13 + i * 7) % 26))}
                  width={28}
                  height={86 + ((b * 13 + i * 7) % 26)}
                  rx={4}
                  fill={warna}
                  opacity={0.85}
                />
              );
            })}
          </g>
        ))}
        {/* Tanaman rambat di atas lemari */}
        <path
          d="M 380 760 Q 420 690 450 720 Q 470 750 438 780"
          fill="none"
          stroke="#34D399"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <ellipse cx={412} cy={706} rx={34} ry={18} fill="#34D399" transform="rotate(-24 412 706)" />
        <ellipse cx={452} cy={740} rx={30} ry={16} fill="#10B981" transform="rotate(20 452 740)" />
      </g>

      {/* Meja charger di kanan */}
      <g>
        {/* Kaki meja */}
        <rect x={748} y={1120} width={26} height={130} rx={8} fill="#3B1E75" />
        <rect x={1012} y={1120} width={26} height={130} rx={8} fill="#3B1E75" />
        {/* Daun meja */}
        <rect x={710} y={1082} width={366} height={44} rx={14} fill="url(#sebelah-meja)" />
        <rect x={724} y={1086} width={338} height={12} rx={6} fill="#C4B5FD" opacity={0.6} />
        <rect x={744} y={1126} width={298} height={36} rx={8} fill="#3B1E75" />

        {/* Stopkontak di dinding */}
        <g>
          <rect x={842} y={824} width={104} height={104} rx={20} fill="#E9D5FF" />
          <rect x={856} y={838} width={76} height={76} rx={13} fill="#EDE9FE" />
          <rect x={874} y={860} width={8} height={28} rx={4} fill="#4C1D95" />
          <rect x={906} y={860} width={8} height={28} rx={4} fill="#4C1D95" />
          <circle cx={894} cy={902} r={3.5} fill="#4C1D95" />
          {/* Kabel dari stopkontak ke bawah meja */}
          <path
            d="M 894 928 C 894 990 950 1000 940 1040 C 932 1078 880 1084 884 1126"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>

        {/* Lampu meja hangat */}
        <g>
          <ellipse cx={782} cy={1056} rx={50} ry={13} fill="#FDE68A" />
          <line
            x1={782}
            y1={1054}
            x2={782}
            y2={980}
            stroke="#FDE68A"
            strokeWidth={9}
            strokeLinecap="round"
          />
          <path
            d="M 742 966 L 822 966 L 800 906 L 764 906 Z"
            fill="#FBBF24"
            stroke="#FEF3C7"
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <circle cx={782} cy={1004} r={104} fill="#FBBF24" opacity={0.09} />
        </g>

        {/* Charger & kabel di atas meja */}
        <g>
          <rect x={920} y={1020} width={64} height={62} rx={16} fill="#F8FAFC" />
          <rect x={934} y={1032} width={36} height={22} rx={6} fill="#FACC15" />
          <rect x={948} y={1004} width={8} height={22} rx={4} fill="#E2E8F0" />
          <rect x={960} y={1004} width={8} height={22} rx={4} fill="#E2E8F0" />
          <path
            d="M 984 1052 C 1060 1040 1050 1110 1002 1108"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>
      </g>
    </g>
  );
};

/**
 * Lapis depan kamar sebelah: pot tanaman besar di kiri, tumpukan kabel dan
 * buku di kanan, serta garis lantai tipis di bawah batas kaki tokoh.
 */
export const KamarSebelahDepan: React.FC<LapisKamarSebelahProps> = ({
  geser = 0,
}) => {
  const frame = useCurrentFrame();
  const x = -geser * KECEPATAN_KAMAR_SEBELAH.depan + goyang(frame, 3, 30);
  const y = goyang(frame, 1.5, 14);

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Pot tanaman di kiri */}
      <g>
        <ellipse cx={112} cy={1670} rx={128} ry={24} fill="#000000" opacity={0.24} />
        <path
          d="M 58 1500 Q 20 1370 78 1260 Q 112 1360 104 1500 Z"
          fill="#059669"
        />
        <path
          d="M 104 1504 Q 128 1340 196 1244 Q 190 1380 142 1504 Z"
          fill="#10B981"
        />
        <path
          d="M 92 1504 Q 84 1380 146 1310 Q 140 1410 126 1504 Z"
          fill="#34D399"
        />
        <path
          d="M 40 1500 L 170 1500 L 148 1672 Q 146 1686 130 1686 L 80 1686 Q 64 1686 62 1672 Z"
          fill="#7C3AED"
        />
        <rect x={32} y={1488} width={146} height={32} rx={16} fill="#A855F7" />
      </g>

      {/* Tumpukan buku dan kabel di kanan */}
      <g>
        <ellipse cx={950} cy={1676} rx={134} ry={24} fill="#000000" opacity={0.22} />
        <rect x={876} y={1614} width={160} height={42} rx={10} fill="#F472B6" />
        <rect x={888} y={1574} width={140} height={40} rx={10} fill="#38BDF8" />
        <rect x={900} y={1538} width={120} height={36} rx={10} fill="#FACC15" />
        <path
          d="M 960 1538 C 1010 1500 1050 1530 1010 1490 C 980 1460 1030 1430 1060 1448"
          fill="none"
          stroke="#E9D5FF"
          strokeWidth={9}
          strokeLinecap="round"
          opacity={0.7}
        />
      </g>

      {/* Garis lantai depan, di bawah y=1300 agar tidak menutupi kaki */}
      <rect x={-900} y={1304} width={2880} height={10} fill="#C084FC" opacity={0.16} />
    </g>
  );
};
