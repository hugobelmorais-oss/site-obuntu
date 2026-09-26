# Reels do OBUNTU

Pasta de produção de vídeos curtos para o Instagram do projeto (**@obuntu.ufpb**).
A pauta com ideias de vídeos está em [`IDEIAS.md`](IDEIAS.md), e o guia visual extraído dos stories
em [`IDENTIDADE-VISUAL.md`](IDENTIDADE-VISUAL.md).

> Esta pasta não aparece na navegação do site. Como o repositório é público, os roteiros ficam visíveis no GitHub.

Template que transforma um **roteiro em texto (JSON)** num **vídeo vertical pronto para o Instagram**
(1080×1920, 30 fps, MP4), com texto animado palavra por palavra, destaques coloridos,
barra de progresso e fundo em movimento. Feito com [Remotion](https://www.remotion.dev).

Roteiros prontos em `roteiros/`:
- `01-simposio-5-anos`, `02-porto-do-capim`, `03-sentipensar`: vídeos do OBUNTU, com o logo do projeto
- `10-minicurso-pesquisa-empirica`: a partir dos slides do minicurso "Pesquisa empírica em/no Direito" (com trilha de teste)
- `11-quilombos-pesqueiros`: comunidades pesqueiras que se autorreconhecem como quilombo
- `00-modelo-em-branco`: modelo para copiar

Os vídeos gerados ficam em `out/` e não vão para o repositório (arquivos pesados).
Guarde os MP4 finais numa pasta do Google Drive.

## 1. Instalar (uma vez)

Precisa do [Node.js](https://nodejs.org) 18 ou mais recente.

```bash
cd reels
npm install
```

## 2. Escrever um roteiro

Copie `roteiros/00-modelo-em-branco.json`, renomeie (ex.: `03-meu-tema.json`) e edite.
Palavras entre `*asteriscos*` aparecem na cor de destaque.

| Tipo de cena | Campos | Uso |
|---|---|---|
| `gancho` | `texto` | Primeiros 3 s: pergunta ou afirmação que prende |
| `texto` | `titulo` (opcional), `texto` | Uma ideia por cena |
| `numero` | `numero`, `legenda` | Um dado de impacto |
| `lista` | `titulo`, `itens` | Até 4 ou 5 itens curtos |
| `foto` | `arquivo`, `legenda` (opcional) | Foto em moldura branca, com zoom lento |
| `cta` | `texto`, `acao` (opcional) | Chamada final: seguir, salvar, comentar |

Todas aceitam `duracao` (em segundos) e `fundo` (cor de fundo só daquela cena, ex.: `"#5c0a16"`).
Com `"estilo": "obuntu"`, o vídeo usa a identidade dos stories: fontes Bebas Neue e Open Sans, gaivotas e arame farpado.
Também dá para mudar `cores`, o `perfil` (@ que aparece no topo)
e o `logo` (imagem em `public/`, ex.: `"logo": "logo-obuntu-circulo.png"`).

### Fotos

Salve as fotos em `public/fotos/` e use `"arquivo": "fotos/nome.jpg"` na cena. **Essa pasta não vai para o
repositório**, porque ele é público e as fotos mostram pessoas e comunidades. Guarde as fotos no Drive do projeto
e copie para `public/fotos/` no computador onde for gerar os vídeos. Se faltar alguma, o `npm run render` avisa.

### Música

- **Recomendado para alcance:** gere o vídeo **sem música** e, na hora de postar, escolha um áudio em alta
  na biblioteca do próprio Instagram. Músicas comerciais embutidas no arquivo costumam ser silenciadas ou bloqueadas
  por direitos autorais, e o áudio da biblioteca conta a favor no algoritmo.
- **Trilha própria:** salve o áudio (livre de direitos) em `public/` e informe `"musica": "arquivo.mp3"` no roteiro.
  A música entra e sai com fade automaticamente.
- **Trilha de teste:** `"musica": "trilha-teste.wav"` usa uma batida lo-fi original, gerada automaticamente
  por `scripts/gerar-trilha.py` na primeira renderização.

**Dica:** peça ao Claude Code: *"Leia o artigo X e escreva 3 roteiros neste formato, em roteiros/"*.

## 3. Ver e ajustar ao vivo

```bash
npm run studio
```

Abre um editor no navegador para ver o vídeo e mudar os textos em tempo real.

## 4. Gerar os vídeos

```bash
npm run render          # todos os roteiros
npm run render -- 03    # só os que têm "03" no nome
```

Os MP4 ficam em `out/`. É só mandar para o celular e postar como Reels.

## Observações

- As margens do texto já deixam livres as áreas onde o Instagram põe botões e legenda.
- Licença do Remotion: gratuita para uso individual, organizações sem fins lucrativos
  e empresas com até 3 pessoas. Confira em <https://www.remotion.dev/license> se for usar institucionalmente.
