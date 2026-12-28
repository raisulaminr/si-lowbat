import React from "react";
import { useCurrentFrame } from "remotion";

/** Kecepatan geser tiap lapis relatif terhadap gerak kamera. */
export const KECEPATAN_LAPIS = {
  belakang: 0.3,
  tengah: 0.6,
  depan: 1,
} as const;

const GARIS_LANTAI = [-180, 60, 300, 780, 1020, 1260];
const GARIS_MENDATAR_LANTAI = [1335, 1430, 1560, 1740, 1960];
const GARIS_DINDING = Array.from({ length: 12 }, (_, i) => -160 + i * 130);

const BINTANG_JENDELA = [
  { x: 786, y: 492, r: 4 },
  { x: 826, y: 552, r: 3 },
  { x: 800, y: 610, r: 5 },
  { x: 900, y: 704, r: 3 },
  { x: 956, y: 744, r: 4 },
  { x: 860, y: 574, r: 2.5 },
  { x: 978, y: 612, r: 3 },
];

export type LapisKamarProps = {
  /** Geseran latar dalam piksel dunia; tiap lapis bergerak sesuai kecepatannya. */
  geser?: number;
  /**
   * 0..1 = seberapa gelap kamar (opsional, default 0 = tampilan ep01).
   * Saat > 0, lapisan diredupkan dan diberi garis tepi cyan agar tetap terbaca
   * di adegan gelap; tidak mengubah tampilan bawaan ep01.
   */
  gelap?: number;
};

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

/** Geseran kamera untuk satu lapis, dihitung dari frame saat ini. */
const useGeserLapis = (kecepatan: number, geser: number) => {
  const frame = useCurrentFrame();

  // Kamera bergerak pelan ke kiri-kanan dan sedikit naik-turun.
  const kameraX = Math.sin(frame / 75) * 46 + Math.sin(frame / 170) * 18;
  const kameraY = Math.cos(frame / 110) * 14;

  return {
    x: -kameraX * kecepatan - geser * kecepatan,
    y: -kameraY * kecepatan,
  };
};

/**
 * Lapis belakang: dinding, jendela malam, lantai, dan karpet.
 * Berupa grup SVG agar bisa digabung dengan tokoh dalam satu SVG dunia.
 */
