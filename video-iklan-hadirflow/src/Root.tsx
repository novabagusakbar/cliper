import React from "react";
import { Composition } from "remotion";
import { HadirFlowIklan } from "./Video";
import { FPS, TOTAL_FRAMES, WIDTH, HEIGHT } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="HadirFlowIklan"
    component={HadirFlowIklan}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
