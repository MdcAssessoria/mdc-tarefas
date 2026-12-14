// Caixa dos clientes › Enviar em lote pelo CNPJ (Fase C, decisão do Edvaldo de 10/12/2026: "lote pelo CNPJ").
// A equipe escolhe vários arquivos de uma vez; o HUB acha o cliente de cada um pelo CNPJ escrito no nome do arquivo
// (clienteDoArquivo: igual, ou a raiz de um cliente só) e mostra a conferência. Nada é publicado sem a confirmação
// da equipe: cada linha pode trocar o cliente ou ficar de fora, e só então "Publicar".
"use client";

import { useMemo, useState } from "react";
import { traduzirErro } from "@/lib/erros";
import { plural } from "@/lib/formato/numero";
import { formatarDocumento } from "@/lib/documento";
import type { Cliente } from "@/dominios/clientes/tipos";
import { nomeCliente, opcoesDeClientes } from "@/dominios/clientes/nome";
import { CampoArquivo } from "@/components/ui/CampoArquivo";
import { Chip } from "@/components/ui/Chip";
import { Icone } from "@/components/ui/Icone";
import { Modal } from "@/components/ui/Modal";
import { QuadroTabela } from "@/components/ui/QuadroTabela";
import { SelectComBusca } from "@/components/ui/SelectComBusca";
import { AREAS_CAIXA, clienteDoArquivo, cnpjNoNome, competenciaDoMes, mesAnterior } from "../caixa";
import type { AreaCaixa } from "../caixa";
import { publicarNaCaixa } from "../publicar";

interface Linha {
  arquivo: File;
  cnpj: string | null;
  cliente: string; // id; "" = fica de fora
  como: "cnpj" | "raiz" | "nenhum" | "manual";
  situacao: "pronto" | "publicado" | "erro";
  erro?: string;
}