export const LapisanBelakang: React.FC<LapisKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_LAPIS.belakang, geser);
  const redup = jepit(gelap);

  return (
    <>
        <defs>
          <linearGradient id="kamar-dinding" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C2144" />
            <stop offset="100%" stopColor="#193F72" />
          </linearGradient>
          <linearGradient id="kamar-lantai" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#183963" />
            <stop offset="100%" stopColor="#081930" />
          </linearGradient>
          <linearGradient id="kamar-kaca" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#05132B" />
            <stop offset="100%" stopColor="#123566" />
          </linearGradient>
        </defs>

        <g transform={`translate(${gerak.x}, ${gerak.y})`}>
          {/* Dinding */}
          <rect
            x={-200}
            y={-200}
            width={1480}
            height={1462}
            fill="url(#kamar-dinding)"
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

          {/* Jendela malam */}
          <g>
            <rect
              x={722}
              y={420}
              width={320}
              height={440}
              rx={28}
              fill="#D7E6FF"
            />
            <rect
              x={748}
              y={446}
              width={268}
              height={388}
              rx={14}
              fill="url(#kamar-kaca)"
            />
            {BINTANG_JENDELA.map((bintang, i) => (
              <circle
                key={i}
                cx={bintang.x}
                cy={bintang.y}
                r={bintang.r}
                fill="#FFFFFF"
                opacity={0.85}
              />
            ))}
            <circle cx={960} cy={536} r={34} fill="#FFE08A" />
            <circle cx={972} cy={526} r={7} fill="#E9C76A" opacity={0.55} />
            <circle cx={950} cy={550} r={5} fill="#E9C76A" opacity={0.55} />
            {/* Palang jendela */}
            <line
              x1={884}
              y1={446}
              x2={884}
              y2={834}
              stroke="#D7E6FF"
              strokeWidth={12}
            />
            <line
              x1={748}
              y1={636}
              x2={1016}
              y2={636}
              stroke="#D7E6FF"
              strokeWidth={12}
            />
            {/* Ambang jendela */}
            <rect
              x={702}
              y={858}
              width={360}
              height={22}
              rx={11}
              fill="#9FB9E0"
            />
            {/* Tirai dan batang gorden */}
            <rect
              x={680}
              y={392}
              width={404}
              height={18}
              rx={9}
              fill="#1E447C"
            />
            <circle cx={680} cy={401} r={14} fill="#FACC15" />
            <circle cx={1084} cy={401} r={14} fill="#FACC15" />
            <path
              d="M 692 410 H 752 V 836 Q 724 852 692 836 Z"
              fill="#2B5FA3"
            />
            <path
              d="M 1012 410 H 1072 V 836 Q 1046 852 1012 836 Z"
              fill="#2B5FA3"
            />
            <path
              d="M 712 420 V 830 M 732 420 V 834 M 1032 420 V 834 M 1052 420 V 830"
              stroke="#1E447C"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.55}
            />
          </g>

          {/* Hiasan dinding: bingkai petir */}
          <g>
            <rect
              x={128}
              y={512}
              width={196}
              height={176}
              rx={16}
              fill="#12315C"
              stroke="#2B5FA3"
              strokeWidth={9}
            />
            <path
              d="M 242 540 L 188 626 L 226 626 L 206 684 L 266 592 L 228 592 Z"
              fill="#FACC15"
            />
          </g>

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
            fill="url(#kamar-lantai)"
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

          {/* Karpet */}
          <ellipse cx={540} cy={1370} rx={330} ry={92} fill="#173F76" />
          <ellipse
            cx={540}
            cy={1370}
            rx={330}
            ry={92}
            fill="none"
            stroke="#2E62A8"
            strokeWidth={10}
          />
          <ellipse
            cx={540}
            cy={1370}
            rx={235}
            ry={58}
            fill="none"
            stroke="#2E62A8"
            strokeWidth={6}
            opacity={0.55}
          />

          {/* Mode gelap ep02: redupkan latar + garis tepi cyan agar terbaca */}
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
                <rect x={722} y={420} width={320} height={440} rx={28} />
                <path d="M 692 410 V 836 M 1072 410 V 836" opacity={0.75} />
                <rect x={128} y={512} width={196} height={176} rx={16} />
                <path d="M 242 540 L 188 626 L 226 626 L 206 684 L 266 592 L 228 592 Z" />
                <ellipse cx={540} cy={1370} rx={330} ry={92} opacity={0.7} />
              </g>
            </g>
          ) : null}
        </g>

    </>
  );
};

