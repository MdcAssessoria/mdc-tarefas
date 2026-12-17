// Testa as migrações do Ledgra Conecta num Postgres embutido (PGlite), sem tocar no banco real.
// Uso: node supabase/testes/rodar.mjs   (precisa de @electric-sql/pglite instalado; caminho em PGLITE_DIR)
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const aqui = dirname(fileURLToPath(import.meta.url));
const req = createRequire(join(process.env.PGLITE_DIR ?? aqui, "x.js"));
const { PGlite } = await import(pathToFileURL(req.resolve("@electric-sql/pglite")).href);

const db = new PGlite();
// fuso de São Paulo, como a EXRH trabalha: sem isso current_date (UTC) passa à frente de app.hoje() depois das 21h
// e os casos com "data não pode ser futura" falham só nesse horário
await db.exec("set timezone = 'America/Sao_Paulo'");
await db.exec(readFileSync(join(aqui, "stubs-supabase.sql"), "utf8"));
const pasta = process.env.MIGRACOES_DIR ?? join(aqui, "..", "migrations"); // MIGRACOES_DIR: conferir a migração em partes (como vai à produção)
for (const f of readdirSync(pasta).filter((n) => n.endsWith(".sql")).sort()) {
  try {
    await db.exec(readFileSync(join(pasta, f), "utf8"));
    console.log("ok  migração", f);
  } catch (e) {
    console.error("ERRO migração", f, "\n", e.message);
    process.exit(1);
  }
}

let falhas = 0;
const casos = (await import(pathToFileURL(join(aqui, "casos.mjs")).href)).default;
// CASO=<trecho do nome> roda só os casos que o têm (vários separados por |); para conferir uma migração nova sem esperar todos
for (const [nome, fn] of casos.filter(([n]) => !process.env.CASO || process.env.CASO.split("|").some((c) => n.includes(c)))) {
  try {
    await db.exec("begin");
    await fn(db);
    console.log("ok ", nome);
  } catch (e) {
    falhas++;
    console.error("FALHOU", nome, "\n   ", e.message, e.where ? `\n    onde: ${e.where}` : "");
  } finally {
    await db.exec("rollback"); await db.exec("reset role");
  }
}
console.log(falhas ? `\n${falhas} caso(s) falharam` : "\ntodos os casos passaram");
process.exit(falhas ? 1 : 0);
