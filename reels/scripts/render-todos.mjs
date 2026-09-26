// Gera um MP4 para cada roteiro em roteiros/*.json, salvando em out/.
// Uso: npm run render            (todos)
//      npm run render -- 01      (só os roteiros cujo nome contém "01")
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const filtro = process.argv[2] ?? "";
const roteiros = readdirSync("roteiros").filter((f) => f.endsWith(".json") && f.includes(filtro));
if (roteiros.length === 0) {
  console.error(`Nenhum roteiro encontrado em roteiros/ com "${filtro}".`);
  process.exit(1);
}
mkdirSync("out", { recursive: true });

// Em ambientes sem o navegador do Remotion, usa o Chromium indicado em CHROMIUM_PATH
const navegador = process.env.CHROMIUM_PATH;
const extras = navegador && existsSync(navegador) ? ["--browser-executable", navegador] : [];

for (const arquivo of roteiros) {
  // A trilha de teste não fica no repositório: é gerada na primeira vez que for usada
  const roteiro = JSON.parse(readFileSync(path.join("roteiros", arquivo), "utf8"));
  const { musica } = roteiro;
  if (musica === "trilha-teste.wav" && !existsSync("public/trilha-teste.wav")) {
    execFileSync("python3", ["scripts/gerar-trilha.py", "60", "public/trilha-teste.wav"], { stdio: "inherit" });
  }
  // Fotos e logo precisam estar em public/ (as fotos não vão para o repositório; ver README)
  const faltando = [roteiro.logo, ...roteiro.cenas.map((c) => c.arquivo)]
    .filter(Boolean)
    .filter((f) => !existsSync(path.join("public", f)));
  if (faltando.length > 0) {
    console.error(`✖ ${arquivo}: arquivos não encontrados em public/: ${faltando.join(", ")}`);
    process.exitCode = 1;
    continue;
  }
  const saida = path.join("out", arquivo.replace(/\.json$/, ".mp4"));
  console.log(`\n▶ ${arquivo} → ${saida}`);
  execFileSync(
    "npx",
    ["remotion", "render", "src/index.ts", "Reel", saida, `--props=${path.join("roteiros", arquivo)}`, ...extras],
    { stdio: "inherit" },
  );
}
console.log("\nPronto! Vídeos em out/");