/** Lapis tengah: kasur, meja dengan lampu, dan pintu. */
export const LapisanTengah: React.FC<LapisKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_LAPIS.tengah, geser);
  const redup = jepit(gelap);

  return (
        <g transform={`translate(${gerak.x}, ${gerak.y})`}>
          {/* Pintu di tengah belakang */}
          <g>
            <rect
              x={356}
              y={448}
              width={368}
              height={816}
              rx={20}
              fill="#2B5FA3"
            />
            <rect
              x={378}
              y={470}
              width={324}
              height={794}
              rx={10}
              fill="#12315C"
            />
            <rect
              x={414}
              y={520}
              width={252}
              height={290}
              rx={12}
              fill="none"
              stroke="#1F4A85"
              strokeWidth={9}
            />
            <rect
              x={414}
              y={854}
              width={252}
              height={326}
              rx={12}
              fill="none"
              stroke="#1F4A85"
              strokeWidth={9}
            />
            <circle cx={648} cy={888} r={17} fill="#FACC15" />
            <circle cx={648} cy={888} r={7} fill="#B45309" opacity={0.6} />
          </g>

          {/* Kasur di kiri */}
          <g>
            <rect
              x={28}
              y={930}
              width={52}
              height={340}
              rx={22}
              fill="#1E447C"
            />
            <rect
              x={40}
              y={948}
              width={28}
              height={296}
              rx={14}
              fill="#2B5FA3"
              opacity={0.6}
            />
            <rect x={62} y={1250} width={24} height={28} rx={6} fill="#153562" />
            <rect x={340} y={1250} width={24} height={28} rx={6} fill="#153562" />
            <rect
              x={58}
              y={1172}
              width={312}
              height={88}
              rx={20}
              fill="#1A3F76"
            />
            <rect
              x={56}
              y={1066}
              width={312}
              height={124}
              rx={38}
              fill="#EAF2FF"
            />
            <ellipse
              cx={126}
              cy={1084}
              rx={62}
              ry={34}
              fill="#FFFFFF"
              stroke="#C9DCF7"
              strokeWidth={6}
            />
            <path
              d="M 186 1068 H 330 Q 368 1068 368 1108 V 1156 Q 368 1190 330 1190 H 186 Q 170 1190 170 1170 V 1088 Q 170 1068 186 1068 Z"
              fill="#3B82F6"
            />
            <path
              d="M 188 1102 H 348 M 188 1132 H 330"
              stroke="#7FB2FF"
              strokeWidth={8}
              strokeLinecap="round"
              opacity={0.85}
            />
          </g>

          {/* Meja dan lampu di kanan */}
          <g>
            {/* Cahaya lampu */}
            <circle cx={958} cy={1030} r={118} fill="#FACC15" opacity={0.1} />
            {/* Kaki meja */}
            <rect
              x={770}
              y={1120}
              width={24}
              height={140}
              rx={8}
              fill="#173A6C"
            />
            <rect
              x={996}
              y={1120}
              width={24}
              height={140}
              rx={8}
              fill="#173A6C"
            />
            {/* Buku bertumpuk */}
            <rect
              x={790}
              y={1070}
              width={86}
              height={18}
              rx={5}
              fill="#EF4444"
            />
            <rect
              x={798}
              y={1054}
              width={70}
              height={16}
              rx={5}
              fill="#22C55E"
            />
            <rect
              x={806}
              y={1040}
              width={56}
              height={14}
              rx={5}
              fill="#F59E0B"
            />
            {/* Lampu meja */}
            <ellipse cx={958} cy={1086} rx={38} ry={10} fill="#EAF2FF" />
            <line
              x1={958}
              y1={1084}
              x2={958}
              y2={1016}
              stroke="#EAF2FF"
              strokeWidth={8}
              strokeLinecap="round"
            />
            <path
              d="M 922 1000 L 994 1000 L 976 944 L 940 944 Z"
              fill="#FACC15"
              stroke="#FFE08A"
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* Daun meja */}
            <rect
              x={744}
              y={1086}
              width={298}
              height={38}
              rx={12}
              fill="#2C5C9C"
            />
            <rect
              x={754}
              y={1088}
              width={278}
              height={11}
              rx={5.5}
              fill="#4B7EC4"
            />
            <rect
              x={772}
              y={1124}
              width={240}
              height={34}
              rx={6}
              fill="#1F4782"
            />
            <circle cx={892} cy={1141} r={6} fill="#FACC15" />
          </g>

          {/* Mode gelap ep02: redupkan lapis tengah + garis tepi cyan */}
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
                <rect x={356} y={448} width={368} height={816} rx={20} />
                <rect x={378} y={470} width={324} height={794} rx={10} opacity={0.65} />
                <path d="M 58 1172 H 370 V 1258 Q 370 1260 368 1260 H 60 Q 58 1260 58 1258 Z" />
                <rect x={744} y={1086} width={298} height={38} rx={12} />
                <path d="M 922 1000 L 994 1000 L 976 944 L 940 944 Z" />
              </g>
            </g>
          ) : null}
        </g>

  );
};

