import React from "react";
import { interpolate, spring } from "remotion";
import { KUNING_HOODIE, PUTIH } from "../../warna";

const FPS = 30;
const HURUF =
  "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";

const OPSI_JEPIT = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

const halus = (t: number) => {
  const k = jepit(t);
  return k * k * (3 - 2 * k);
};

const transisi = (t: number, a: number, b: number) => halus(jepit((t - a) / (b - a)));

export type HudTeksProps = {
  shot: number;
  t: number;
  durasi: number;
  frame: number;
  pipi: number;
  membiru: number;
  judulOpasitas: number;
};

/** Teks HUD di layar (di luar kamera dunia): judul, hitung mundur, papan skor. */
export const HudTeks: React.FC<HudTeksProps> = ({
  shot,
  t,
  frame,
  pipi,
  membiru,
  judulOpasitas,
}) => {
  const gayaJudul: React.CSSProperties = {
    position: "absolute",
    top: 54,
    left: 0,
    right: 0,
    textAlign: "center",
    opacity: judulOpasitas,
    pointerEvents: "none",
  };

  return (
    <>
      {/* Judul episode ringkas di bagian atas */}
      <div style={gayaJudul}>
        <div
          style={{
            color: KUNING_HOODIE,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 10,
            marginRight: -10,
            lineHeight: 1.1,
            textShadow: "0 3px 0 rgba(0,0,0,0.55)",
          }}
        >
          EPISODE 1
        </div>
        <div
          style={{
            color: PUTIH,
            fontSize: 70,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: 4,
            marginTop: 6,
            textShadow: "0 6px 0 rgba(0,0,0,0.5), 0 0 20px rgba(0,0,0,0.45)",
          }}
        >
          SI LOWBAT
        </div>
      </div>

      {/* 0. Hitung mundur besar 10 sampai 1 */}
      {shot === 0
        ? (() => {
            const angka = 10 - Math.min(9, Math.floor(t / 9));
            const dalam = (t % 9) / 9;
            const skala = interpolate(dalam, [0, 0.28, 1], [1.3, 1, 0.94], OPSI_JEPIT);
            const warna = angka <= 3 ? "#F87171" : angka <= 6 ? "#FB923C" : "#FACC15";
            return (
              <div
                style={{
                  position: "absolute",
                  top: 224,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 4) * 2.2}deg)`,
                  transformOrigin: "50% 50%",
                }}
              >
                <div
                  style={{
                    color: "#FEE2E2",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 10,
                    marginRight: -10,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  SISA WAKTU
                </div>
                <div
                  style={{
                    color: warna,
                    fontSize: 258,
                    fontWeight: 900,
                    lineHeight: 0.98,
                    marginTop: 4,
                    textShadow:
                      "0 14px 0 #7F1D1D, 0 0 44px rgba(0,0,0,0.65), 0 0 70px rgba(239,68,68,0.45)",
                  }}
                >
                  {angka}
                </div>
                <div
                  style={{
                    color: PUTIH,
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 12,
                    marginRight: -12,
                    marginTop: -2,
                    opacity: 0.9,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  DETIK
                </div>
              </div>
            );
          })()
        : null}

      {/* 1. Baterai tinggal 1% */}
      {shot === 1
        ? (() => {
            const skala = interpolate(t, [0, 5, 12], [1.36, 1, 1], OPSI_JEPIT);
            const nyala = frame % 16 < 10 ? 1 : 0.5;
            return (
              <div
                style={{
                  position: "absolute",
                  top: 226,
                  left: 0,
                  right: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 7) * 2}deg)`,
                }}
              >
                <div
                  style={{
                    color: "#FEE2E2",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 8,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  SISA BATERAI
                </div>
                <div
                  style={{
                    color: "#EF4444",
                    fontSize: 190,
                    fontWeight: 900,
                    lineHeight: 0.98,
                    marginTop: 4,
                    opacity: nyala,
                    textShadow: "0 12px 0 #7F1D1D, 0 0 40px rgba(0,0,0,0.55)",
                  }}
                >
                  1%
                </div>
                <div
                  style={{
                    marginTop: 16,
                    width: 340,
                    height: 54,
                    borderRadius: 14,
                    border: `7px solid ${PUTIH}`,
                    padding: 6,
                    boxSizing: "border-box",
                    position: "relative",
                    boxShadow: "0 6px 0 rgba(0,0,0,0.35)",
                  }}
                >
                  <div
                    style={{
                      width: "5%",
                      minWidth: 14,
                      height: "100%",
                      borderRadius: 6,
                      backgroundColor: "#EF4444",
                      opacity: nyala,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      right: -18,
                      top: 11,
                      width: 11,
                      height: 22,
                      borderRadius: 4,
                      backgroundColor: PUTIH,
                    }}
                  />
                </div>
              </div>
            );
          })()
        : null}

      {/* 2. Papan "KAMAR SEBELAH" */}
      {shot === 2
        ? (() => {
            const skala = interpolate(t, [0, 5, 12], [1.3, 1, 1], OPSI_JEPIT);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 232,
                  left: 70,
                  right: 70,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 8) * 2}deg)`,
                }}
              >
                <div
                  style={{
                    border: "8px solid #7DD3FC",
                    borderRadius: 28,
                    padding: "18px 26px 20px",
                    backgroundColor: "rgba(8, 47, 73, 0.86)",
                    boxShadow: "0 10px 0 rgba(0,0,0,0.35), 0 0 34px rgba(56,189,248,0.45)",
                    color: "#E0F2FE",
                    fontSize: 52,
                    fontWeight: 900,
                    letterSpacing: 1,
                    textAlign: "center",
                    textShadow: "0 0 18px rgba(56,189,248,0.9)",
                  }}
                >
                  KAMAR SEBELAH{" "}
                  <span
                    style={{
                      display: "inline-block",
                      transform: `translateX(${8 + 9 * Math.sin(frame / 4)}px)`,
                      color: KUNING_HOODIE,
                    }}
                  >
                    →
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 3. Papan jarak "5 M" */}
      {shot === 3
        ? (() => {
            const skala = interpolate(t, [0, 6, 14], [1.38, 1, 1], OPSI_JEPIT);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 226,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  transform: `scale(${skala + 0.025 * Math.sin(t / 3)}) rotate(${Math.sin(t / 9) * 2.5}deg)`,
                }}
              >
                <div
                  style={{
                    color: "#BAE6FD",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 10,
                    marginRight: -10,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  JARAK
                </div>
                <div
                  style={{
                    color: KUNING_HOODIE,
                    fontSize: 176,
                    fontWeight: 900,
                    lineHeight: 1,
                    textShadow: "0 12px 0 #7C2D12, 0 0 36px rgba(0,0,0,0.6)",
                  }}
                >
                  5 M
                </div>
                <div
                  style={{
                    color: PUTIH,
                    fontSize: 28,
                    fontWeight: 800,
                    letterSpacing: 3,
                    opacity: 0.8,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  DOA &amp; HARAPAN
                </div>
              </div>
            );
          })()
        : null}

      {/* 4. "5 M" memanjang dan berubah menjadi "5 KM" */}
      {shot === 4
        ? (() => {
            const berubah = t >= 22;
            const pop = berubah
              ? spring({
                  frame: t - 22,
                  fps: FPS,
                  config: { damping: 8, stiffness: 220, mass: 0.6 },
                })
              : 0;
            const regang = interpolate(t, [15, 22], [1, 1.35], OPSI_JEPIT);
            const skala = berubah
              ? 1 + 0.38 * (1 - pop)
              : regang + 0.03 * Math.sin(t / 2.5);
            const getar = berubah ? Math.sin((t - 22) / 2.1) * 3 * (1 - jepit((t - 22) / 20)) : 0;
            return (
              <div
                style={{
                  position: "absolute",
                  top: 218,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  transform: `scale(${skala}) rotate(${getar}deg)`,
                }}
              >
                <div
                  style={{
                    color: "#FED7AA",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 10,
                    marginRight: -10,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  RASANYA
                </div>
                <div
                  style={{
                    color: berubah ? "#FB923C" : KUNING_HOODIE,
                    fontSize: berubah ? 176 : 168,
                    fontWeight: 900,
                    lineHeight: 1,
                    textShadow: "0 12px 0 #7C2D12, 0 0 40px rgba(0,0,0,0.65)",
                  }}
                >
                  {berubah ? "5 KM" : "5 M"}
                </div>
                {berubah ? (
                  <div
                    style={{
                      color: "#FECACA",
                      fontSize: 28,
                      fontWeight: 900,
                      letterSpacing: 3,
                      opacity: jepit((t - 24) / 8),
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    TAK TERJANGKAU...
                  </div>
                ) : null}
              </div>
            );
          })()
        : null}

      {/* 7. Bar napas ditahan */}
      {shot === 7
        ? (() => {
            const isi = interpolate(t, [0, 98], [0, 1], OPSI_JEPIT);
            const warna = isi > 0.78 ? "#F87171" : isi > 0.45 ? "#60A5FA" : "#38BDF8";
            return (
              <div
                style={{
                  position: "absolute",
                  top: 214,
                  left: 120,
                  right: 120,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    color: "#E0F2FE",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 3,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  <span>NAPAS DITAHAN</span>
                  <span style={{ color: warna, fontSize: 42 }}>
                    {Math.round(isi * 100)}%
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 10,
                    height: 36,
                    borderRadius: 18,
                    border: `5px solid ${PUTIH}`,
                    backgroundColor: "rgba(8, 25, 48, 0.78)",
                    overflow: "hidden",
                    boxShadow: "0 6px 0 rgba(0,0,0,0.35)",
                  }}
                >
                  <div
                    style={{
                      width: `${isi * 100}%`,
                      height: "100%",
                      backgroundColor: warna,
                      borderRadius: 10,
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 12,
                    color: "#BAE6FD",
                    fontSize: 28,
                    fontWeight: 800,
                    textAlign: "center",
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  {isi > 0.78
                    ? "TAHAN... JANGAN MENGELUARKAN NAPAS!"
                    : pipi > 0.45 || membiru > 0.45
                      ? "Mulut terkunci. Pipi mengembang. Muka membiru."
                      : "Tarik napas... lalu tahan."}
                </div>
              </div>
            );
          })()
        : null}

      {/* 10. Peringatan bayangan Mama */}
      {shot === 10 && t >= 6 && t <= 64
        ? (() => {
            const pop = spring({
              frame: t - 6,
              fps: FPS,
              config: { damping: 9, stiffness: 220, mass: 0.6 },
            });
            const pudar = 1 - transisi(t, 54, 64);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 228,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  opacity: pudar,
                  transform: `scale(${0.6 + 0.4 * pop}) rotate(${-5 + Math.sin(t / 4) * 2.2}deg)`,
                }}
              >
                <div
                  style={{
                    color: "#FCA5A5",
                    fontSize: 152,
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: 6,
                    textShadow: "0 12px 0 #450A0A, 0 0 40px rgba(0,0,0,0.7)",
                  }}
                >
                  MAMA!
                </div>
                <div
                  style={{
                    color: "#FEE2E2",
                    fontSize: 30,
                    fontWeight: 900,
                    letterSpacing: 8,
                    marginTop: 8,
                    textShadow: "0 3px 0 rgba(0,0,0,0.7)",
                  }}
                >
                  LEWAT... JANGAN SAMPAI KETAUAN!
                </div>
              </div>
            );
          })()
        : null}

    </>
  );
};

const TANYA = [
  { x: 158, y: 492, rot: -16, ukuran: 150, mulai15: -12 },
  { x: 912, y: 452, rot: 14, ukuran: 132, mulai15: -12 },
  { x: 252, y: 1088, rot: 10, ukuran: 126, mulai15: -12 },
  { x: 892, y: 1052, rot: -12, ukuran: 150, mulai15: -12 },
  { x: 360, y: 286, rot: -8, ukuran: 108, mulai15: 4 },
  { x: 742, y: 312, rot: 12, ukuran: 138, mulai15: 12 },
  { x: 958, y: 744, rot: 4, ukuran: 118, mulai15: 20 },
  { x: 112, y: 806, rot: -8, ukuran: 130, mulai15: 28 },
];

const WARNA_KONFETI = ["#FACC15", "#38BDF8", "#F472B6", "#4ADE80", "#FB923C", "#A78BFA"];

export type HudSvgProps = {
  shot: number;
  t: number;
  durasi: number;
  frame: number;
};

/** Elemen SVG HUD di luar kamera: tanda tanya, konfeti, panah komen. */
export const HudSvg: React.FC<HudSvgProps> = ({ shot, t, frame }) => {
  return (
    <g>
      {/* 13. Konfeti deterministik */}
      {shot === 13
        ? Array.from({ length: 26 }, (_, i) => {
            const xDasar = ((i * 137 + 60) % 1000) + 40;
            const kecepatan = 24 + (i % 5) * 7;
            const y = ((i * 173 + 120 + t * kecepatan) % 1180) + 110;
            const x = xDasar + Math.sin(frame / 6 + i * 1.7) * 30;
            const rot = frame * (5 + (i % 3)) + i * 47;
            const w = 15 + (i % 4) * 5;
            return (
              <rect
                key={i}
                x={-w / 2}
                y={-w / 4}
                width={w}
                height={w / 2}
                rx={3}
                fill={WARNA_KONFETI[i % WARNA_KONFETI.length]}
                transform={`translate(${x}, ${y}) rotate(${rot})`}
                opacity={0.9}
              />
            );
          })
        : null}

      {/* 14. Tanda tanya mulai bermunculan */}
      {shot === 14
        ? TANYA.slice(0, 4).map((q, i) => {
            const mulai = [0, 0, 2, 3][i];
            const pop = spring({
              frame: t - mulai,
              fps: FPS,
              config: { damping: 9, stiffness: 210, mass: 0.5 },
            });
            const skala = 0.4 + 0.6 * pop;
            return (
              <text
                key={i}
                x={q.x}
                y={q.y}
                textAnchor="middle"
                fontFamily={HURUF}
                fontWeight={900}
                fontSize={q.ukuran}
                fill={KUNING_HOODIE}
                stroke="#7C2D12"
                strokeWidth={12}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={jepit(pop * 1.4)}
                transform={`translate(${q.x} ${q.y}) rotate(${q.rot + Math.sin(frame / 8 + i) * 6}) scale(${skala}) translate(${-q.x} ${-q.y})`}
              >
                ?
              </text>
            );
          })
        : null}

      {/* 15. Tanda tanya memenuhi layar lalu lenyap saat "Oh." */}
      {shot === 15
        ? TANYA.map((q, i) => {
            const pop = spring({
              frame: t - q.mulai15,
              fps: FPS,
              config: { damping: 9, stiffness: 210, mass: 0.5 },
            });
            const pudar = 1 - transisi(t, 58, 78);
            const skala = (0.4 + 0.6 * pop) * (0.7 + 0.3 * pudar);
            return (
              <text
                key={i}
                x={q.x}
                y={q.y}
                textAnchor="middle"
                fontFamily={HURUF}
                fontWeight={900}
                fontSize={q.ukuran}
                fill={KUNING_HOODIE}
                stroke="#7C2D12"
                strokeWidth={12}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={jepit(pop * 1.4) * pudar}
                transform={`translate(${q.x} ${q.y}) rotate(${q.rot + Math.sin(frame / 9 + i) * 7}) scale(${skala}) translate(${-q.x} ${-q.y})`}
              >
                ?
              </text>
            );
          })
        : null}

      {/* 17. Satu tanda tanya kecil saat Icul balik bertanya */}
      {shot === 17 && t >= 28
        ? (() => {
            const pop = spring({
              frame: t - 28,
              fps: FPS,
              config: { damping: 9, stiffness: 210, mass: 0.55 },
            });
            return (
              <text
                x={822}
                y={640}
                textAnchor="middle"
                fontFamily={HURUF}
                fontWeight={900}
                fontSize={168}
                fill={KUNING_HOODIE}
                stroke="#7C2D12"
                strokeWidth={12}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={jepit(pop * 1.4)}
                transform={`translate(822 640) rotate(${10 + Math.sin(frame / 7) * 7}) scale(${0.4 + 0.6 * pop}) translate(-822 -640)`}
              >
                ?
              </text>
            );
          })()
        : null}

      {/* 18. Panah dan gelembung komentar di bawah layar */}
      {shot === 18
        ? (() => {
            const muncul = halus(jepit((t + 1) / 5));
            const pantul = 8 * Math.sin(frame / 2.2);
            const naik = (1 - muncul) * 42;
            return (
              <g opacity={muncul}>
                {/* Tiga panah menunjuk ke bawah */}
                {[0, 1, 2].map((i) => (
                  <path
                    key={i}
                    d="M -28 -13 L 0 13 L 28 -13"
                    fill="none"
                    stroke={KUNING_HOODIE}
                    strokeWidth={13}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.95 - i * 0.18}
                    transform={`translate(930, ${1292 + i * 40 + pantul + naik})`}
                  />
                ))}

                {/* Gelembung komentar */}
                <g transform={`translate(0, ${naik})`}>
                  <rect
                    x={276}
                    y={1648}
                    width={528}
                    height={164}
                    rx={44}
                    fill="rgba(15, 23, 42, 0.88)"
                    stroke="#7DD3FC"
                    strokeWidth={8}
                  />
                  <path
                    d="M 470 1810 L 512 1862 L 552 1810 Z"
                    fill="rgba(15, 23, 42, 0.88)"
                    stroke="#7DD3FC"
                    strokeWidth={8}
                    strokeLinejoin="round"
                  />
                  <rect x={468} y={1804} width={84} height={16} fill="rgba(15, 23, 42, 0.9)" />
                  <text
                    x={540}
                    y={1722}
                    textAnchor="middle"
                    fontFamily={HURUF}
                    fontWeight={900}
                    fontSize={42}
                    fill={PUTIH}
                  >
                    TULIS KOMEN
                  </text>
                  <text
                    x={540}
                    y={1768}
                    textAnchor="middle"
                    fontFamily={HURUF}
                    fontWeight={800}
                    fontSize={27}
                    fill="#BAE6FD"
                    letterSpacing={2}
                  >
                    di kolom komentar!
                  </text>

                  {/* Gelembung hati kecil di kiri dan kanan */}
                  <g transform="translate(178, 1742) rotate(-8)">
                    <rect
                      x={-78}
                      y={-50}
                      width={156}
                      height={96}
                      rx={30}
                      fill="rgba(244, 114, 182, 0.9)"
                    />
                    <path d="M -22 126 L 0 146 L 20 126 Z" fill="rgba(244,114,182,0.9)" opacity={0} />
                    <path
                      d="M 0 20 C -44 -10 -46 -42 -22 -42 C -8 -42 0 -30 0 -22 C 0 -30 8 -42 22 -42 C 46 -42 44 -10 0 20 Z"
                      fill={PUTIH}
                    />
                  </g>
                  <g transform="translate(906, 1736) rotate(8)">
                    <rect
                      x={-72}
                      y={-46}
                      width={144}
                      height={90}
                      rx={28}
                      fill="rgba(56, 189, 248, 0.9)"
                    />
                    <circle cx={-30} cy={-2} r={11} fill={PUTIH} />
                    <circle cx={0} cy={-2} r={11} fill={PUTIH} />
                    <circle cx={30} cy={-2} r={11} fill={PUTIH} />
                  </g>
                </g>
              </g>
            );
          })()
        : null}
    </g>
  );
};
