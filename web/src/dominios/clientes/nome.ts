// Regras simples sobre clientes que se repetem nas telas.

/** Nome para mostrar: o nome curto (fantasia) quando existe, senão a razão social. Sem cliente → `semCliente`. */
export function nomeCliente(c: { nome_fantasia?: string | null; razao_social: string } | null | undefined, semCliente = ""): string {
  return c ? c.nome_fantasia || c.razao_social : semCliente;
}

/** Opções do campo com busca (SelectComBusca): "código Domínio · nome", pesquisável também pela razão social e CNPJ. */
export function opcoesDeClientes(
  lista: { id: string; nome_fantasia?: string | null; razao_social: string; codigo_dominio?: string | number | null; cnpj?: string | null; ativo?: boolean | null }[],
  { comCodigo = true, marcarInativo = false }: { comCodigo?: boolean; marcarInativo?: boolean } = {},
) {
  return lista.map((c) => ({
    valor: c.id,
    rotulo: `${comCodigo && c.codigo_dominio ? `${c.codigo_dominio} · ` : ""}${nomeCliente(c)}${marcarInativo && c.ativo === false ? " (inativo)" : ""}`,
    extra: `${c.razao_social} ${c.cnpj ?? ""}`,
  }));
}
