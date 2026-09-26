import { createContext, useContext } from "react";
// Fontes embutidas no projeto (funcionam sem internet)
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/open-sans/700.css";
import "@fontsource/open-sans/800.css";

export type Estilo = {
  obuntu: boolean;
  // Fonte dos títulos, ganchos e números
  fonteTitulo: string;
  // Fonte dos textos corridos
  fonteTexto: string;
  // A fonte de títulos do OBUNTU (Bebas Neue) é condensada e só tem maiúsculas: precisa de tamanhos maiores
  escalaTitulo: number;
};

const PADRAO: Estilo = {
  obuntu: false,
  fonteTitulo: "Montserrat, sans-serif",
  fonteTexto: "Montserrat, sans-serif",
  escalaTitulo: 1,
};

// Identidade visual dos stories do OBUNTU
const OBUNTU: Estilo = {
  obuntu: true,
  fonteTitulo: "'Bebas Neue', sans-serif",
  fonteTexto: "'Open Sans', sans-serif",
  escalaTitulo: 1.4,
};

export const estiloDoRoteiro = (estilo?: string): Estilo => (estilo === "obuntu" ? OBUNTU : PADRAO);

export const EstiloContext = createContext<Estilo>(PADRAO);
export const useEstilo = () => useContext(EstiloContext);