/** Lapis depan: keranjang cucian dan sepasang sandal. */
export const LapisanDepan: React.FC<LapisKamarProps> = ({
  geser = 0,
  gelap = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_LAPIS.depan, geser);
  const redup = jepit(gelap);

  return (
        <g transform={`translate(${gerak.x}, ${gerak.y})`}>
          <g opacity={1 - 0.5 * redup}>
          {/* Keranjang cucian di kiri */}
          <g>
            <ellipse cx={252} cy={1674} rx={150} ry={26} fill="#000000" opacity={0.22} />
            <path
              d="M 136 1512 L 380 1512 L 354 1672 Q 352 1688 334 1688 L 182 1688 Q 164 1688 162 1672 Z"
              fill="#B45309"
            />
            <path
              d="M 148 1540 H 368 M 154 1576 H 362 M 160 1612 H 356 M 166 1648 H 350"
              stroke="#7C3A0A"
              strokeWidth={8}
              opacity={0.55}
            />
            <path
              d="M 176 1520 L 206 1668 M 220 1520 L 244 1668 M 300 1520 L 280 1668 M 342 1520 L 316 1668"
              stroke="#D97706"
              strokeWidth={6}
              opacity={0.4}
            />
            {/* Tumpukan pakaian */}
            <ellipse cx={196} cy={1488} rx={64} ry={32} fill="#60A5FA" />
            <ellipse cx={278} cy={1482} rx={56} ry={32} fill="#F87171" />
            <ellipse cx={236} cy={1468} rx={40} ry={22} fill="#A78BFA" />
            <path
              d="M 304 1460 Q 340 1444 360 1470 Q 368 1492 338 1504 Z"
              fill="#FDE68A"
            />
            <path
              d="M 154 1486 Q 176 1504 204 1500"
              stroke="#3B82F6"
              strokeWidth={6}
              strokeLinecap="round"
              fill="none"
              opacity={0.65}
            />
            {/* Bibir keranjang */}
            <rect
              x={122}
              y={1496}
              width={272}
              height={32}
              rx={16}
              fill="#D97706"
            />
            <path
              d="M 134 1504 H 382"
              stroke="#F59E0B"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.65}
            />
          </g>

          {/* Sepasang sandal di kanan */}
          <g>
            <ellipse cx={842} cy={1640} rx={128} ry={26} fill="#000000" opacity={0.2} />
            <g transform="translate(786 1592) rotate(-14)">
              <ellipse cx={0} cy={0} rx={60} ry={23} fill="#111827" />
              <ellipse cx={0} cy={-5} rx={54} ry={18} fill="#22D3EE" />
              <path
                d="M -32 -8 Q 0 -44 32 -8"
                fill="none"
                stroke="#0E7490"
                strokeWidth={11}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={-38}
                x2={0}
                y2={-10}
                stroke="#0E7490"
                strokeWidth={10}
                strokeLinecap="round"
              />
            </g>
            <g transform="translate(896 1622) rotate(10)">
              <ellipse cx={0} cy={0} rx={60} ry={23} fill="#111827" />
              <ellipse cx={0} cy={-5} rx={54} ry={18} fill="#38BDF8" />
              <path
                d="M -32 -8 Q 0 -44 32 -8"
                fill="none"
                stroke="#0284C7"
                strokeWidth={11}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={-38}
                x2={0}
                y2={-10}
                stroke="#0284C7"
                strokeWidth={10}
                strokeLinecap="round"
              />
            </g>
          </g>
          </g>

          {/* Mode gelap ep02: garis tepi cyan pada properti depan */}
          {redup > 0.001 ? (
            <g
              fill="none"
              stroke="#22D3EE"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.5 * redup}
            >
              <path d="M 136 1512 L 380 1512 L 354 1672 Q 352 1688 334 1688 L 182 1688 Q 164 1688 162 1672 Z" />
              <ellipse cx={786} cy={1592} rx={60} ry={23} />
              <ellipse cx={896} cy={1622} rx={60} ry={23} />
            </g>
          ) : null}
        </g>
  );
};

/**
 * Versi lengkap kamar dalam satu SVG, untuk pemakaian berdiri sendiri.
 * Adegan bisa memakai ketiga lapisan di atas secara terpisah agar tokoh
 * berada di antara lapis tengah dan lapis depan.
 */
export const Kamar: React.FC = () => (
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
      <LapisanBelakang />
      <LapisanTengah />
      <LapisanDepan />
    </svg>
  </div>
);
