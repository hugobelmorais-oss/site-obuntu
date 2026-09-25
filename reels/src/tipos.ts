// Estrutura de um roteiro. Cada arquivo em roteiros/*.json segue este formato.
// Em qualquer texto, palavras entre *asteriscos* aparecem destacadas na cor de destaque.

export type Cena =
  | { tipo: "gancho"; texto: string; duracao?: number }
  | { tipo: "texto"; titulo?: string; texto: string; duracao?: number }
  | { tipo: "numero"; numero: string; legenda: string; duracao?: number }
  | { tipo: "lista"; titulo: string; itens: string[]; duracao?: number }
  | { tipo: "cta"; texto: string; acao?: string; duracao?: number };

export type Roteiro = {
  titulo: string;
  perfil: string;
  cores?: { fundo?: string; fundo2?: string; destaque?: string; texto?: string };
  // Imagem opcional dentro de public/ exibida no topo, ao lado do perfil (ex.: "logo-obuntu.svg")
  logo?: string;
  // Arquivo de áudio opcional dentro de public/ (ex.: "musica.mp3")
  musica?: string;
  cenas: Cena[];
};

export const FPS = 30;

// Duração padrão (em segundos) de cada tipo de cena, quando não informada
const DURACAO_PADRAO: Record<Cena["tipo"], number> = {
  gancho: 3,
  texto: 5,
  numero: 4,
  lista: 6,
  cta: 4,
};

export const duracaoEmFrames = (cena: Cena) =>
  Math.round((cena.duracao ?? DURACAO_PADRAO[cena.tipo]) * FPS);

export const coresDoRoteiro = (r: Roteiro) => ({
  fundo: r.cores?.fundo ?? "#0b3d3a",
  fundo2: r.cores?.fundo2 ?? "#06201f",
  destaque: r.cores?.destaque ?? "#f5b700",
  texto: r.cores?.texto ?? "#ffffff",
});

export type Cores = ReturnType<typeof coresDoRoteiro>;
