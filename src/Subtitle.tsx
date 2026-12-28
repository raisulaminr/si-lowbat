import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/** Satu baris naskah: [waktu mulai (detik), waktu selesai (detik), teks]. */
export type BarisNaskah = [number, number, string];

export type SubtitleProps = {
  naskah: BarisNaskah[];
};

type Kata = {
  teks: string;
  bintang: boolean;
};

type Potongan = {
  mulai: number;
  selesai: number;
  kata: Kata[];
};

const MAKS_KATA = 4;
const WARNA_BINTANG = "#FACC15";

const uraiKata = (kalimat: string): Kata[] =>
  kalimat
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((kata) => ({
      // Tanda bintang hanya penanda warna, tidak ikut ditampilkan.
      teks: kata.replace(/\*/g, ""),
      bintang: /\*[^*]+\*/.test(kata),
    }));

/**
 * Memecah tiap baris naskah menjadi potongan maksimal 4 kata.
 * Durasi tiap potongan dibagi sebanding dengan jumlah katanya.
 */
const pecahNaskah = (naskah: BarisNaskah[]): Potongan[] => {
  const hasil: Potongan[] = [];

  for (const [mulai, selesai, teks] of naskah) {
    const kata = uraiKata(teks);
    const durasi = selesai - mulai;

    if (kata.length === 0 || durasi <= 0) continue;

    const jumlahPotongan = Math.ceil(kata.length / MAKS_KATA);
    const dasar = Math.floor(kata.length / jumlahPotongan);
    const sisa = kata.length % jumlahPotongan;
    let indeks = 0;

    for (let p = 0; p < jumlahPotongan; p++) {
      const jumlah = dasar + (p < sisa ? 1 : 0);
      const awalKata = indeks;
      const bagian = kata.slice(indeks, indeks + jumlah);
      indeks += jumlah;

      hasil.push({
        mulai: mulai + (durasi * awalKata) / kata.length,
        selesai: mulai + (durasi * indeks) / kata.length,
        kata: bagian,
      });
    }
  }

  return hasil;
};

export const Subtitle: React.FC<SubtitleProps> = ({ naskah }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const detik = frame / fps;

  const potongan = useMemo(() => pecahNaskah(naskah), [naskah]);
  // Bila ada dua baris yang bertumpuk, utamakan baris yang paling baru mulai.
  const aktif = potongan.reduce<Potongan | undefined>((pilihan, p) => {
    if (detik < p.mulai || detik >= p.selesai) return pilihan;
    if (!pilihan || p.mulai > pilihan.mulai) return p;
    return pilihan;
  }, undefined);

  if (!aktif) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 1380,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        paddingLeft: 48,
        paddingRight: 48,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 984,
          color: "#FFFFFF",
          fontFamily:
            "'Arial Black', 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif",
          fontSize: 68,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: "center",
          textShadow:
            "0 4px 0 #000000, 3px 3px 0 #000000, -3px 3px 0 #000000, 0 0 16px rgba(0, 0, 0, 0.9)",
        }}
      >
        {aktif.kata.map((kata, i) => (
          <React.Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              style={{
                color: kata.bintang ? WARNA_BINTANG : "#FFFFFF",
              }}
            >
              {kata.teks}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
