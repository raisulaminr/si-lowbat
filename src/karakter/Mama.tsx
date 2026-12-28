import React from "react";
import { interpolateColors } from "remotion";
import type { ArahHadap } from "../Tokoh";
import type { Pose } from "../pose";

const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

const PUTIH = "#FFFFFF";
const HIJAB = "#F9A8D4";
const HIJAB_GELAP = "#EC7DBB";
const HIJAB_MUDA = "#FBCFE8";
const DASTER = "#8B5CF6";
const DASTER_GELAP = "#7C3AED";
const DASTER_MUDA = "#C4B5FD";
const KULIT = "#F7D3B2";
const MATA = "#3B0764";
const MULUT = "#4C1D95";
const DARK = "#0B1020";

/** Ketebalan garis sama dengan Icul (badan 16, kepala/hijab 14, daster 12). */
export const MAMA_GARIS = 16;
const GARIS_KEPALA = 14;
const GARIS_DASTER = 12;
const GARIS_SANDAL = 8;

/** Titik referensi komponen adalah tengah sol; tinggi badan ±522 unit (±0,85 Icul). */
export const MAMA_TINGGI = 522;
export const MAMA_LANTAI_Y = 1300;

const PINGGUL_Y = -210;
const PINGGUL_X = 26;
const PAHA = 96;
const BETIS = 94;
const BAHU_X = 56;
const BAHU_Y = -342;
const LENGAN_ATAS = 70;
const LENGAN_BAWAH = 68;
const KEPALA_Y = -438;

const jepit = (nilai: number, min: number, maks: number) =>
  Math.min(maks, Math.max(min, nilai));

export type EkspresiMama = "diam" | "bingung" | "membaca" | "marah";

/** Pose khas Mama (8 sudut sendi standar `Pose`). */
export const POSE_MAMA = {
  diam: {
    bahuKiri: 14,
    sikuKiri: -8,
    bahuKanan: -14,
    sikuKanan: 8,
    pinggulKiri: 0,
    lututKiri: 0,
    pinggulKanan: 0,
    lututKanan: 0,
  },
  bingung: {
    bahuKiri: 24,
    sikuKiri: -34,
    bahuKanan: -26,
    sikuKanan: 42,
    pinggulKiri: 0,
    lututKiri: 0,
    pinggulKanan: 0,
    lututKanan: 0,
  },
  baca: {
    // Tangan kiri di pinggang, tangan kanan mengulurkan HP menjauh dari wajah.
    bahuKiri: 42,
    sikuKiri: -102,
    bahuKanan: -112,
    sikuKanan: -10,
    pinggulKiri: 0,
    lututKiri: 0,
    pinggulKanan: 0,
    lututKanan: 0,
  },
  marah: {
    bahuKiri: 58,
    sikuKiri: -102,
    bahuKanan: -58,
    sikuKanan: 102,
    pinggulKiri: 4,
    lututKiri: -2,
    pinggulKanan: -4,
    lututKanan: 2,
  },
  jalan1: {
    bahuKiri: 26,
    sikuKiri: -10,
    bahuKanan: -38,
    sikuKanan: 22,
    pinggulKiri: 16,
    lututKiri: -10,
    pinggulKanan: -14,
    lututKanan: 8,
  },
  jalan2: {
    bahuKiri: 38,
    sikuKiri: -22,
    bahuKanan: -26,
    sikuKanan: 10,
    pinggulKiri: -14,
    lututKiri: 8,
    pinggulKanan: 16,
    lututKanan: -10,
  },
} satisfies Record<string, Pose>;

