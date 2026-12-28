import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";

/** Kecepatan geser tiap lapis relatif terhadap gerak kamera. */
export const KECEPATAN_RUANG_TENGAH = {
  belakang: 0.3,
  tengah: 0.6,
  depan: 1,
} as const;

/** Titik-titik penting ruang tengah untuk menaruh tokoh dan properti. */
export const TITIK_RUANG_TENGAH = {
  mejaX: 720,
  mejaAtasY: 996,
  mejaKiri: 534,
  mejaKanan: 906,
  saklarX: 948,
  saklarY: 584,
  jendelaX: 490,
  jendelaY: 508,
  jemuranX: 269,
  jemuranY: 791,
  sofaX: 797,
  lantaiY: 1300,
} as const;

const BINTANG = [
  { x: 402, y: 392, r: 4 },
  { x: 452, y: 438, r: 3 },
  { x: 516, y: 388, r: 5 },
  { x: 562, y: 492, r: 3 },
  { x: 470, y: 570, r: 4 },
  { x: 594, y: 612, r: 3 },
  { x: 408, y: 610, r: 3.5 },
  { x: 550, y: 556, r: 2.5 },
];

const GARIS_LANTAI_X = [-260, 0, 260, 540, 820, 1080, 1340];
const GARIS_LANTAI_Y = [1332, 1420, 1545, 1715, 1940];
const GARIS_DINDING = Array.from({ length: 13 }, (_, i) => -200 + i * 120);

export type LapisRuangTengahProps = {
  /** Geseran latar dalam piksel dunia; tiap lapis bergerak sesuai kecepatannya. */
  geser?: number;
  /** 0 = suasana gelap (lampu mati), 1 = terang (lampu nyala). */
  nyala?: number;
  /** 0 = saklar mati, 1 = saklar nyala; default mengikuti `nyala`. */
  saklar?: number;
};

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

/** Warna yang menyambung halus antara palet gelap dan terang. */
const campur = (nyala: number, gelap: string, terang: string) =>
  interpolateColors(jepit(nyala), [0, 1], [gelap, terang]);

/** Warna garis tepi: cyan terang di suasana gelap, cokelat hangat saat terang. */
const garisTepi = (nyala: number) =>
  campur(nyala, "#38BDF8", "#6B4226");

const opasitasGaris = (nyala: number) => 0.62 + (0.3 - 0.62) * jepit(nyala);

/** Geseran kamera untuk satu lapis, dihitung dari frame saat ini. */
const useGeserLapis = (kecepatan: number, geser: number) => {
  const frame = useCurrentFrame();
  const kameraX = Math.sin(frame / 78) * 44 + Math.sin(frame / 175) * 16;
  const kameraY = Math.cos(frame / 115) * 13;

  return {
    x: -kameraX * kecepatan - geser * kecepatan,
    y: -kameraY * kecepatan,
  };
};

/**
 * Lapis belakang ruang tengah: dinding, jendela malam, jam, saklar lampu,
 * lantai, dan karpet. Dipakai untuk suasana gelap maupun terang.
 */
