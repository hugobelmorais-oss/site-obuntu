import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Filete } from "./Decoracoes";
import { useEstilo } from "./Estilo";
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
        padding: "300px 90px 420px",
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
  const estilo = useEstilo();
  const s = spring({ frame, fps, config: { damping: 16 } });
  if (estilo.obuntu) {
    // Como nos stories: título em Bebas Neue entre dois filetes
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: s }}>
        <div style={{ transform: `scaleX(${s})` }}>
          <Filete cor={cores.texto} />
        </div>
        <div
          style={{
            fontFamily: estilo.fonteTitulo,
            fontSize: 96,
            lineHeight: 1,
            letterSpacing: 2,
            color: cores.texto,
            textAlign: "center",
            textTransform: "uppercase",
          }}
        >
          {texto}
        </div>
        <div style={{ transform: `scaleX(${s})` }}>
          <Filete cor={cores.texto} />
        </div>
      </div>
    );
  }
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
  const estilo = useEstilo();
  // Leve "pulsar" para prender o olhar nos primeiros segundos
  const zoom = interpolate(frame, [0, 90], [1, 1.06], { extrapolateRight: "clamp" });
  return (
    <Moldura>
      <div style={{ transform: `scale(${zoom})`, textTransform: estilo.obuntu ? "uppercase" : undefined }}>
        <TextoAnimado
          texto={texto}
          cores={cores}
          tamanho={104 * estilo.escalaTitulo}
          peso={estilo.obuntu ? 400 : 900}
          fonte={estilo.fonteTitulo}
          framesPorPalavra={2}
        />
      </div>
    </Moldura>
  );
};

const Numero: React.FC<{ numero: string; legenda: string; cores: Cores }> = ({ numero, legenda, cores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const estilo = useEstilo();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 120 } });
  return (
    <Moldura>
      <div
        style={{
          fontFamily: estilo.fonteTitulo,
          fontSize: 170 * estilo.escalaTitulo,
          fontWeight: estilo.obuntu ? 400 : 900,
          color: cores.destaque,
          textAlign: "center",
          lineHeight: 1,
          transform: `scale(${s})`,
        }}
      >
        {numero}
      </div>
      <TextoAnimado texto={legenda} cores={cores} tamanho={60} peso={700} inicio={12} fonte={estilo.fonteTexto} />
    </Moldura>
  );
};

const Lista: React.FC<{ titulo: string; itens: string[]; cores: Cores }> = ({ titulo, itens, cores }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const estilo = useEstilo();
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
                fontFamily: estilo.fonteTexto,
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

// Foto em moldura branca arredondada com sombra deslocada (como nos stories), com zoom lento
const Foto: React.FC<{ arquivo: string; legenda?: string; cores: Cores }> = ({ arquivo, legenda, cores }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const estilo = useEstilo();
  const entrada = spring({ frame, fps, config: { damping: 15 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  return (
    <Moldura>
      <div
        style={{
          position: "relative",
          width: 820,
          height: legenda ? 820 : 960,
          transform: `translateY(${interpolate(entrada, [0, 1], [60, 0])}px) rotate(${interpolate(entrada, [0, 1], [-4, -1.5])}deg)`,
          opacity: entrada,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: "translate(26px, 26px)", borderRadius: 44, background: cores.fundo2 }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "#ffffff", padding: 18 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 30, overflow: "hidden" }}>
            <Img
              src={staticFile(arquivo)}
              style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
            />
          </div>
        </div>
      </div>
      {legenda ? (
        <TextoAnimado texto={legenda} cores={cores} tamanho={56} peso={700} inicio={10} fonte={estilo.fonteTexto} />
      ) : null}
    </Moldura>
  );
};

const Cta: React.FC<{ texto: string; acao?: string; cores: Cores }> = ({ texto, acao, cores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const estilo = useEstilo();
  const s = spring({ frame: frame - 20, fps, config: { damping: 9 } });
  return (
    <Moldura>
      <div style={{ textTransform: estilo.obuntu ? "uppercase" : undefined }}>
        <TextoAnimado
          texto={texto}
          cores={cores}
          tamanho={84 * estilo.escalaTitulo}
          peso={estilo.obuntu ? 400 : 900}
          fonte={estilo.fonteTitulo}
        />
      </div>
      {acao ? (
        <div
          style={{
            marginTop: 30,
            fontFamily: estilo.fonteTexto,
            fontSize: 52,
            fontWeight: 800,
            color: cores.fundo2,
            background: estilo.obuntu ? "#ffffff" : cores.destaque,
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
  const estilo = useEstilo();
  switch (cena.tipo) {
    case "gancho":
      return <Gancho texto={cena.texto} cores={cores} />;
    case "texto":
      return (
        <Moldura>
          {cena.titulo ? <Titulo texto={cena.titulo} cores={cores} /> : null}
          <TextoAnimado
            texto={cena.texto}
            cores={cores}
            tamanho={estilo.obuntu ? 66 : 72}
            inicio={cena.titulo ? 8 : 0}
            fonte={estilo.fonteTexto}
          />
        </Moldura>
      );
    case "numero":
      return <Numero numero={cena.numero} legenda={cena.legenda} cores={cores} />;
    case "lista":
      return <Lista titulo={cena.titulo} itens={cena.itens} cores={cores} />;
    case "foto":
      return <Foto arquivo={cena.arquivo} legenda={cena.legenda} cores={cores} />;
    case "cta":
      return <Cta texto={cena.texto} acao={cena.acao} cores={cores} />;
  }
};