export type MamaProps = {
  /** Posisi tengah sol di koordinat dunia; default (540, LANTAI_Y). */
  x?: number;
  /** Posisi vertikal sol (biasanya LANTAI_Y = 1300). */
  y?: number;
  skala?: number;
  pose?: Pose;
  putar?: number;
  hadap?: ArahHadap;
  gepeng?: number;
  /** Geser seluruh badan ke atas (mis. saat melompat/mengangkat). */
  naik?: number;
  ekspresi?: EkspresiMama;
  /** 0..1 bukaan mulut; saat marah minimal terbuka lebar. */
  mulut?: number;
  /** Kemiringan kepala derajat; default otomatis -8 untuk ekspresi bingung. */
  miring?: number;
  /** Frame relatif adegan untuk gerak kecil (tanda tanya, urat marah). */
  t?: number;
  /** 0..1 kilau/pantulan cahaya di lensa kacamata. */
  kilauKacamata?: number;
  /** Tanda "?" di dekat kepala; default tampil saat ekspresi bingung. */
  tandaTanya?: boolean;
  /** Level ikon SABAR 0..100 (100 santai, 0 merah). */
  sabar?: number;
  /** Tampilkan ikon SABAR di atas kepala (default true). */
  tampilSabar?: boolean;
};

const hitungTangan = (
  xBahu: number,
  bahu: number,
  siku: number,
): { x: number; y: number } => {
  const a1 = (bahu * Math.PI) / 180;
  const a2 = ((bahu + siku) * Math.PI) / 180;
  const xSiku = xBahu - LENGAN_ATAS * Math.sin(a1);
  const ySiku = BAHU_Y + LENGAN_ATAS * Math.cos(a1);
  return {
    x: xSiku - LENGAN_BAWAH * Math.sin(a2),
    y: ySiku + LENGAN_BAWAH * Math.cos(a2),
  };
};

/**
 * Posisi ujung tangan (tempat memegang HP) relatif terhadap titik sol `(x, y)`.
 * `dx`/`dy` sudah termasuk skala dan cermin `hadap`; tambahkan ke posisi sol.
 */
export const posisiTanganMama = (
  pose: Pose,
  sisi: "kiri" | "kanan",
  skala = 1,
  hadap: ArahHadap = "kanan",
): { dx: number; dy: number } => {
  const lokal =
    sisi === "kiri"
      ? hitungTangan(-BAHU_X, pose.bahuKiri, pose.sikuKiri)
      : hitungTangan(BAHU_X, pose.bahuKanan, pose.sikuKanan);
  const arah = hadap === "kiri" ? -1 : 1;
  return { dx: lokal.x * skala * arah, dy: lokal.y * skala };
};

/**
 * Titik terendah sol (lokal, relatif ke titik referensi) untuk pose tertentu.
 * Nilainya ≤ 0; 0 saat kedua kaki lurus.
 */
export const dasarKakiMama = (pose: Pose): number => {
  const rad = (derajat: number) => (derajat * Math.PI) / 180;
  const satuKaki = (pinggul: number, lutut: number) =>
    PINGGUL_Y +
    PAHA * Math.cos(rad(pinggul)) +
    BETIS * Math.cos(rad(pinggul + lutut)) +
    20;
  return Math.max(
    satuKaki(pose.pinggulKiri, pose.lututKiri),
    satuKaki(pose.pinggulKanan, pose.lututKanan),
  );
};

/**
 * Posisi `y` anchor Mama agar sol terendah tetap tepat di lantai (LANTAI_Y)
 * meskipun pose kaki menekuk atau badan digepengkan/diperbesar. Pakai nilai ini
 * untuk prop `y`; prop `naik` tetap ditangani terpisah oleh komponen `Mama`.
 * Untuk ekspresi marah (skala efektif 1,15×), kirim skala efektif tersebut.
 */
export const tapakMama = (pose: Pose, gepeng = 1, skala = 1): number =>
  MAMA_LANTAI_Y - dasarKakiMama(pose) * gepeng * skala;

