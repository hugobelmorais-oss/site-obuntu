import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Series,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
// Fonte embutida no projeto (funciona sem internet)
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { CenaView } from "./Cenas";
import { coresDoRoteiro, duracaoEmFrames, type Cores, type Roteiro } from "./tipos";

const fontFamily = "Montserrat, sans-serif";

// Fundo em gradiente com formas se movendo devagar: evita a sensação de "slide parado".
const Fundo: React.FC<{ cores: Cores }> = ({ cores }) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 60) * 120;
  const b = Math.cos(frame / 75) * 140;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${cores.fundo} 0%, ${cores.fundo2} 100%)` }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: cores.destaque,
          opacity: 0.1,
          filter: "blur(120px)",
          left: -250 + a,
          top: 150 + b,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: cores.destaque,
          opacity: 0.08,
          filter: "blur(120px)",
          right: -200 - b,
          bottom: 250 + a,
        }}
      />
    </AbsoluteFill>
  );
};

// Barra de progresso no topo: sinaliza que o vídeo é curto e ajuda na retenção.
const Progresso: React.FC<{ cores: Cores }> = ({ cores }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 100]);
  return (
    <div style={{ position: "absolute", top: 70, left: 90, right: 90, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.2)" }}>
      <div style={{ width: `${p}%`, height: "100%", borderRadius: 5, background: cores.destaque }} />
    </div>
  );
};

// Música de fundo com entrada e saída suaves (fade)
const Trilha: React.FC<{ arquivo: string }> = ({ arquivo }) => {
  const { durationInFrames, fps } = useVideoConfig();
  return (
    <Audio
      src={staticFile(arquivo)}
      volume={(f) =>
        interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 0.35, 0.35, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};

export const Reel: React.FC<Roteiro> = (roteiro) => {
  const cores = coresDoRoteiro(roteiro);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Fundo cores={cores} />
      <Series>
        {roteiro.cenas.map((cena, i) => (
          <Series.Sequence key={i} durationInFrames={duracaoEmFrames(cena)}>
            <CenaView cena={cena} cores={cores} />
          </Series.Sequence>
        ))}
      </Series>
      <Progresso cores={cores} />
      <div
        style={{
          position: "absolute",
          top: 110,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 20,
          fontSize: 38,
          fontWeight: 700,
          color: cores.texto,
        }}
      >
        {roteiro.logo ? (
          <Img
            src={staticFile(roteiro.logo)}
            style={{ height: 110, borderRadius: 18, background: "#ffffff", padding: 6 }}
          />
        ) : null}
        <span style={{ opacity: 0.8 }}>{roteiro.perfil}</span>
      </div>
      {roteiro.musica ? <Trilha arquivo={roteiro.musica} /> : null}
    </AbsoluteFill>
  );
};
