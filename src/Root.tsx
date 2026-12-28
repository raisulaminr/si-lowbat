import React from "react";
import { Composition, Still } from "remotion";
import { Adegan, durasiEp01, fpsEp01 } from "./episodes/ep01/Adegan";
import { DURASI_PENUTUP, Sampul } from "./episodes/ep01/Sampul";
import {
  Adegan as AdeganEp02,
  durasiEp02,
  fpsEp02,
} from "./episodes/ep02/Adegan";
import {
  DURASI_PENUTUP as DURASI_PENUTUP_EP02,
  Sampul as SampulEp02,
} from "./episodes/ep02/Sampul";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ep01"
        component={Adegan}
        durationInFrames={durasiEp01 + DURASI_PENUTUP}
        fps={fpsEp01}
        width={1080}
        height={1920}
      />
      <Composition
        id="ep02"
        component={AdeganEp02}
        durationInFrames={durasiEp02 + DURASI_PENUTUP_EP02}
        fps={fpsEp02}
        width={1080}
        height={1920}
      />
      <Still
        id="sampul-ep01"
        component={Sampul}
        width={1080}
        height={1920}
      />
      <Still
        id="sampul-ep02"
        component={SampulEp02}
        width={1080}
        height={1920}
      />
    </>
  );
};