const KakiMama: React.FC<{
  x: number;
  pinggul: number;
  lutut: number;
}> = ({ x, pinggul, lutut }) => (
  <g transform={`translate(${x}, ${PINGGUL_Y}) rotate(${pinggul})`}>
    <line
      x1={0}
      y1={0}
      x2={0}
      y2={PAHA}
      stroke={PUTIH}
      strokeWidth={MAMA_GARIS}
      strokeLinecap="round"
    />
    <g transform={`translate(0, ${PAHA}) rotate(${lutut})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={BETIS}
        stroke={PUTIH}
        strokeWidth={MAMA_GARIS}
        strokeLinecap="round"
      />
      {/* Sandal rumah: dijaga tetap mendatar; sol bawah tepat di y = 0 (LANTAI_Y) */}
      <g transform={`translate(0, ${BETIS}) rotate(${-(pinggul + lutut)})`}>
        <path
          d="M -34 2 Q -32 -10 -6 -10 Q 28 -10 38 2 Q 44 12 34 18 L 24 20 L -26 20 Q -38 14 -34 2 Z"
          fill="#FBCFE8"
          stroke={PUTIH}
          strokeWidth={GARIS_SANDAL}
          strokeLinejoin="round"
        />
        <path
          d="M -28 10 Q -22 17 30 15"
          fill="none"
          stroke={DASTER}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.8}
        />
      </g>
    </g>
  </g>
);

const LenganMama: React.FC<{
  x: number;
  bahu: number;
  siku: number;
}> = ({ x, bahu, siku }) => (
  <g transform={`translate(${x}, ${BAHU_Y}) rotate(${bahu})`}>
    <line
      x1={0}
      y1={0}
      x2={0}
      y2={LENGAN_ATAS}
      stroke={PUTIH}
      strokeWidth={MAMA_GARIS}
      strokeLinecap="round"
    />
    <g transform={`translate(0, ${LENGAN_ATAS}) rotate(${siku})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={LENGAN_BAWAH}
        stroke={PUTIH}
        strokeWidth={MAMA_GARIS}
        strokeLinecap="round"
      />
    </g>
  </g>
);

const IkonSabar: React.FC<{ level: number; t: number }> = ({ level, t }) => {
  const nilai = Math.round(jepit(level, 0, 100));
  const bagian = nilai / 100;
  const merah = nilai <= 10;
  const warna = interpolateColors(
    nilai,
    [0, 45, 100],
    ["#EF4444", "#FACC15", "#4ADE80"],
  );
  const warnaTepi = merah ? "#EF4444" : PUTIH;
  const denyut = merah ? 0.55 + 0.45 * Math.sin(t / 3) : 0;
  return (
    <g transform="translate(0, -606)">
      {merah ? (
        <rect
          x={-92}
          y={-52}
          width={184}
          height={104}
          rx={26}
          fill="#EF4444"
          opacity={0.16 + 0.14 * denyut}
        />
      ) : null}
      <text
        x={0}
        y={-34}
        textAnchor="middle"
        fill={merah ? "#FCA5A5" : PUTIH}
        stroke={DARK}
        strokeWidth={9}
        paintOrder="stroke"
        strokeLinejoin="round"
        fontSize={26}
        fontWeight={900}
        letterSpacing={3}
        fontFamily={HURUF}
      >
        SABAR
      </text>
      <g transform="translate(0, 2)">
        <rect
          x={-74}
          y={-22}
          width={148}
          height={44}
          rx={12}
          fill={DARK}
          opacity={0.82}
        />
        <rect
          x={-74}
          y={-22}
          width={148}
          height={44}
          rx={12}
          fill="none"
          stroke={warnaTepi}
          strokeWidth={7}
        />
        <rect
          x={78}
          y={-8}
          width={14}
          height={22}
          rx={5}
          fill={warnaTepi}
        />
        {nilai === 0 ? (
          <rect
            x={-62}
            y={-11}
            width={124}
            height={22}
            rx={7}
            fill="none"
            stroke="#EF4444"
            strokeWidth={3}
            strokeDasharray="8 8"
            opacity={0.85}
          />
        ) : (
          <rect
            x={-62}
            y={-11}
            width={124 * bagian}
            height={22}
            rx={7}
            fill={warna}
          />
        )}
        <text
          x={0}
          y={9}
          textAnchor="middle"
          fill={merah ? "#FCA5A5" : PUTIH}
          stroke={DARK}
          strokeWidth={5}
          paintOrder="stroke"
          strokeLinejoin="round"
          fontSize={22}
          fontWeight={900}
          fontFamily={HURUF}
        >
          {nilai}%
        </text>
      </g>
    </g>
  );
};

/**
 * Karakter Mama: stickman berhijab pink dan daster ungu, lebih pendek dari Icul
 * (±0,85×), garis putih tebal sama dengan Icul. Titik `(x, y)` adalah tengah sol
 * sehingga sol tetap di `LANTAI_Y` saat skala berubah (termasuk marah 1,15×).
 */
export const Mama: React.FC<MamaProps> = ({
  x = 540,
  y = 1300,
  skala = 1,
  pose = POSE_MAMA.diam,
  putar = 0,
  hadap = "kanan",
  gepeng = 1,
  naik = 0,
  ekspresi = "diam",
  mulut = 0,
  miring,
  t = 0,
  kilauKacamata,
  tandaTanya,
  sabar = 100,
  tampilSabar = true,
}) => {
  const remas = jepit(gepeng, 0.35, 1.8);
  const skalaEfektif = skala * (ekspresi === "marah" ? 1.15 : 1);
  const arah = hadap === "kiri" ? -1 : 1;
  const transformAkar = `translate(${x}, ${y - naik}) rotate(${putar}) scale(${skalaEfektif / remas}, ${skalaEfektif * remas})`;

  const bingung = ekspresi === "bingung";
  const membaca = ekspresi === "membaca";
  const marah = ekspresi === "marah";
  const miringAktif = miring ?? (bingung ? -8 : membaca ? -2 : 0);

  const bukaanMulut = jepit(mulut, 0, 1);
  const bukaanEfektif = marah ? Math.max(0.85, bukaanMulut) : bukaanMulut;
  const rxMulut = marah ? 22 + 14 * bukaanEfektif : 14 + 10 * bukaanEfektif;
  const ryMulut = marah ? 6 + 24 * bukaanEfektif : 3 + 16 * bukaanEfektif;
  const mulutY = -392;

  const kilau = jepit(
    kilauKacamata ?? (marah ? 1 : 0),
    0,
    1,
  );
  const tampilTandaTanya = tandaTanya ?? bingung;

  // Kacamata sedikit turun dan miring saat bingung.
  const turunKacamata = bingung ? 10 : 0;
  const putarKacamata = bingung ? 4 : 0;

  return (
    <g transform={transformAkar}>
      {/* Badan (dicerminkan sesuai hadap; ikon teks di luar grup cermin) */}
      <g transform={`scale(${arah}, 1)`}>
        {/* Kaki */}
        <KakiMama
          x={-PINGGUL_X}
          pinggul={pose.pinggulKiri}
          lutut={pose.lututKiri}
        />
        <KakiMama
          x={PINGGUL_X}
          pinggul={pose.pinggulKanan}
          lutut={pose.lututKanan}
        />

        {/* Daster ungu longgar */}
        <path
          d="M -42 -366 Q 0 -378 42 -366 Q 70 -358 78 -318 L 94 -146 Q 98 -124 80 -120 Q 40 -108 0 -110 Q -40 -108 -80 -120 Q -98 -124 -94 -146 L -78 -318 Q -70 -358 -42 -366 Z"
          fill={DASTER}
          stroke={PUTIH}
          strokeWidth={GARIS_DASTER}
          strokeLinejoin="round"
        />
        {/* Lipatan daster */}
        <path
          d="M -34 -318 L -44 -158 M 0 -328 L 0 -134 M 34 -318 L 44 -158"
          fill="none"
          stroke={DASTER_MUDA}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.55}
        />
        <path
          d="M -80 -130 Q 0 -114 80 -130"
          fill="none"
          stroke={DASTER_GELAP}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.8}
        />

        {/* Lengan stickman */}
        <LenganMama
          x={-BAHU_X}
          bahu={pose.bahuKiri}
          siku={pose.sikuKiri}
        />
        <LenganMama
          x={BAHU_X}
          bahu={pose.bahuKanan}
          siku={pose.sikuKanan}
        />

        {/* Kepala + hijab pink menutup kepala & bahu */}
        <g transform={`rotate(${miringAktif} 0 -350)`}>
          {/* Hijab */}
          <path
            d="M 0 -524 C 46 -524 84 -492 88 -444 C 91 -410 104 -386 128 -354 C 142 -334 138 -308 112 -302 C 86 -296 62 -314 44 -328 C 30 -314 16 -306 0 -306 C -16 -306 -30 -314 -44 -328 C -62 -314 -86 -296 -112 -302 C -138 -308 -142 -334 -128 -354 C -104 -386 -91 -410 -88 -444 C -84 -492 -46 -524 0 -524 Z"
            fill={HIJAB}
            stroke={PUTIH}
            strokeWidth={GARIS_KEPALA}
            strokeLinejoin="round"
          />
          {/* Lipatan hijab */}
          <path
            d="M -74 -382 Q -64 -334 -94 -314 M 74 -382 Q 64 -334 94 -314"
            fill="none"
            stroke={HIJAB_GELAP}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path
            d="M -100 -304 Q -72 -302 -46 -326 L -38 -316 Q -64 -292 -104 -294 Z"
            fill={HIJAB_GELAP}
            opacity={0.45}
          />
          <path
            d="M 100 -304 Q 72 -302 46 -326 L 38 -316 Q 64 -292 104 -294 Z"
            fill={HIJAB_GELAP}
            opacity={0.45}
          />

          {/* Wajah */}
          <ellipse cx={0} cy={KEPALA_Y + 2} rx={58} ry={62} fill={KULIT} />
          <ellipse
            cx={0}
            cy={KEPALA_Y + 2}
            rx={58}
            ry={62}
            fill="none"
            stroke={HIJAB_MUDA}
            strokeWidth={5}
            opacity={0.85}
          />

          {/* Alis */}
          <g fill="none" stroke={MATA} strokeWidth={bingung ? 7 : 8} strokeLinecap="round">
            {marah ? (
              <>
                <path d="M -44 -480 L -12 -462" />
                <path d="M 44 -480 L 12 -462" />
              </>
            ) : bingung ? (
              <>
                <path d="M -40 -474 Q -26 -477 -13 -473" />
                <path d="M 12 -486 Q 27 -497 42 -484" />
              </>
            ) : membaca ? (
              <>
                <path d="M -40 -474 L -12 -470" />
                <path d="M 12 -470 L 40 -474" />
              </>
            ) : (
              <>
                <path d="M -40 -476 Q -26 -480 -12 -476" />
                <path d="M 12 -476 Q 26 -480 40 -476" />
              </>
            )}
          </g>

          {/* Mata di balik lensa */}
          <g fill={MATA}>
            {membaca ? (
              <>
                <ellipse cx={-26} cy={-440} rx={9} ry={3.6} />
                <ellipse cx={26} cy={-440} rx={9} ry={3.6} />
              </>
            ) : (
              <>
                <ellipse cx={-26} cy={-441} rx={5.8} ry={7} />
                <ellipse cx={26} cy={-441} rx={5.8} ry={7} />
                <circle cx={-24} cy={-443.5} r={1.8} fill={PUTIH} />
                <circle cx={28} cy={-443.5} r={1.8} fill={PUTIH} />
              </>
            )}
          </g>

          {/* Mulut */}
          <g>
            <ellipse
              cx={0}
              cy={mulutY}
              rx={rxMulut}
              ry={ryMulut}
              fill={MULUT}
              stroke={marah ? PUTIH : "none"}
              strokeWidth={marah ? 5 : 0}
            />
            {marah ? (
              <>
                <rect
                  x={-rxMulut * 0.62}
                  y={mulutY - ryMulut * 0.76}
                  width={rxMulut * 1.24}
                  height={Math.max(5, ryMulut * 0.3)}
                  rx={4}
                  fill={PUTIH}
                />
                <ellipse
                  cx={0}
                  cy={mulutY + ryMulut * 0.46}
                  rx={rxMulut * 0.46}
                  ry={ryMulut * 0.28}
                  fill="#F472B6"
                />
              </>
            ) : null}
          </g>

          {/* Kacamata bulat frame putih */}
          <g
            transform={`translate(0, ${turunKacamata}) rotate(${putarKacamata} 0 -440)`}
          >
            {/* Lensa */}
            <circle
              cx={-26}
              cy={-440}
              r={22}
              fill="#E0F2FE"
              opacity={0.16 + 0.2 * kilau}
            />
            <circle
              cx={26}
              cy={-440}
              r={22}
              fill="#E0F2FE"
              opacity={0.16 + 0.2 * kilau}
            />
            {kilau > 0.02 ? (
              <>
                <circle cx={-26} cy={-440} r={20} fill={PUTIH} opacity={0.88 * kilau} />
                <circle cx={26} cy={-440} r={20} fill={PUTIH} opacity={0.88 * kilau} />
              </>
            ) : null}
            {/* Kilau/pantulan senter di lensa */}
            {kilau > 0.05 ? (
              <g
                fill="none"
                stroke={PUTIH}
                strokeLinecap="round"
                opacity={jepit(0.35 + 0.65 * kilau, 0, 1)}
              >
                <path d="M -37 -429 L -15 -452" strokeWidth={7} />
                <path d="M -24 -426 L -12 -440" strokeWidth={4} />
                <path d="M 15 -429 L 37 -452" strokeWidth={7} />
                <path d="M 28 -426 L 40 -440" strokeWidth={4} />
              </g>
            ) : null}

            {/* Frame putih dengan garis gelap tipis di belakang agar terbaca di wajah terang */}
            <g fill="none" strokeLinecap="round">
              <circle cx={-26} cy={-440} r={22} stroke={DARK} strokeWidth={12} opacity={0.28} />
              <circle cx={26} cy={-440} r={22} stroke={DARK} strokeWidth={12} opacity={0.28} />
              <circle cx={-26} cy={-440} r={22} stroke={PUTIH} strokeWidth={7} />
              <circle cx={26} cy={-440} r={22} stroke={PUTIH} strokeWidth={7} />
              <path d="M -4 -440 Q 0 -446 4 -440" stroke={PUTIH} strokeWidth={6} />
              <path d="M -48 -442 L -62 -446 M 48 -442 L 62 -446" stroke={PUTIH} strokeWidth={6} />
            </g>
          </g>

          {/* Urat komik saat marah */}
          {marah ? (
            <g
              transform={`translate(88, -506) scale(${1 + 0.08 * Math.sin(t / 3)})`}
              fill="none"
              strokeLinecap="round"
            >
              <g stroke={PUTIH} strokeWidth={13}>
                <path d="M -4 -30 Q -8 -7 -28 -5" />
                <path d="M 4 -30 Q 8 -7 28 -5" />
                <path d="M -4 30 Q -8 7 -28 5" />
                <path d="M 4 30 Q 8 7 28 5" />
              </g>
              <g stroke="#EF4444" strokeWidth={7}>
                <path d="M -4 -30 Q -8 -7 -28 -5" />
                <path d="M 4 -30 Q 8 -7 28 -5" />
                <path d="M -4 30 Q -8 7 -28 5" />
                <path d="M 4 30 Q 8 7 28 5" />
              </g>
            </g>
          ) : null}
        </g>
      </g>

      {/* Tanda "?" bingung; di luar grup cermin agar teks tidak terbalik */}
      {tampilTandaTanya ? (
        <g
          transform={`translate(${104 * arah}, ${-556 + Math.sin(t / 8) * 5}) rotate(${12 * arah})`}
        >
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill="#FDE047"
            stroke="#0F172A"
            strokeWidth={16}
            paintOrder="stroke"
            strokeLinejoin="round"
            fontSize={82}
            fontWeight={900}
            fontFamily={HURUF}
          >
            ?
          </text>
        </g>
      ) : null}

      {/* Ikon status SABAR bergaya baterai di atas kepala */}
      {tampilSabar ? <IkonSabar level={sabar} t={t} /> : null}
    </g>
  );
};
