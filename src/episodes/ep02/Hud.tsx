import React from "react";
import { spring } from "remotion";
import { KUNING_HOODIE, PUTIH } from "../../warna";

const FPS = 30;

const jepit = (nilai: number, min = 0, maks = 1) =>
  Math.min(maks, Math.max(min, nilai));

const halus = (t: number) => {
  const k = jepit(t);
  return k * k * (3 - 2 * k);
};

const transisi = (t: number, a: number, b: number) =>
  halus(jepit((t - a) / Math.max(0.001, b - a)));

const StikerTapSalah: React.FC<{
  t: number;
  mulai: number;
  frame: number;
  kedip?: boolean;
}> = ({ t, mulai, frame, kedip = false }) => {
  if (t < mulai) return null;
  const skala =
    0.72 +
    0.28 *
      spring({
        frame: t - mulai,
        fps: FPS,
        config: { damping: 8, stiffness: 240, mass: 0.55 },
      });
  const getar = Math.sin((t - mulai) * 1.8) * 1.5;
  const ayun = Math.sin(frame / 7) * 2;
  const op = kedip ? 0.72 + 0.28 * (frame % 14 < 9 ? 1 : 0.35) : 1;
  return (
    <div
      style={{
        position: "absolute",
        right: 22,
        top: 212,
        width: 270,
        opacity: op,
        transform: `scale(${skala}) rotate(${4 + ayun + getar}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      <div
        style={{
          border: "7px solid #EF4444",
          borderRadius: 22,
          padding: "8px 8px 12px",
          backgroundColor: "rgba(69, 10, 10, 0.92)",
          textAlign: "center",
          boxShadow: "0 8px 0 rgba(0,0,0,0.4), 0 0 26px rgba(239,68,68,0.35)",
        }}
      >
        <div
          style={{
            color: "#FECACA",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 6,
            marginRight: -6,
            textShadow: "0 3px 0 rgba(0,0,0,0.6)",
          }}
        >
          TAP
        </div>
        <div
          style={{
            color: "#FDE047",
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1,
            textShadow: "0 5px 0 #7F1D1D, 0 0 18px rgba(0,0,0,0.5)",
          }}
        >
          SALAH!
        </div>
      </div>
    </div>
  );
};

export type HudTeksProps = {
  shot: number;
  t: number;
  durasi: number;
  frame: number;
  judulOpasitas: number;
};

/** Teks HUD di layar (di luar kamera dunia): judul dan badge tiap shot. */
export const HudTeks: React.FC<HudTeksProps> = ({
  shot,
  t,
  frame,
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

  const pop = (mulai = 0, damping = 9, stiffness = 230) =>
    spring({
      frame: t - mulai,
      fps: FPS,
      config: { damping, stiffness, mass: 0.55 },
    });

  return (
    <>
      {/* Judul serial di bagian atas */}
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
          EPISODE 2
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

      {/* 0. HP Icul tinggal 1% */}
      {shot === 0
        ? (() => {
            const nyala = frame % 16 < 10 ? 1 : 0.45;
            const skala = 0.82 + 0.18 * pop(0);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 190,
                  left: 0,
                  right: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 8) * 1.6}deg)`,
                  transformOrigin: "50% 0%",
                }}
              >
                <div
                  style={{
                    color: "#FEE2E2",
                    fontSize: 23,
                    fontWeight: 900,
                    letterSpacing: 6,
                    textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                  }}
                >
                  HP ICUL
                </div>
                <div
                  style={{
                    color: "#EF4444",
                    fontSize: 86,
                    fontWeight: 900,
                    lineHeight: 0.98,
                    opacity: nyala,
                    textShadow: "0 8px 0 #7F1D1D, 0 0 30px rgba(0,0,0,0.55)",
                  }}
                >
                  1%
                </div>
                <div
                  style={{
                    marginTop: 8,
                    width: 196,
                    height: 30,
                    borderRadius: 9,
                    border: `5px solid ${PUTIH}`,
                    padding: 4,
                    boxSizing: "border-box",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "6%",
                      minWidth: 10,
                      height: "100%",
                      borderRadius: 4,
                      backgroundColor: "#EF4444",
                      opacity: nyala,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      right: -12,
                      top: 5,
                      width: 8,
                      height: 12,
                      borderRadius: 3,
                      backgroundColor: PUTIH,
                    }}
                  />
                </div>
              </div>
            );
          })()
        : null}

      {/* 1. Peringatan saat siku mendekati gelas */}
      {shot === 1
        ? (() => {
            const skala = 0.7 + 0.3 * pop(0);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 5) * 2}deg)`,
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    border: "7px solid #FACC15",
                    borderRadius: 24,
                    padding: "10px 28px 12px",
                    backgroundColor: "rgba(15, 23, 42, 0.86)",
                    color: KUNING_HOODIE,
                    fontSize: 48,
                    fontWeight: 900,
                    letterSpacing: 2,
                    boxShadow: "0 8px 0 rgba(0,0,0,0.4)",
                    textShadow: "0 3px 0 rgba(0,0,0,0.65)",
                  }}
                >
                  HATI-HATI!
                </div>
              </div>
            );
          })()
        : null}

      {/* 2. Slow-mo gelas jatuh */}
      {shot === 2
        ? (() => {
            const skala = 0.75 + 0.25 * pop(0);
            const kedip = 0.72 + 0.28 * Math.sin(frame / 5);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala})`,
                  opacity: 0.6 + 0.4 * kedip,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 16,
                    border: "7px solid #38BDF8",
                    borderRadius: 22,
                    padding: "10px 26px 12px",
                    backgroundColor: "rgba(8, 25, 48, 0.86)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35), 0 0 28px rgba(56,189,248,0.4)",
                  }}
                >
                  <span
                    style={{
                      color: "#BAE6FD",
                      fontSize: 46,
                      fontWeight: 900,
                      letterSpacing: 2,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    SLOW-MO
                  </span>
                  <span
                    style={{
                      color: KUNING_HOODIE,
                      fontSize: 32,
                      fontWeight: 900,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    0.25×
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 3. Wajah datar */}
      {shot === 3
        ? (() => {
            const skala = 0.75 + 0.25 * pop(0);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala})`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    border: "7px solid #94A3B8",
                    borderRadius: 22,
                    padding: "10px 26px 12px",
                    backgroundColor: "rgba(15, 23, 42, 0.86)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      width: 44,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: "#CBD5E1",
                    }}
                  />
                  <span
                    style={{
                      color: "#E2E8F0",
                      fontSize: 44,
                      fontWeight: 900,
                      letterSpacing: 2,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    MODE DATAR
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 4. Chat UI: stempel terkirim lalu sorotan kontak MAMA */}
      {shot === 4 ? (
        <>
          {t >= 22 && t <= 54
            ? (() => {
                const muncul = transisi(t, 22, 28);
                const pudar = 1 - transisi(t, 46, 54);
                const skala = 0.7 + 0.3 * pop(22);
                return (
                  <div
                    style={{
                      position: "absolute",
                      left: 22,
                      top: 610,
                      width: 224,
                      opacity: muncul * pudar,
                      transform: `scale(${skala}) rotate(-4deg)`,
                      transformOrigin: "50% 50%",
                    }}
                  >
                    <div
                      style={{
                        border: "6px solid #38BDF8",
                        borderRadius: 20,
                        padding: "12px 14px 14px",
                        backgroundColor: "rgba(8, 47, 73, 0.9)",
                        textAlign: "center",
                        boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
                      }}
                    >
                      <div
                        style={{
                          color: PUTIH,
                          fontSize: 30,
                          fontWeight: 900,
                          letterSpacing: 1,
                          textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                        }}
                      >
                        TERKIRIM
                      </div>
                      <div
                        style={{
                          color: "#7DD3FC",
                          fontSize: 34,
                          fontWeight: 900,
                          letterSpacing: 4,
                          lineHeight: 1.1,
                        }}
                      >
                        ✓✓
                      </div>
                    </div>
                  </div>
                );
              })()
            : null}
          {t >= 44
            ? (() => {
                const muncul = transisi(t, 44, 50);
                const skala = 0.72 + 0.28 * pop(44);
                const denyut = 1 + 0.035 * Math.sin((t - 44) / 3);
                return (
                  <div
                    style={{
                      position: "absolute",
                      right: 16,
                      top: 206,
                      width: 244,
                      opacity: muncul,
                      transform: `scale(${skala * denyut}) rotate(3deg)`,
                      transformOrigin: "50% 50%",
                    }}
                  >
                    <div
                      style={{
                        border: "6px solid #FACC15",
                        borderRadius: 22,
                        padding: "8px 8px 10px",
                        backgroundColor: "rgba(69, 26, 3, 0.9)",
                        textAlign: "center",
                        boxShadow: "0 8px 0 rgba(0,0,0,0.4), 0 0 26px rgba(250,204,21,0.35)",
                      }}
                    >
                      <div
                        style={{
                          color: "#FDE68A",
                          fontSize: 22,
                          fontWeight: 900,
                          letterSpacing: 4,
                          marginRight: -4,
                          textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                        }}
                      >
                        KONTAK
                      </div>
                      <div
                        style={{
                          color: "#EF4444",
                          fontSize: 52,
                          fontWeight: 900,
                          lineHeight: 1.02,
                          textShadow:
                            "0 5px 0 #7F1D1D, 0 0 22px rgba(0,0,0,0.55)",
                        }}
                      >
                        MAMA
                      </div>
                    </div>
                  </div>
                );
              })()
            : null}
        </>
      ) : null}

      {/* 5. HP mati saat Icul menyadari kontaknya */}
      {shot === 5
        ? (() => {
            const mati = t >= 48;
            const skala = mati ? 0.75 + 0.25 * pop(48) : 0.78 + 0.22 * pop(0);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 200,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala})`,
                }}
              >
                {mati ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      border: "7px solid #EF4444",
                      borderRadius: 22,
                      padding: "10px 26px 12px",
                      backgroundColor: "rgba(15, 23, 42, 0.9)",
                      boxShadow: "0 8px 0 rgba(0,0,0,0.4)",
                      transform: `rotate(${Math.sin((t - 48) / 3) * 1.5}deg)`,
                    }}
                  >
                    <span
                      style={{
                        color: "#FCA5A5",
                        fontSize: 48,
                        fontWeight: 900,
                        letterSpacing: 2,
                        textShadow: "0 3px 0 rgba(0,0,0,0.65)",
                      }}
                    >
                      HP MATI
                    </span>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      border: "6px solid #FACC15",
                      borderRadius: 22,
                      padding: "10px 24px 12px",
                      backgroundColor: "rgba(15, 23, 42, 0.88)",
                      boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
                    }}
                  >
                    <span
                      style={{
                        color: "#FDE68A",
                        fontSize: 26,
                        fontWeight: 900,
                        letterSpacing: 3,
                        textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                      }}
                    >
                      KONTAK
                    </span>
                    <span
                      style={{
                        color: "#EF4444",
                        fontSize: 50,
                        fontWeight: 900,
                        lineHeight: 1,
                        textShadow: "0 4px 0 #7F1D1D",
                      }}
                    >
                      MAMA
                    </span>
                  </div>
                )}
              </div>
            );
          })()
        : null}

      {/* 6. Papan misi baru */}
      {shot === 6
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            const misi2 = transisi(t, 86, 94);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 194,
                  left: 100,
                  right: 100,
                  textAlign: "center",
                  transform: `scale(${skala})`,
                  transformOrigin: "50% 0%",
                }}
              >
                <div
                  style={{
                    border: "7px solid #FACC15",
                    borderRadius: 26,
                    padding: "8px 18px 14px",
                    backgroundColor: "rgba(15, 23, 42, 0.86)",
                    boxShadow: "0 9px 0 rgba(0,0,0,0.35), 0 0 30px rgba(250,204,21,0.25)",
                  }}
                >
                  <div
                    style={{
                      color: KUNING_HOODIE,
                      fontSize: 25,
                      fontWeight: 900,
                      letterSpacing: 7,
                      marginRight: -7,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    MISI BARU
                  </div>
                  <div
                    style={{
                      color: PUTIH,
                      fontSize: 56,
                      fontWeight: 900,
                      lineHeight: 1.08,
                      letterSpacing: 1,
                      marginTop: 2,
                      textShadow: "0 5px 0 rgba(0,0,0,0.55)",
                    }}
                  >
                    REBUT HP MAMA
                  </div>
                  <div
                    style={{
                      color: "#F87171",
                      fontSize: 34,
                      fontWeight: 900,
                      letterSpacing: 2,
                      marginTop: 4,
                      opacity: misi2,
                      transform: `translateY(${(1 - misi2) * -10}px) scale(${0.8 + 0.2 * misi2})`,
                      textShadow: "0 3px 0 rgba(0,0,0,0.65)",
                    }}
                  >
                    SEBELUM DIBACA!
                  </div>
                </div>
              </div>
            );
          })()
        : null}

      {/* 7. Stiker peringatan lantai lava di sisi kanan */}
      {shot === 7
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            const ayun = Math.sin(frame / 7) * 2.4;
            return (
              <div
                style={{
                  position: "absolute",
                  right: 22,
                  top: 212,
                  width: 236,
                  transform: `scale(${skala}) rotate(${3 + ayun}deg)`,
                  transformOrigin: "50% 50%",
                }}
              >
                <div
                  style={{
                    border: "6px solid #FB923C",
                    borderRadius: 22,
                    padding: "8px 8px 12px",
                    backgroundColor: "rgba(67, 20, 7, 0.9)",
                    textAlign: "center",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.4), 0 0 24px rgba(251,146,60,0.3)",
                  }}
                >
                  <div
                    style={{
                      color: "#FED7AA",
                      fontSize: 24,
                      fontWeight: 900,
                      letterSpacing: 3,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    LANTAI
                  </div>
                  <div
                    style={{
                      color: "#FB923C",
                      fontSize: 46,
                      fontWeight: 900,
                      lineHeight: 1,
                      textShadow: "0 5px 0 #7C2D12",
                    }}
                  >
                    = LAVA
                  </div>
                </div>
              </div>
            );
          })()
        : null}

      {/* 8. Mode senyap di jemuran */}
      {shot === 8
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            const kedip = Math.sin(frame / 4) > 0 ? 1 : 0.45;
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 7) * 1.4}deg)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    border: "7px solid #38BDF8",
                    borderRadius: 22,
                    padding: "10px 28px 12px",
                    backgroundColor: "rgba(8, 25, 48, 0.88)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35), 0 0 26px rgba(56,189,248,0.35)",
                  }}
                >
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      backgroundColor: "#38BDF8",
                      opacity: kedip,
                    }}
                  />
                  <span
                    style={{
                      color: "#BAE6FD",
                      fontSize: 44,
                      fontWeight: 900,
                      letterSpacing: 2,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    MODE SENYAP
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 9. Sasaran HP Mama */}
      {shot === 9
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            const kena = t >= 40;
            const denyut = kena ? 1 + 0.05 * Math.sin((t - 40) / 2.5) : 1;
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala * denyut})`,
                }}
              >
                <div
                  style={{
                    border: `7px solid ${kena ? "#4ADE80" : "#FACC15"}`,
                    borderRadius: 22,
                    padding: "6px 26px 10px",
                    backgroundColor: "rgba(15, 23, 42, 0.88)",
                    textAlign: "center",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
                  }}
                >
                  <div
                    style={{
                      color: kena ? "#BBF7D0" : "#FDE68A",
                      fontSize: 24,
                      fontWeight: 900,
                      letterSpacing: 5,
                      marginRight: -5,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    {kena ? "SASARAN KENA!" : "SASARAN"}
                  </div>
                  <div
                    style={{
                      color: PUTIH,
                      fontSize: 48,
                      fontWeight: 900,
                      lineHeight: 1,
                      textShadow: "0 4px 0 rgba(0,0,0,0.55)",
                    }}
                  >
                    HP MAMA
                  </div>
                </div>
              </div>
            );
          })()
        : null}

      {/* 10-11. Face ID memindai */}
      {shot === 10 || (shot === 11 && t < 54)
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            const titik = ".".repeat(1 + (Math.floor(frame / 6) % 3));
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala})`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    border: "7px solid #38BDF8",
                    borderRadius: 22,
                    padding: "10px 26px 12px",
                    backgroundColor: "rgba(8, 25, 48, 0.88)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35), 0 0 24px rgba(56,189,248,0.3)",
                  }}
                >
                  <span
                    style={{
                      color: "#7DD3FC",
                      fontSize: 26,
                      fontWeight: 900,
                      letterSpacing: 2,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    FACE ID
                  </span>
                  <span
                    style={{
                      color: KUNING_HOODIE,
                      fontSize: 40,
                      fontWeight: 900,
                      letterSpacing: 1,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    {`MEMINDAI${titik}`}
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 11. Akses ditolak */}
      {shot === 11 && t >= 54
        ? (() => {
            const skala = 0.72 + 0.28 * pop(54);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${Math.sin((t - 54) / 3) * 1.4}deg)`,
                }}
              >
                <div
                  style={{
                    border: "7px solid #EF4444",
                    borderRadius: 22,
                    padding: "10px 28px 12px",
                    backgroundColor: "rgba(60, 10, 14, 0.92)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.4), 0 0 24px rgba(239,68,68,0.35)",
                  }}
                >
                  <span
                    style={{
                      color: "#FCA5A5",
                      fontSize: 46,
                      fontWeight: 900,
                      letterSpacing: 2,
                      textShadow: "0 3px 0 rgba(0,0,0,0.65)",
                    }}
                  >
                    AKSES DITOLAK
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 12. HP Icul hidup lagi 1% */}
      {shot === 12 && t >= 6
        ? (() => {
            const skala = 0.72 + 0.28 * pop(6);
            const nyala = frame % 16 < 10 ? 1 : 0.45;
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${Math.sin((t - 6) / 5) * 1.5}deg)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    border: "7px solid #EF4444",
                    borderRadius: 22,
                    padding: "8px 24px 10px",
                    backgroundColor: "rgba(15, 23, 42, 0.9)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.4)",
                  }}
                >
                  <span
                    style={{
                      color: "#FEE2E2",
                      fontSize: 26,
                      fontWeight: 900,
                      letterSpacing: 3,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    HP ICUL
                  </span>
                  <span
                    style={{
                      color: "#EF4444",
                      fontSize: 54,
                      fontWeight: 900,
                      lineHeight: 1,
                      opacity: nyala,
                      textShadow: "0 4px 0 #7F1D1D",
                    }}
                  >
                    1%
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 13. Stempel TAP SALAH */}
      {shot === 13 ? <StikerTapSalah t={t} mulai={48} frame={frame} /> : null}

      {/* 14. PESAN TERHAPUS */}
      {shot === 14
        ? (() => {
            const skala = 0.78 + 0.22 * pop(0);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 204,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${Math.sin(t / 6) * 1.5}deg)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    border: "7px solid #4ADE80",
                    borderRadius: 22,
                    padding: "10px 26px 12px",
                    backgroundColor: "rgba(8, 32, 22, 0.9)",
                    boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
                  }}
                >
                  <span
                    style={{
                      color: "#BBF7D0",
                      fontSize: 42,
                      fontWeight: 900,
                      letterSpacing: 1,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    PESAN TERHAPUS
                  </span>
                  <span
                    style={{
                      color: "#4ADE80",
                      fontSize: 46,
                      fontWeight: 900,
                      textShadow: "0 3px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    ✓
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 15. Stempel TAP SALAH berkedip */}
      {shot === 15 ? (
        <StikerTapSalah t={t} mulai={8} frame={frame} kedip />
      ) : null}

      {/* 16. KETAHUAN! — lampu nyala, Mama berdiri di belakang Icul */}
      {shot === 16
        ? (() => {
            if (t < 5) return null;
            const skala = 0.72 + 0.28 * pop(5);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 196,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${skala}) rotate(${2.5 + Math.sin(t / 4) * 1.6}deg)`,
                }}
              >
                <div
                  style={{
                    border: "7px solid #FDE047",
                    borderRadius: 22,
                    padding: "6px 24px 10px",
                    backgroundColor: "rgba(69, 10, 10, 0.92)",
                    boxShadow:
                      "0 8px 0 rgba(0,0,0,0.4), 0 0 26px rgba(239,68,68,0.35)",
                  }}
                >
                  <span
                    style={{
                      color: "#FDE047",
                      fontSize: 46,
                      fontWeight: 900,
                      letterSpacing: 1.5,
                      textShadow: "0 4px 0 rgba(0,0,0,0.6)",
                    }}
                  >
                    KETAHUAN!
                  </span>
                </div>
              </div>
            );
          })()
        : null}

      {/* 17. Status baca: DIBACA MAMA, lalu SEPI... saat hening */}
      {shot === 17
        ? (() => {
            if (t < 8) return null;
            const hening = t >= 154;
            const mulai = hening ? 154 : 8;
            const skala = 0.74 + 0.26 * pop(mulai);
            const titik = ".".repeat(1 + (Math.floor(frame / 6) % 3));
            return (
              <div
                style={{
                  position: "absolute",
                  top: 176,
                  right: 22,
                  transformOrigin: "100% 50%",
                  transform: `scale(${skala}) rotate(${(hening ? -2 : 2) + Math.sin(frame / 9) * 1.2}deg)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    border: `6px solid ${hening ? "#94A3B8" : "#F9A8D4"}`,
                    borderRadius: 20,
                    padding: "8px 18px 10px",
                    backgroundColor: hening
                      ? "rgba(15, 23, 42, 0.92)"
                      : "rgba(52, 14, 38, 0.92)",
                    boxShadow: "0 7px 0 rgba(0,0,0,0.38)",
                  }}
                >
                  <span
                    style={{
                      color: hening ? "#E2E8F0" : "#FBCFE8",
                      fontSize: 30,
                      fontWeight: 900,
                      letterSpacing: 1,
                      whiteSpace: "nowrap",
                      textShadow: "0 3px 0 rgba(0,0,0,0.55)",
                    }}
                  >
                    {hening ? `SEPI${titik}` : "DIBACA MAMA"}
                  </span>
                  {!hening ? (
                    <span
                      style={{
                        color: "#7DD3FC",
                        fontSize: 28,
                        fontWeight: 900,
                        textShadow: "0 3px 0 rgba(0,0,0,0.55)",
                      }}
                    >
                      ✓✓
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })()
        : null}

      {/* 19. EMOSI 0% — Icul datar, Mama mendidih */}
      {shot === 19
        ? (() => {
            const skala = 0.76 + 0.24 * pop(2);
            return (
              <div
                style={{
                  position: "absolute",
                  top: 190,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  opacity: jepit((t - 1) / 4),
                  transform: `scale(${skala}) rotate(${Math.sin(t / 6) * 1.2}deg)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    border: "6px solid #94A3B8",
                    borderRadius: 20,
                    padding: "8px 22px 10px",
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    boxShadow: "0 7px 0 rgba(0,0,0,0.38)",
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: "#94A3B8",
                    }}
                  />
                  <span
                    style={{
                      color: "#E2E8F0",
                      fontSize: 34,
                      fontWeight: 900,
                      letterSpacing: 1.5,
                      textShadow: "0 3px 0 rgba(0,0,0,0.55)",
                    }}
                  >
                    EMOSI 0%
                  </span>
                </div>
              </div>
            );
          })()
        : null}
    </>
  );
};

export type HudSvgProps = {
  shot: number;
  t: number;
  durasi: number;
  frame: number;
};

/** Elemen SVG HUD di luar kamera (panah penunjuk kontak MAMA). */
export const HudSvg: React.FC<HudSvgProps> = ({ shot, t, frame }) => {
  return (
    <g>
      {shot === 4 && t >= 44
        ? (() => {
            const muncul = jepit((t - 44) / 6);
            const geser = Math.sin(frame / 4) * 7;
            return (
              <g opacity={muncul} transform={`translate(${geser}, 0)`}>
                <path
                  d="M 800 372 L 606 372 M 642 346 L 606 372 L 642 398"
                  fill="none"
                  stroke={KUNING_HOODIE}
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                />
              </g>
            );
          })()
        : null}
    </g>
  );
};
