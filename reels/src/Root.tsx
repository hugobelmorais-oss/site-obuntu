import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { FPS, duracaoEmFrames, type Roteiro } from "./tipos";
import exemplo from "../roteiros/01-simposio-5-anos.json";

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={1}
    defaultProps={exemplo as Roteiro}
    // A duração do vídeo é a soma das durações das cenas do roteiro
    calculateMetadata={({ props }) => ({
      durationInFrames: props.cenas.reduce((total, cena) => total + duracaoEmFrames(cena), 0),
    })}
  />
);