export const RuangTengahBelakang: React.FC<LapisRuangTengahProps> = ({
  geser = 0,
  nyala = 0,
  saklar,
}) => {
  const gerak = useGeserLapis(KECEPATAN_RUANG_TENGAH.belakang, geser);
  const n = jepit(nyala);
  const s = jepit(saklar ?? n);
  const garis = garisTepi(n);

  const warnaDindingAtas = campur(n, "#071730", "#F8E9D1");
  const warnaDindingBawah = campur(n, "#12305B", "#E8CBA0");
  const warnaLantaiAtas = campur(n, "#06142A", "#A97449");
  const warnaLantaiBawah = campur(n, "#030A18", "#7A4B2B");
  const warnaKusen = campur(n, "#15365F", "#FFF7E8");
  const warnaTirai = campur(n, "#1B4278", "#E9A178");
  const warnaTiraiGelap = campur(n, "#12315C", "#C97B55");
  const warnaJam = campur(n, "#0B1F3F", "#FFF9EE");
  const warnaPelat = campur(n, "#122B4F", "#FFF9EE");
  const warnaSlot = campur(n, "#081A33", "#E3C79E");
  const warnaGarisLantai = campur(n, "#4B7BBF", "#5A3418");
  const warnaKarpet = campur(n, "#0F2A4E", "#B9573D");
  const warnaKarpetDalam = campur(n, "#163A66", "#D9855F");

  return (
    <g>
      <defs>
        <linearGradient id="ruang-dinding" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={warnaDindingAtas} />
          <stop offset="100%" stopColor={warnaDindingBawah} />
        </linearGradient>
        <linearGradient id="ruang-lantai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={warnaLantaiAtas} />
          <stop offset="100%" stopColor={warnaLantaiBawah} />
        </linearGradient>
        <linearGradient id="ruang-kaca" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04122B" />
          <stop offset="100%" stopColor="#0F315F" />
        </linearGradient>
        <radialGradient id="ruang-cahaya" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE7A8" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#FFD98A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`translate(${gerak.x}, ${gerak.y})`}>
        {/* Dinding */}
        <rect
          x={-240}
          y={-240}
          width={1560}
          height={1500}
          fill="url(#ruang-dinding)"
        />
        {GARIS_DINDING.map((x, i) => (
          <line
            key={i}
            x1={x}
            y1={-100}
            x2={x}
            y2={1210}
            stroke={campur(n, "#8FD8FF", "#C9A677")}
            strokeWidth={3}
            opacity={0.05 + 0.04 * n}
          />
        ))}

        {/* Cahaya lampu hangat saat ruangan terang */}
        {n > 0.01 ? (
          <ellipse
            cx={600}
            cy={390}
            rx={640}
            ry={590}
            fill="url(#ruang-cahaya)"
            opacity={n}
          />
        ) : null}

        {/* Jendela malam */}
        <g>
          {/* Kusen dan kaca jendela */}
          <rect
            x={330}
            y={320}
            width={320}
            height={376}
            rx={24}
            fill={warnaKusen}
            stroke={garis}
            strokeWidth={6}
          />
          <rect
            x={352}
            y={342}
            width={276}
            height={332}
            rx={12}
            fill="url(#ruang-kaca)"
          />
          {BINTANG.map((b, i) => (
            <circle
              key={i}
              cx={b.x}
              cy={b.y}
              r={b.r}
              fill="#FFFFFF"
              opacity={0.86}
            />
          ))}
          <circle cx={580} cy={410} r={28} fill="#FFE08A" />
          <circle cx={570} cy={402} r={6} fill="#E9C76A" opacity={0.6} />
          <circle cx={590} cy={420} r={4.5} fill="#E9C76A" opacity={0.6} />
          <line
            x1={490}
            y1={342}
            x2={490}
            y2={674}
            stroke={warnaKusen}
            strokeWidth={12}
          />
          <line
            x1={352}
            y1={508}
            x2={628}
            y2={508}
            stroke={warnaKusen}
            strokeWidth={12}
          />

          {/* Batang dan tirai gorden di depan tepi kusen */}
          <rect
            x={282}
            y={286}
            width={416}
            height={14}
            rx={7}
            fill={campur(n, "#1E447C", "#A96B38")}
          />
          <circle
            cx={282}
            cy={293}
            r={14}
            fill={campur(n, "#FACC15", "#C98B2E")}
            stroke={garis}
            strokeWidth={4}
          />
          <circle
            cx={698}
            cy={293}
            r={14}
            fill={campur(n, "#FACC15", "#C98B2E")}
            stroke={garis}
            strokeWidth={4}
          />
          <path
            d="M 308 300 H 376 V 700 Q 371 722 342 720 Q 313 718 308 700 Z"
            fill={warnaTirai}
            stroke={garis}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path
            d="M 604 300 H 672 V 700 Q 667 718 638 720 Q 609 722 604 700 Z"
            fill={warnaTirai}
            stroke={garis}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path
            d="M 322 318 V 692 M 340 318 V 700 M 358 318 V 702 M 622 318 V 702 M 640 318 V 700 M 658 318 V 692"
            fill="none"
            stroke={warnaTiraiGelap}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.6}
          />
          <rect
            x={300}
            y={296}
            width={84}
            height={22}
            rx={8}
            fill={warnaTiraiGelap}
            opacity={0.55}
          />
          <rect
            x={596}
            y={296}
            width={84}
            height={22}
            rx={8}
            fill={warnaTiraiGelap}
            opacity={0.55}
          />

          {/* Ambang jendela */}
          <rect
            x={308}
            y={696}
            width={364}
            height={22}
            rx={11}
            fill={campur(n, "#1E447C", "#FFF1DC")}
            stroke={garis}
            strokeWidth={5}
          />
        </g>

        {/* Jam dinding */}
        <g>
          <circle cx={772} cy={440} r={52} fill="#000000" opacity={0.2} />
          <circle
            cx={772}
            cy={436}
            r={48}
            fill={campur(n, "#0F2748", "#C58A52")}
            stroke={garis}
            strokeWidth={5}
          />
          <circle cx={772} cy={436} r={38} fill={warnaJam} />
          <line
            x1={772}
            y1={436}
            x2={758}
            y2={420}
            stroke={campur(n, "#BAE6FD", "#4A2F1C")}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={772}
            y1={436}
            x2={800}
            y2={424}
            stroke={campur(n, "#BAE6FD", "#4A2F1C")}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle
            cx={772}
            cy={436}
            r={5}
            fill={campur(n, "#38BDF8", "#4A2F1C")}
          />
        </g>

        {/* Saklar lampu di dinding (digeser ke kanan agar tidak tertutup ikon SABAR) */}
        <g transform="translate(62, 0)">
          {s > 0.02 ? (
            <rect
              x={834}
              y={512}
              width={104}
              height={140}
              rx={28}
              fill="#FACC15"
              opacity={0.26 * s}
            />
          ) : null}
          <rect
            x={848}
            y={528}
            width={76}
            height={112}
            rx={16}
            fill={warnaPelat}
            stroke={garis}
            strokeWidth={5}
          />
          <rect
            x={866}
            y={550}
            width={40}
            height={68}
            rx={12}
            fill={warnaSlot}
          />
          <rect
            x={866}
            y={554 + 32 * (1 - s)}
            width={40}
            height={28}
            rx={9}
            fill={s > 0.5 ? "#FACC15" : campur(n, "#38557D", "#F1E2C9")}
            stroke={s > 0.5 ? "#B45309" : garis}
            strokeWidth={4}
          />
          <text
            x={886}
            y={676}
            textAnchor="middle"
            fill={campur(n, "#7DD3FC", "#6B4226")}
            fontSize={19}
            fontWeight={900}
            letterSpacing={2}
            fontFamily="'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif"
          >
            LAMPU
          </text>
        </g>

        {/* Lis dinding dan lantai */}
        <rect
          x={-240}
          y={1206}
          width={1560}
          height={54}
          fill={campur(n, "#06152C", "#F1DFC2")}
        />
        <rect
          x={-240}
          y={1206}
          width={1560}
          height={8}
          fill={garis}
          opacity={0.35}
        />
        <rect
          x={-240}
          y={1260}
          width={1560}
          height={740}
          fill="url(#ruang-lantai)"
        />
        {GARIS_LANTAI_X.map((x, i) => (
          <line
            key={i}
            x1={540}
            y1={1260}
            x2={x}
            y2={2060}
            stroke={warnaGarisLantai}
            strokeWidth={4}
            opacity={0.15}
          />
        ))}
        {GARIS_LANTAI_Y.map((y, i) => (
          <line
            key={i}
            x1={-240}
            y1={y}
            x2={1320}
            y2={y}
            stroke={warnaGarisLantai}
            strokeWidth={4}
            opacity={0.14}
          />
        ))}

        {/* Karpet ruang tengah */}
        <ellipse cx={540} cy={1334} rx={430} ry={92} fill={warnaKarpet} />
        <ellipse
          cx={540}
          cy={1334}
          rx={430}
          ry={92}
          fill="none"
          stroke={campur(n, "#38BDF8", "#F4D8B0")}
          strokeWidth={8}
          opacity={0.55}
        />
        <ellipse cx={540} cy={1334} rx={318} ry={58} fill={warnaKarpetDalam} />
        <ellipse
          cx={540}
          cy={1334}
          rx={318}
          ry={58}
          fill="none"
          stroke={campur(n, "#38BDF8", "#F4D8B0")}
          strokeWidth={5}
          opacity={0.38}
        />

        {/* Kilau cyan garis tepi ruangan saat gelap */}
        {n < 0.99 ? (
          <g
            fill="none"
            stroke="#22D3EE"
            strokeLinecap="round"
            opacity={0.45 * (1 - n)}
          >
            <path d="M 308 300 V 700 M 672 300 V 700 M 376 300 V 700 M 604 300 V 700" />
            <path d="M 84 1334 H 996" opacity={0.35} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/**
 * Lapis tengah ruang tengah: jemuran, sofa, dan meja. Meja berada paling depan
 * di antara ketiganya sehingga properti di atas meja tampil di atas permukaan.
 */
export const RuangTengahTengah: React.FC<LapisRuangTengahProps> = ({
  geser = 0,
  nyala = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_RUANG_TENGAH.tengah, geser);
  const n = jepit(nyala);
  const garis = garisTepi(n);
  const opGaris = opasitasGaris(n);

  const warnaPole = campur(n, "#2A5588", "#8E5B33");
  const warnaPoleMuda = campur(n, "#4C82BC", "#C98C52");
  const warnaKainKiri = campur(n, "#1C5D8A", "#6FC2DC");
  const warnaKainKanan = campur(n, "#4C3A77", "#F2A07E");
  const warnaSofaBelakang = campur(n, "#123C60", "#2B7C86");
  const warnaSofaDuduk = campur(n, "#1B5275", "#3B9AA0");
  const warnaSofaLengan = campur(n, "#0E3354", "#236A74");
  const warnaSofaBawah = campur(n, "#0B2946", "#1C5660");
  const warnaBantalKiri = campur(n, "#1C4A73", "#F4D7A4");
  const warnaBantalKanan = campur(n, "#4A2B60", "#E78968");
  const warnaMejaAtas = campur(n, "#223A60", "#A96B38");
  const warnaMejaKaki = campur(n, "#142743", "#6F4526");
  const warnaMejaHighlight = campur(n, "#3B6A9E", "#D59A5E");

  return (
    <g transform={`translate(${gerak.x}, ${gerak.y})`}>
      {/* ===== Jemuran di kiri ===== */}
      <g>
        <ellipse cx={269} cy={1294} rx={232} ry={24} fill="#000000" opacity={0.24} />

        {/* Kaki penopang jemuran (model A) */}
        {[
          { x1: 48, y1: 1294, x2: 86, y2: 780 },
          { x1: 124, y1: 1294, x2: 86, y2: 780 },
          { x1: 414, y1: 1294, x2: 452, y2: 780 },
          { x1: 490, y1: 1294, x2: 452, y2: 780 },
        ].map((k, i) => (
          <g key={i}>
            <line
              x1={k.x1}
              y1={k.y1}
              x2={k.x2}
              y2={k.y2}
              stroke={garis}
              strokeWidth={24}
              strokeLinecap="round"
              opacity={opGaris}
            />
            <line
              x1={k.x1}
              y1={k.y1}
              x2={k.x2}
              y2={k.y2}
              stroke={warnaPole}
              strokeWidth={14}
              strokeLinecap="round"
            />
            <line
              x1={k.x1}
              y1={k.y1}
              x2={k.x2}
              y2={k.y2}
              stroke={warnaPoleMuda}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.55}
            />
            <rect
              x={k.x1 - 16}
              y={1284}
              width={32}
              height={18}
              rx={8}
              fill={warnaPole}
              stroke={garis}
              strokeWidth={4}
              opacity={0.95}
            />
          </g>
        ))}

        {/* Palang jemuran melengkung */}
        <path
          d="M 68 778 Q 269 806 470 778"
          fill="none"
          stroke={garis}
          strokeWidth={25}
          strokeLinecap="round"
          opacity={opGaris}
        />
        <path
          d="M 68 778 Q 269 806 470 778"
          fill="none"
          stroke={warnaPole}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <path
          d="M 74 772 Q 269 800 464 772"
          fill="none"
          stroke={warnaPoleMuda}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.55}
        />

        {/* Handuk biru di sisi kiri palang */}
        <g>
          <path
            d="M 114 790 Q 152 808 190 790 L 198 944 Q 152 964 106 944 Z"
            fill={warnaKainKiri}
            stroke={garis}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path
            d="M 112 918 Q 152 938 192 918"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={9}
            strokeLinecap="round"
            opacity={0.65}
          />
          <path
            d="M 146 804 L 140 936"
            fill="none"
            stroke={campur(n, "#38BDF8", "#4B8CA6")}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.5}
          />
          <rect
            x={124}
            y={776}
            width={16}
            height={38}
            rx={6}
            fill={campur(n, "#3B6A9E", "#E9D7B8")}
            stroke={garis}
            strokeWidth={4}
          />
          <rect
            x={166}
            y={776}
            width={16}
            height={38}
            rx={6}
            fill={campur(n, "#3B6A9E", "#E9D7B8")}
            stroke={garis}
            strokeWidth={4}
          />
        </g>

        {/* Kain jemur oranye di sisi kanan palang */}
        <g>
          <path
            d="M 404 792 Q 438 810 472 792 L 466 892 Q 438 910 410 892 Z"
            fill={warnaKainKanan}
            stroke={garis}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path
            d="M 410 870 Q 438 886 466 870"
            fill="none"
            stroke="#FFF3DF"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.6}
          />
          <rect
            x={416}
            y={778}
            width={16}
            height={38}
            rx={6}
            fill={campur(n, "#3B6A9E", "#E9D7B8")}
            stroke={garis}
            strokeWidth={4}
          />
          <rect
            x={450}
            y={778}
            width={16}
            height={38}
            rx={6}
            fill={campur(n, "#3B6A9E", "#E9D7B8")}
            stroke={garis}
            strokeWidth={4}
          />
        </g>
      </g>

      {/* ===== Sofa di kanan ===== */}
      <g>
        <ellipse cx={797} cy={1288} rx={256} ry={26} fill="#000000" opacity={0.26} />

        {/* Kaki sofa */}
        <rect
          x={596}
          y={1238}
          width={38}
          height={54}
          rx={9}
          fill={warnaSofaBawah}
          stroke={garis}
          strokeWidth={5}
        />
        <rect
          x={960}
          y={1238}
          width={38}
          height={54}
          rx={9}
          fill={warnaSofaBawah}
          stroke={garis}
          strokeWidth={5}
        />

        {/* Sandaran sofa */}
        <rect
          x={592}
          y={748}
          width={410}
          height={340}
          rx={58}
          fill={warnaSofaBelakang}
          stroke={garis}
          strokeWidth={7}
        />
        <rect
          x={612}
          y={768}
          width={370}
          height={288}
          rx={42}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={5}
          opacity={0.12}
        />
        <path
          d="M 731 790 V 1036 M 863 790 V 1036"
          fill="none"
          stroke="#000000"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.18}
        />

        {/* Sandaran lengan kiri & kanan */}
        <rect
          x={548}
          y={896}
          width={92}
          height={346}
          rx={42}
          fill={warnaSofaLengan}
          stroke={garis}
          strokeWidth={7}
        />
        <rect
          x={954}
          y={896}
          width={92}
          height={346}
          rx={42}
          fill={warnaSofaLengan}
          stroke={garis}
          strokeWidth={7}
        />
        <rect
          x={564}
          y={920}
          width={22}
          height={278}
          rx={11}
          fill={campur(n, "#3A6C9C", "#5AB5B8")}
          opacity={0.45}
        />
        <rect
          x={970}
          y={920}
          width={22}
          height={278}
          rx={11}
          fill={campur(n, "#3A6C9C", "#5AB5B8")}
          opacity={0.45}
        />

        {/* Bantalan duduk */}
        <rect
          x={632}
          y={1004}
          width={160}
          height={116}
          rx={26}
          fill={warnaSofaDuduk}
          stroke={garis}
          strokeWidth={6}
        />
        <rect
          x={800}
          y={1004}
          width={154}
          height={116}
          rx={26}
          fill={warnaSofaDuduk}
          stroke={garis}
          strokeWidth={6}
        />

        {/* Badan bawah sofa */}
        <rect
          x={574}
          y={1110}
          width={446}
          height={136}
          rx={28}
          fill={warnaSofaBawah}
          stroke={garis}
          strokeWidth={7}
        />
        <path
          d="M 610 1178 H 984"
          fill="none"
          stroke={campur(n, "#3A6C9C", "#3F8F96")}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.5}
        />

        {/* Bantal hias di atas sofa */}
        <g transform="translate(702 962) rotate(-9)">
          <rect
            x={-62}
            y={-48}
            width={124}
            height={96}
            rx={22}
            fill={warnaBantalKiri}
            stroke={garis}
            strokeWidth={6}
          />
          <path
            d="M -32 0 L 0 -26 L 32 0 L 0 26 Z"
            fill="none"
            stroke={campur(n, "#7DD3FC", "#C17A45")}
            strokeWidth={6}
            strokeLinejoin="round"
            opacity={0.65}
          />
        </g>
        <g transform="translate(908 968) rotate(11)">
          <rect
            x={-54}
            y={-46}
            width={108}
            height={92}
            rx={22}
            fill={warnaBantalKanan}
            stroke={garis}
            strokeWidth={6}
          />
          <path
            d="M -30 -22 V 22 M 0 -28 V 28 M 30 -22 V 22"
            fill="none"
            stroke="#FFF3DF"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.5}
          />
        </g>
      </g>

      {/* ===== Meja di depan sofa ===== */}
      <g>
        <ellipse cx={720} cy={1290} rx={204} ry={22} fill="#000000" opacity={0.28} />

        {/* Kaki dan sekat meja */}
        <rect
          x={862}
          y={1034}
          width={30}
          height={254}
          rx={8}
          fill={warnaMejaKaki}
          stroke={garis}
          strokeWidth={6}
        />
        <rect
          x={562}
          y={1034}
          width={30}
          height={254}
          rx={8}
          fill={warnaMejaKaki}
          stroke={garis}
          strokeWidth={6}
        />
        <rect
          x={690}
          y={1194}
          width={68}
          height={22}
          rx={8}
          fill={warnaMejaKaki}
          stroke={garis}
          strokeWidth={7}
        />
        <rect
          x={552}
          y={1028}
          width={352}
          height={32}
          rx={8}
          fill={warnaMejaKaki}
          stroke={garis}
          strokeWidth={5}
        />

        {/* Daun meja */}
        <rect
          x={534}
          y={994}
          width={372}
          height={42}
          rx={15}
          fill={warnaMejaAtas}
          stroke={garis}
          strokeWidth={7}
        />
        <rect
          x={552}
          y={1000}
          width={336}
          height={10}
          rx={5}
          fill={warnaMejaHighlight}
          opacity={0.62}
        />
        <path
          d="M 574 1020 H 854 M 610 1028 H 822"
          fill="none"
          stroke={campur(n, "#0A1B33", "#7A4B28")}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.35}
        />
      </g>

      {/* Kilau cyan tipis di garis depan furnitur saat gelap */}
      {n < 0.99 ? (
        <g
          fill="none"
          stroke="#22D3EE"
          strokeLinecap="round"
          opacity={0.35 * (1 - n)}
        >
          <path d="M 552 994 H 888" />
          <path d="M 614 904 H 640 M 966 904 H 992" />
          <path d="M 68 778 Q 269 806 470 778" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Lapis depan ruang tengah: pot tanaman dan keranjang cucian di tepi bawah
 * layar. Sengaja berada di bawah area subtitle agar tidak mengganggu teks.
 */
export const RuangTengahDepan: React.FC<LapisRuangTengahProps> = ({
  geser = 0,
  nyala = 0,
}) => {
  const gerak = useGeserLapis(KECEPATAN_RUANG_TENGAH.depan, geser);
  const n = jepit(nyala);
  const garis = garisTepi(n);
  const opGaris = opasitasGaris(n);
  const warnaPot = campur(n, "#3B2C58", "#C46C48");
  const warnaPotRim = campur(n, "#4A3A6C", "#D9855F");
  const warnaDaun = campur(n, "#155E5E", "#2F9B6B");
  const warnaDaunMuda = campur(n, "#2C7C74", "#57B88B");
  const warnaKeranjang = campur(n, "#3E2C5A", "#C97B52");
  const warnaKeranjangRim = campur(n, "#513D73", "#DE9466");

  return (
    <g transform={`translate(${gerak.x}, ${gerak.y})`}>
      {/* Pot tanaman di kiri bawah */}
      <g>
        <ellipse cx={140} cy={1770} rx={96} ry={20} fill="#000000" opacity={0.25} />
        <line
          x1={140}
          y1={1566}
          x2={140}
          y2={1614}
          stroke={garis}
          strokeWidth={16}
          strokeLinecap="round"
          opacity={opGaris}
        />
        <line
          x1={140}
          y1={1566}
          x2={140}
          y2={1614}
          stroke={warnaDaun}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <g>
          <ellipse
            cx={108}
            cy={1588}
            rx={38}
            ry={18}
            transform="rotate(-28 108 1588)"
            fill={warnaDaun}
            stroke={garis}
            strokeWidth={5}
          />
          <ellipse
            cx={174}
            cy={1592}
            rx={40}
            ry={18}
            transform="rotate(26 174 1592)"
            fill={warnaDaunMuda}
            stroke={garis}
            strokeWidth={5}
          />
          <ellipse
            cx={142}
            cy={1566}
            rx={25}
            ry={30}
            fill={warnaDaunMuda}
            stroke={garis}
            strokeWidth={5}
          />
          <path
            d="M 92 1580 L 122 1594 M 190 1582 L 160 1596 M 142 1544 V 1576"
            fill="none"
            stroke={campur(n, "#7DD3FC", "#B8E6C8")}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
        <path
          d="M 84 1630 H 196 L 178 1768 Q 176 1782 160 1782 H 120 Q 104 1782 102 1768 Z"
          fill={warnaPot}
          stroke={garis}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <rect
          x={74}
          y={1612}
          width={132}
          height={32}
          rx={12}
          fill={warnaPotRim}
          stroke={garis}
          strokeWidth={6}
        />
        <path
          d="M 108 1648 L 114 1758 M 140 1648 V 1762 M 172 1648 L 166 1758"
          fill="none"
          stroke={campur(n, "#7DD3FC", "#E9A178")}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.45}
        />
      </g>

      {/* Keranjang kecil di kanan bawah */}
      <g>
        <ellipse cx={924} cy={1732} rx={90} ry={18} fill="#000000" opacity={0.22} />
        <ellipse cx={906} cy={1648} rx={50} ry={22} fill={campur(n, "#1D4E78", "#6EC1DD")} />
        <ellipse cx={950} cy={1652} rx={44} ry={20} fill={campur(n, "#4C3A77", "#F2A07E")} />
        <ellipse cx={926} cy={1632} rx={30} ry={16} fill={campur(n, "#25608E", "#9AD7EA")} />
        <path
          d="M 852 1668 H 1000 L 982 1736 Q 980 1746 966 1746 H 886 Q 872 1746 870 1736 Z"
          fill={warnaKeranjang}
          stroke={garis}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path
          d="M 866 1694 H 988 M 874 1718 H 980 M 890 1668 L 898 1742 M 930 1668 V 1744 M 966 1668 L 956 1742"
          fill="none"
          stroke={campur(n, "#7DD3FC", "#8A4C2C")}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.4}
        />
        <rect
          x={842}
          y={1654}
          width={168}
          height={26}
          rx={11}
          fill={warnaKeranjangRim}
          stroke={garis}
          strokeWidth={6}
        />
      </g>
    </g>
  );
};

/**
 * Versi lengkap ruang tengah dalam satu SVG untuk pemakaian berdiri sendiri
 * (mis. uji visual). Adegan memakai ketiga lapisan secara terpisah.
 */
export const RuangTengah: React.FC<{ nyala?: number }> = ({ nyala = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      backgroundColor: "#041022",
    }}
  >
    <svg
      viewBox="0 0 1080 1920"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block" }}
    >
      <RuangTengahBelakang nyala={nyala} />
      <RuangTengahTengah nyala={nyala} />
      <RuangTengahDepan nyala={nyala} />
    </svg>
  </div>
);
