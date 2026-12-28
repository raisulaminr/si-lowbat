import React from "react";
import { Img, staticFile } from "remotion";

/** Watermark logo studio: bulat, 100px, opacity 0.7, di kiri atas. */
export const Watermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 160,
        width: 100,
        height: 100,
        borderRadius: "50%",
        overflow: "hidden",
        opacity: 0.7,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile("logo-studio.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      />
    </div>
  );
};
