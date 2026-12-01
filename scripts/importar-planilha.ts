// Importa uma planilha de leads pela linha de comando.
//
//   npm run db:importar -- "C:\caminho\planilha.xlsx" [--origem "Transvias SP"] [--ignorar-inativas] [--simular]
//
// --simular  só mostra o que seria importado, sem gravar nada.
import { readFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { lerPlanilha, prepararImportacao, executarImportacao, sugerirMapeamento } from "../lib/importar";
import { CAMPOS } from "../lib/importar-campos";

function arg(nome: string): string | undefined {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const arquivo = process.argv.slice(2).find((a) => !a.startsWith("--") && a !== arg("--origem"));
  if (!arquivo) {
    console.error('Uso: npm run db:importar -- "planilha.xlsx" [--origem "Nome"] [--ignorar-inativas] [--simular]');
    process.exit(1);
  }
  const nomeArquivo = basename(arquivo);
  const opts = {
    origem: arg("--origem") ?? `Planilha ${basename(arquivo, extname(arquivo))}`,
    ignorarInativas: process.argv.includes("--ignorar-inativas"),
  };
  const simular = process.argv.includes("--simular");

  const pl = lerPlanilha(readFileSync(arquivo));
  const map = sugerirMapeamento(pl.cabecalhos);

  console.log(`Arquivo: ${nomeArquivo} · aba "${pl.aba}" · ${pl.linhas.length} linhas`);
  console.log("Mapeamento:");
  for (const c of CAMPOS) {
    const i = map[c.chave];
    if (i !== undefined) console.log(`  ${pl.cabecalhos[i].padEnd(26)} -> ${c.label}`);
  }
  const naoUsadas = pl.cabecalhos.filter((_, i) => !Object.values(map).includes(i));
  if (naoUsadas.length) console.log(`  (colunas ignoradas: ${naoUsadas.join(", ")})`);

  const prep = await prepararImportacao(pl, map, opts);
  console.log(
    `\nNovos: ${prep.novos} · duplicados: ${prep.duplicados} · sem nome: ${prep.semNome} · inativas ignoradas: ${prep.inativas}` +
      ` · INAPTA/BAIXADA importadas: ${prep.inativasNaBase} · com CNPJ repetido: ${prep.cnpjRepetido}`,
  );

  if (simular) {
    console.log("\n--simular: nada foi gravado.");
    process.exit(0);
  }
  const n = await executarImportacao(prep, opts, nomeArquivo);
  console.log(`\n[ok] ${n} leads importados (origem: "${opts.origem}").`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
