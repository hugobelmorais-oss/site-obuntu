import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

// Elementos gráficos dos stories do OBUNTU, redesenhados em vetor:
// o bando de gaivotas no canto superior e o arame farpado no canto inferior.
// Juntos, repetem a ideia do logo (liberdade que atravessa a cerca).

// Silhueta de uma gaivota em voo (asas em "M")
const GAIVOTA = "M0 14 C8 2 18 0 26 12 C34 0 44 2 52 14 C44 8 34 8 26 18 C18 8 8 8 0 14 Z";

const BANDO = [
  { x: 150, y: 60, s: 1.6 },
  { x: 250, y: 20, s: 1.2 },
  { x: 60, y: 130, s: 1.0 },
  { x: 200, y: 150, s: 1.4 },
  { x: 300, y: 110, s: 0.8 },
  { x: 110, y: 230, s: 0.9 },
  { x: 250, y: 250, s: 1.1 },
];

export const Gaivotas: React.FC<{ cor: string }> = ({ cor }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={540} height={445} viewBox="0 0 400 330" style={{ position: "absolute", top: 170, right: 10, opacity: 0.9 }}>
      {BANDO.map((g, i) => {
        // Cada gaivota oscila e bate as asas num ritmo próprio
        const dy = Math.sin(frame / 18 + i * 1.7) * 8;
        const dx = Math.cos(frame / 25 + i) * 6;
        const asa = 0.75 + 0.25 * Math.abs(Math.sin(frame / 7 + i));
        return (
          <path
            key={i}
            d={GAIVOTA}
            fill={cor}
            transform={`translate(${g.x + dx} ${g.y + dy}) scale(${g.s} ${g.s * asa}) rotate(-12 26 10)`}
          />
        );
      })}
    </svg>
  );
};

// Um fio trançado com farpas em "X" a cada intervalo
const Fio: React.FC<{ comprimento: number; cor: string; progresso: number }> = ({ comprimento, cor, progresso }) => {
  const passo = 70;
  const onda = (fase: number) => {
    let d = `M0 ${Math.sin(fase) * 6}`;
    for (let x = 10; x <= comprimento; x += 10) d += ` L${x} ${Math.sin(x / 22 + fase) * 6}`;
    return d;
  };
  const visivel = comprimento * progresso;
  return (
    <g>
      <path d={onda(0)} stroke={cor} strokeWidth={4} fill="none" strokeDasharray={comprimento * 1.2} strokeDashoffset={comprimento * 1.2 - visivel * 1.2} />
      <path d={onda(Math.PI)} stroke={cor} strokeWidth={4} fill="none" strokeDasharray={comprimento * 1.2} strokeDashoffset={comprimento * 1.2 - visivel * 1.2} />
      {Array.from({ length: Math.floor(comprimento / passo) }, (_, i) => {
        const x = passo / 2 + i * passo;
        if (x > visivel) return null;
        return (
          <g key={i} transform={`translate(${x} 0)`} stroke={cor} strokeWidth={4} strokeLinecap="round">
            <line x1={-14} y1={-16} x2={14} y2={16} />
            <line x1={14} y1={-16} x2={-14} y2={16} />
          </g>
        );
      })}
    </g>
  );
};

export const ArameFarpado: React.FC<{ cor: string }> = ({ cor }) => {
  const frame = useCurrentFrame();
  // O arame "se desenha" no primeiro segundo do vídeo
  const progresso = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={700} height={700} viewBox="0 0 700 700" style={{ position: "absolute", left: -60, bottom: -80, opacity: 0.85 }}>
      <g transform="translate(0 260) rotate(38)">
        <Fio comprimento={620} cor={cor} progresso={progresso} />
      </g>
      <g transform="translate(-40 400) rotate(38)">
        <Fio comprimento={560} cor={cor} progresso={progresso} />
      </g>
    </svg>
  );
};

// Filete horizontal fino, usado acima e abaixo dos títulos (como nos stories)
export const Filete: React.FC<{ cor: string; largura?: number }> = ({ cor, largura = 360 }) => (
  <div style={{ width: largura, height: 4, background: cor, position: "relative" }}>
    <div style={{ position: "absolute", left: 0, top: -6, width: 4, height: 16, background: cor }} />
    <div style={{ position: "absolute", right: 0, top: -6, width: 4, height: 16, background: cor }} />
  </div>
);
