import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Cores } from "./tipos";

// Mostra o texto palavra por palavra, no estilo das legendas de Reels.
// Trechos entre *asteriscos* ficam na cor de destaque.
export const TextoAnimado: React.FC<{
  texto: string;
  cores: Cores;
  tamanho: number;
  peso?: number;
  inicio?: number;
  framesPorPalavra?: number;
  fonte?: string;
}> = ({ texto, cores, tamanho, peso = 800, inicio = 0, framesPorPalavra = 3, fonte }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let destacado = false;
  const palavras = texto.split(/\s+/).filter(Boolean).map((bruta) => {
    if (bruta.startsWith("*")) destacado = true;
    const atual = destacado;
    // Pontuação depois do asterisco de fechamento fica na cor normal: "*terra*,"
    const [, corpo, fecha, resto] = bruta.match(/^(.*?)(\*?)([.,;:!?)"”]*)$/) ?? [, bruta, "", ""];
    if (fecha) destacado = false;
    return { palavra: corpo.replace(/\*/g, ""), destaque: atual, resto: fecha ? resto : "", extra: fecha ? "" : resto };
  });

  return (
    <div
      style={{
        fontFamily: fonte,
        fontSize: tamanho,
        fontWeight: peso,
        lineHeight: 1.18,
        color: cores.texto,
        textAlign: "center",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: `0 ${tamanho * 0.28}px`,
      }}
    >
      {palavras.map(({ palavra, destaque, resto, extra }, i) => {
        const entrada = spring({
          frame: frame - inicio - i * framesPorPalavra,
          fps,
          config: { damping: 14, stiffness: 180 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: interpolate(entrada, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(entrada, [0, 1], [30, 0])}px) scale(${interpolate(entrada, [0, 1], [0.85, 1])})`,
              color: destaque ? cores.destaque : cores.texto,
            }}
          >
            {palavra}
            {extra}
            {resto ? <span style={{ color: cores.texto }}>{resto}</span> : null}
          </span>
        );
      })}
    </div>
  );
};
