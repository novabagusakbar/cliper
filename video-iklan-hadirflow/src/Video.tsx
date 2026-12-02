import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile } from "remotion";
import "./theme";
import { SceneTransitions, SceneWrap } from "./components/Transition";
import { Subtitles } from "./components/Subtitles";
import { Disclaimer } from "./components/Disclaimer";
import { Scene1Masalah } from "./scenes/Scene1Masalah";
import { Scene2HadirFlow } from "./scenes/Scene2HadirFlow";
import { Scene3Fitur } from "./scenes/Scene3Fitur";
import { Scene4Transformasi } from "./scenes/Scene4Transformasi";
import { Scene5CTA } from "./scenes/Scene5CTA";
import { SCENES, TOTAL_FRAMES, VO } from "./timeline";
import { C } from "./theme";

const KOMPONEN = [Scene1Masalah, Scene2HadirFlow, Scene3Fitur, Scene4Transformasi, Scene5CTA];

/** Ducking: musik turun saat narasi berbicara supaya suara tetap jelas. */
const MUSIK_PENUH = 0.62;
const MUSIK_BAWAH = 0.2;
const volumeMusik = (f: number) => {
  let d = Infinity;
  for (const v of VO) {
    if (f >= v.from && f <= v.from + v.frames) return MUSIK_BAWAH;
    d = Math.min(d, Math.abs(f - v.from), Math.abs(f - (v.from + v.frames)));
  }
  return interpolate(d, [0, 12], [MUSIK_BAWAH, MUSIK_PENUH], { extrapolateRight: "clamp" });
};

export const HadirFlowIklan: React.FC = () => (
  <AbsoluteFill style={{ background: C.bgDeep }}>
    {SCENES.map((s, i) => {
      const Comp = KOMPONEN[i];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={`Scene ${s.id} - ${s.nama}`}>
          <SceneWrap dur={s.dur} enter={i > 0} exit={i < SCENES.length - 1}>
            <Comp />
          </SceneWrap>
        </Sequence>
      );
    })}
    <SceneTransitions />
    <Disclaimer />
    <Subtitles />

    {/* Audio: musik (ducking), efek suara, voice over */}
    <Html5Audio src={staticFile("audio/musik.wav")} volume={volumeMusik} />
    <Html5Audio src={staticFile("audio/sfx.wav")} volume={0.8} />
    {VO.map((v) => (
      <Sequence key={v.id} from={v.from} durationInFrames={Math.min(v.frames, TOTAL_FRAMES - v.from)} name={`VO ${v.id}`}>
        <Html5Audio src={staticFile(`audio/vo/${v.id}.wav`)} volume={1} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
