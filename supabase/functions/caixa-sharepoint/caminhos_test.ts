// Testes das peças puras da caixa-sharepoint: deno test --config deno.json caminhos_test.ts
import {
  acharPastaDoCliente,
  caminhoDentroDoCliente,
  nomeDoArquivo,
  nomeSharepoint,
  pastaDaCompetencia,
  pastaNovaDoCliente,
} from "./caminhos.ts";

function igual(a: unknown, b: unknown) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`);
}

Deno.test("pasta do cliente pelo CNPJ no fim do nome", () => {
  const pastas = [{ name: "GREENCORE INDUSTRIA LTDA - 26255288000210" }, { name: "GREENCORE INDUSTRIA SERVICOS - 26255288000139" }];
  igual(acharPastaDoCliente(pastas, "26.255.288/0001-39", "Greencore")?.name, "GREENCORE INDUSTRIA SERVICOS - 26255288000139");
  igual(acharPastaDoCliente(pastas, "", "GREENCORE INDUSTRIA LTDA")?.name, "GREENCORE INDUSTRIA LTDA - 26255288000210");
  igual(acharPastaDoCliente(pastas, "11111111000111", "Outra"), undefined);
});

Deno.test("nomes aceitos pelo SharePoint", () => {
  igual(nomeSharepoint('Guia: "DAS" 11/2026.'), "Guia- -DAS- 11-2026");
  igual(pastaNovaDoCliente("Kubo Eventos Ltda", "25.166.451/0001-24"), "KUBO EVENTOS LTDA - 25166451000124");
  igual(nomeDoArquivo("1765400000000-DAS 11-2026.pdf"), "DAS 11-2026.pdf");
  igual(pastaDaCompetencia("2026-11-01"), "2026-11");
  igual(pastaDaCompetencia(null), "Sem competência");
  igual(caminhoDentroDoCliente("Portal", "dp", "2026-11-01"), ["Portal", "Departamento Pessoal", "2026-11"]);
});
