// Estrutura de um roteiro. Cada arquivo em roteiros/*.json segue este formato.
// Em qualquer texto, palavras entre *asteriscos* aparecem destacadas na cor de destaque.

// Campos que qualquer cena aceita
type CenaBase = {
  duracao?: number;
  // Cor de fundo só desta cena (ex.: "#5c0a16", o bordô dos stories, para cenas mais sóbrias)
  fundo?: string;
};

export type Cena = CenaBase &
  (
    | { tipo: "gancho"; texto: string }
    | { tipo: "texto"; titulo?: string; texto: string }
    | { tipo: "numero"; numero: string; legenda: string }
    | { tipo: "lista"; titulo: string; itens: string[] }
    | { tipo: "foto"; arquivo: string; legenda?: string }
    | { tipo: "cta"; texto: string; acao?: string }
  );

export type Roteiro = {
  titulo: string;
  perfil: string;
  // "obuntu" aplica a identidade visual dos stories do projeto (fontes, gaivotas, arame farpado)
  estilo?: "obuntu";
  cores?: { fundo?: string; fundo2?: string; destaque?: string; texto?: string };
  // Imagem opcional dentro de public/ exibida no topo, ao lado do perfil (ex.: "logo-obuntu-circulo.png")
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
  foto: 4,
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