export function PublicarEmLote({
  org,
  clientes,
  hoje,
  aoFechar,
  aoPublicar,
}: {
  org: string;
  clientes: Cliente[];
  hoje: string;
  aoFechar: () => void;
  aoPublicar: (n: number, clientes: number) => void;
}) {
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [area, setArea] = useState<AreaCaixa>("fiscal");
  const [mes, setMes] = useState(mesAnterior(hoje));
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const opcoes = useMemo(() => opcoesDeClientes(clientes), [clientes]);
  const porId = useMemo(() => new Map(clientes.map((c) => [c.id, c])), [clientes]);

  function escolher(arquivos: File[]) {
    setErro("");
    setLinhas(
      arquivos.map((a) => {
        const c = clienteDoArquivo(a.name, clientes);
        return { arquivo: a, cnpj: cnpjNoNome(a.name), cliente: c.cliente?.id ?? "", como: c.como, situacao: "pronto" };
      }),
    );
  }
  const mudar = (k: number, campos: Partial<Linha>) => setLinhas((l) => l.map((x, i) => (i === k ? { ...x, ...campos } : x)));
  const prontas = linhas.filter((l) => l.cliente && l.situacao !== "publicado");
  const semCliente = linhas.filter((l) => !l.cliente).length;
  const conferir = linhas.filter((l) => l.como === "raiz" && l.situacao === "pronto").length;

  async function publicar() {
    if (!prontas.length) return setErro("Nenhum arquivo com cliente para publicar.");
    setOcupado(true);
    setErro("");
    let feitos = 0;
    const clientesFeitos = new Set<string>();
    for (let k = 0; k < linhas.length; k++) {
      const l = linhas[k];
      if (!l.cliente || l.situacao === "publicado") continue;
      try {
        await publicarNaCaixa({
          org,
          cliente: l.cliente,
          area,
          competencia: competenciaDoMes(mes),
          arquivo: l.arquivo,
          nome: l.arquivo.name,
        });
        mudar(k, { situacao: "publicado", erro: undefined });
        feitos++;
        clientesFeitos.add(l.cliente);
      } catch (e) {
        mudar(k, { situacao: "erro", erro: traduzirErro(e) });
      }
    }
    setOcupado(false);
    const falhas = prontas.length - feitos;
    if (falhas)
      setErro(`${plural(feitos, "arquivo publicado", "arquivos publicados")}; ${plural(falhas, "falhou", "falharam")} (veja na lista).`);
    else aoPublicar(feitos, clientesFeitos.size);
  }

  return (
    <Modal
      titulo="Enviar em lote pelo CNPJ"
      descricao="Escolha vários arquivos com o CNPJ no nome (ex.: “DAS 11-2026 26.255.288-0001-39.pdf”). O HUB acha o cliente de cada um; confira antes de publicar."
      aoFechar={aoFechar}
      largura="5xl"
      avisoRodape={
        erro && (
          <p role="alert" className="rounded-md bg-red-50 p-2 text-sm text-red-800">
            {erro}
          </p>
        )
      }
      rodape={
        <>
          <button className="btn-primario" onClick={publicar} disabled={ocupado || !prontas.length}>
            <Icone nome="enviar" className="h-4 w-4" />
            {ocupado ? "Publicando…" : `Publicar ${prontas.length || ""}`.trim()}
          </button>
          <button className="btn" onClick={aoFechar} disabled={ocupado}>
            <Icone nome="voltar" className="h-4 w-4" />
            Voltar
          </button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="campo">
          <span>Área</span>
          <select value={area} onChange={(e) => setArea(e.target.value as AreaCaixa)}>
            {AREAS_CAIXA.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Competência</span>
          <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </label>
      </div>
      <CampoArquivo
        multiplo
        aoEscolher={escolher}
        titulo="Arraste os arquivos aqui ou clique para escolher"
        dica="Cada arquivo com o CNPJ do cliente no nome. Todos entram na mesma área e competência."
        escolhido={linhas.length ? plural(linhas.length, "arquivo escolhido", "arquivos escolhidos") : null}
        ocupado={ocupado}
      />
      {linhas.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2 text-sm">
            <Chip tom="verde">{plural(linhas.filter((l) => l.como === "cnpj").length, "pelo CNPJ")}</Chip>
            {conferir > 0 && <Chip tom="ambar">{plural(conferir, "pela raiz: confira", "pela raiz: confira")}</Chip>}
            {semCliente > 0 && <Chip tom="vermelho">{plural(semCliente, "sem cliente: fica de fora", "sem cliente: ficam de fora")}</Chip>}
          </div>
          <QuadroTabela rotulo="Arquivos do lote">
            <thead>
              <tr>
                <th>Arquivo</th>
                <th>CNPJ no nome</th>
                <th className="min-w-64">Cliente</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l, k) => (
                <tr key={`${l.arquivo.name}-${k}`}>
                  <td data-rotulo="Arquivo" className="max-w-64 truncate" title={l.arquivo.name}>
                    {l.arquivo.name}
                  </td>
                  <td data-rotulo="CNPJ no nome">{l.cnpj ? formatarDocumento(l.cnpj) : "—"}</td>
                  <td data-rotulo="Cliente">
                    {l.situacao === "publicado" ? (
                      nomeCliente(porId.get(l.cliente))
                    ) : (
                      <SelectComBusca
                        valor={l.cliente}
                        aoMudar={(v) => mudar(k, { cliente: v, como: v ? "manual" : "nenhum" })}
                        placeholder="Escolha o cliente…"
                        opcoes={opcoes}
                      />
                    )}
                  </td>
                  <td data-rotulo="Situação">
                    {l.situacao === "publicado" ? (
                      <Chip tom="verde">Publicado</Chip>
                    ) : l.situacao === "erro" ? (
                      <span title={l.erro}>
                        <Chip tom="vermelho">Falhou</Chip>
                      </span>
                    ) : !l.cliente ? (
                      <Chip tom="vermelho">Sem cliente</Chip>
                    ) : l.como === "raiz" ? (
                      <Chip tom="ambar">Pela raiz: confira</Chip>
                    ) : l.como === "manual" ? (
                      <Chip tom="azul">Escolhido à mão</Chip>
                    ) : (
                      <Chip tom="verde">Pelo CNPJ</Chip>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </QuadroTabela>
        </>
      )}
    </Modal>
  );
}
