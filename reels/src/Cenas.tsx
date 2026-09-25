import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TextoAnimado } from "./TextoAnimado";
import type { Cena, Cores } from "./tipos";

// Moldura comum: margens seguras do Reels (evita a área dos botões e da legenda do Instagram)
// e saída suave no fim de cada cena.
const Moldura: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const saida = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        padding: "260px 90px 420px",
        justifyContent: "center",
        alignItems: "center",
        gap: 50,
        opacity: saida,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string; cores: Cores }> = ({ texto, cores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16 } });
  return (
    <div
      style={{
        fontSize: 46,
        fontWeight: 800,
        letterSpacing: 4,
        textTransform: "uppercase",
        color: cores.fundo2,
        background: cores.destaque,
        padding: "14px 30px",
        borderRadius: 14,
        textAlign: "center",
        transform: `scale(${s})`,
      }}
    >
      {texto}
    </div>
  );
};

const Gancho: React.FC<{ texto: string; cores: Cores }> = ({ texto, cores }) => {
  const frame = useCurrentFrame();
  // Leve "pulsar" para prender o olhar nos primeiros segundos
  const zoom = interpolate(frame, [0, 90], [1, 1.06], { extrapolateRight: "clamp" });
  return (
    <Moldura>
      <div style={{ transform: `scale(${zoom})` }}>
        <TextoAnimado texto={texto} cores={cores} tamanho={104} peso={900} framesPorPalavra={2} />
      </div>
    </Moldura>
  );
};

const Numero: React.FC<{ numero: string; legenda: string; cores: Cores }> = ({ numero, legenda, cores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 120 } });
  return (
    <Moldura>
      <div
        style={{
          fontSize: 170,
          fontWeight: 900,
          color: cores.destaque,
          textAlign: "center",
          lineHeight: 1,
          transform: `scale(${s})`,
        }}
      >
        {numero}
      </div>
      <TextoAnimado texto={legenda} cores={cores} tamanho={60} peso={700} inicio={12} />
    </Moldura>
  );
};

const Lista: React.FC<{ titulo: string; itens: string[]; cores: Cores }> = ({ titulo, itens, cores }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // Distribui a entrada dos itens pela primeira metade da cena
  const intervalo = Math.max(8, Math.floor((durationInFrames * 0.5) / Math.max(itens.length, 1)));
  return (
    <Moldura>
      <Titulo texto={titulo} cores={cores} />
      <div style={{ display: "flex", flexDirection: "column", gap: 34, width: "100%" }}>
        {itens.map((item, i) => {
          const s = spring({ frame: frame - 10 - i * intervalo, fps, config: { damping: 14 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 28,
                fontSize: 54,
                fontWeight: 700,
                color: cores.texto,
                opacity: s,
                transform: `translateX(${interpolate(s, [0, 1], [-80, 0])}px)`,
              }}
            >
              <span
                style={{
                  flex: "0 0 auto",
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  background: cores.destaque,
                  color: cores.fundo2,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </span>
              <span>{item}</span>
            </div>
          );
        })}
      </div>
    </Moldura>
  );
};

const Cta: React.FC<{ texto: string; acao?: string; cores: Cores }> = ({ texto, acao, cores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 20, fps, config: { damping: 9 } });
  return (
    <Moldura>
      <TextoAnimado texto={texto} cores={cores} tamanho={84} peso={900} />
      {acao ? (
        <div
          style={{
            marginTop: 30,
            fontSize: 52,
            fontWeight: 800,
            color: cores.fundo2,
            background: cores.destaque,
            padding: "24px 56px",
            borderRadius: 999,
            transform: `scale(${s})`,
          }}
        >
          {acao}
        </div>
      ) : null}
    </Moldura>
  );
};

export const CenaView: React.FC<{ cena: Cena; cores: Cores }> = ({ cena, cores }) => {
  switch (cena.tipo) {
    case "gancho":
      return <Gancho texto={cena.texto} cores={cores} />;
    case "texto":
      return (
        <Moldura>
          {cena.titulo ? <Titulo texto={cena.titulo} cores={cores} /> : null}
          <TextoAnimado texto={cena.texto} cores={cores} tamanho={72} inicio={cena.titulo ? 8 : 0} />
        </Moldura>
      );
    case "numero":
      return <Numero numero={cena.numero} legenda={cena.legenda} cores={cores} />;
    case "lista":
      return <Lista titulo={cena.titulo} itens={cena.itens} cores={cores} />;
    case "cta":
      return <Cta texto={cena.texto} acao={cena.acao} cores={cores} />;
  }
};
