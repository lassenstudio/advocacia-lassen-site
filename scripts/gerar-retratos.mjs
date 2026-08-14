/* Gera as versões AVIF e WebP dos retratos a partir dos JPG.
 *
 * O site não tem etapa de build: os três formatos ficam versionados em
 * `assets/` e o HTML escolhe entre eles com <picture>. Este script só
 * precisa rodar quando um retrato for trocado ou reenquadrado.
 *
 *   node scripts/gerar-retratos.mjs [caminho-do-modulo-sharp]
 *
 * O `sharp` não é dependência deste repositório (não há package.json aqui).
 * Sem argumento, o script tenta resolver `sharp` pelo caminho padrão do
 * Node; com argumento, usa o módulo indicado — foi assim que os arquivos
 * atuais foram gerados, apontando para o `node_modules` do Lassen Hub.
 * Caminho relativo conta a partir de `scripts/`, não do diretório atual.
 *
 * Qualidades escolhidas por inspeção visual nos retratos atuais: AVIF 55 e
 * WebP 80 mantêm a pele sem banding e ainda cortam cerca de dois terços do
 * peso do JPG. Subir mais só engorda o arquivo sem diferença perceptível.
 */

import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(AQUI, "..", "assets");

const caminhoSharp = process.argv[2] ?? "sharp";

/* O sharp é CommonJS e o pacote aponta o arquivo de entrada no próprio
   package.json — por isso `require`, que resolve a pasta, e não `import`,
   que exigiria o caminho exato do arquivo. */
let sharp;
try {
  sharp = createRequire(import.meta.url)(caminhoSharp);
} catch (erro) {
  console.error(
    "sharp não encontrado. Instale com `npm install sharp` em uma pasta\n" +
      "qualquer e rode: node scripts/gerar-retratos.mjs <caminho>/node_modules/sharp\n\n" +
      erro.message
  );
  process.exit(1);
}

const kb = (n) => (n / 1024).toFixed(1).padStart(6);

const retratos = readdirSync(ASSETS)
  .filter((f) => /^retrato-.*\.jpg$/.test(f))
  .sort();

if (retratos.length === 0) {
  console.error("nenhum retrato-*.jpg em assets/");
  process.exit(1);
}

let somaJpg = 0;
let somaAvif = 0;
let somaWebp = 0;

for (const arq of retratos) {
  const origem = path.join(ASSETS, arq);
  const base = arq.replace(/\.jpg$/, "");
  const avif = path.join(ASSETS, `${base}.avif`);
  const webp = path.join(ASSETS, `${base}.webp`);

  await sharp(origem).avif({ quality: 55, effort: 6 }).toFile(avif);
  await sharp(origem).webp({ quality: 80, effort: 6 }).toFile(webp);

  const j = statSync(origem).size;
  const a = statSync(avif).size;
  const w = statSync(webp).size;
  somaJpg += j;
  somaAvif += a;
  somaWebp += w;

  console.log(
    `${base.padEnd(30)} jpg ${kb(j)} KB   avif ${kb(a)} KB   webp ${kb(w)} KB`
  );
}

console.log(
  `\n${"TOTAL".padEnd(30)} jpg ${kb(somaJpg)} KB   avif ${kb(somaAvif)} KB   webp ${kb(somaWebp)} KB`
);
