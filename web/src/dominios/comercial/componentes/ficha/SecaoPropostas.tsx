// Ficha da oportunidade › Propostas em PDF (migração 115, 23/11/2026): a proposta montada fora do HUB é anexada aqui
// e, ao baixar, sai assinada digitalmente com o certificado A1 da MDC (Função Edge proposta-pdf), como o PDF do
// demonstrativo. O arquivo guardado não muda; cada download assinado fica no histórico da oportunidade.
// Proposta montada no HUB (142) mostra a versão e, com a oportunidade aberta, "Editar" na última versão: abre com os
// dados dela e grava uma versão nova (PDF novo, baixado assinado); as anteriores ficam como "substituída".
"use client";

import { useCallback, useState } from "react";
import { useConsulta } from "@/lib/useConsulta";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { enviarArquivo, fmtTamanho, lerArquivo } from "@/lib/arquivos/armazenamento";
import type { Arquivo } from "@/lib/arquivos/armazenamento";
import { supabase } from "@/lib/supabase";
import { traduzirErro } from "@/lib/erros";
import { fmtDataHora } from "@/lib/formato/datas";
import { CampoArquivo } from "@/components/ui/CampoArquivo";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Icone } from "@/components/ui/Icone";
import { JanelaMotivo } from "@/components/ui/JanelaMotivo";
import type { TomAviso } from "@/components/ui/Aviso";
import type { Oportunidade } from "../../crm";
import { baixarPropostaAssinada } from "../../baixarProposta";
import { MontarProposta } from "../MontarProposta";
import { listarPropostasMontadas, propostaEditavel } from "../../propostasMontadas";
import type { PropostaMontada } from "../../propostasMontadas";
import { dadosDaPropostaPdf, trechosDoPdf } from "../../lerPropostaPdf";

export function SecaoPropostas({
  o,
  propostas,
  podeOperar,
  aoMudar,
  avisar,
}: {
  o: Oportunidade;
  propostas: Arquivo[];
  podeOperar: boolean;
  aoMudar: () => void;
  avisar: (msg: string, tom?: TomAviso) => void;
}) {
  const { org, papel } = useOrg();
  const [enviando, setEnviando] = useState(false);
  const [baixando, setBaixando] = useState<string | null>(null);
  const [retirando, setRetirando] = useState<Arquivo | null>(null);
  const [montando, setMontando] = useState(false);
  const [editando, setEditando] = useState<PropostaMontada | null>(null);
  // as propostas montadas no HUB, por arquivo; recarrega quando a lista de PDFs muda
  const chaveLista = propostas.map((p) => p.id).join(",");
  const montadas = useConsulta(
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chaveLista força a releitura quando entra um PDF novo
    useCallback(() => listarPropostasMontadas(o.id), [o.id, chaveLista]),
  );
  const porArquivo = new Map((montadas.dados ?? []).map((m) => [m.arquivo_id, m]));
  const ultimaVersao = Math.max(0, ...(montadas.dados ?? []).map((m) => m.versao));
  const aberta = propostaEditavel(o.etapa);
  // sem proposta com dados guardados (antes da 142): a mais recente pode ser editada lendo o próprio PDF
  const semDados = montadas.dados?.length === 0;
  const maisRecente = [...propostas].sort((a, b) => b.enviado_em.localeCompare(a.enviado_em))[0]?.id;
  const [lendo, setLendo] = useState<string | null>(null);

  async function editarPeloPdf(p: Arquivo) {
    setLendo(p.id);
    try {
      const dados = dadosDaPropostaPdf(await trechosDoPdf(await lerArquivo(p.caminho)));
      if (!dados)
        return avisar("Este PDF não foi gerado pelo HUB, então não dá para reabrir os dados. Use Montar proposta.", "erro");
      setEditando({
        id: "",
        arquivo_id: p.id,
        versao: 0,
        criado_em: p.enviado_em,
        // o que o PDF não tem (e-mail, WhatsApp, cidade) e o nome do funil vêm da oportunidade
        dados: { ...dados, empresa: o.empresa, email: o.email ?? "", whatsapp: o.whatsapp ?? "", cidade: o.cidade ?? "", uf: o.uf ?? "" },
      });
    } catch (e) {
      avisar(traduzirErro(e), "erro");
    } finally {
      setLendo(null);
    }
  }
  const ehAdmin = papel === "admin";

  async function anexar(arquivos: File[]) {
    const f = arquivos[0];
    if (!f) return;
    if (!/\.pdf$/i.test(f.name)) return avisar("Anexe a proposta em PDF.", "erro");
    setEnviando(true);
    try {
      await enviarArquivo(f, { org: org.id, app: "comercial", ref: o.id });
      avisar(`Proposta “${f.name}” anexada. Ao baixar, ela sai assinada pela MDC.`);
      aoMudar();
    } catch (e) {
      avisar(traduzirErro(e), "erro");
    } finally {
      setEnviando(false);
    }
  }

  async function baixar(p: Arquivo) {
    setBaixando(p.id);
    try {
      await baixarPropostaAssinada(p.id);
      avisar("Proposta baixada assinada digitalmente pela MDC.");
      aoMudar();
    } catch (e) {
      avisar(traduzirErro(e), "erro");
    } finally {
      setBaixando(null);
    }
  }

  return (
    <section className="cartao space-y-4 p-4" aria-labelledby="propostas-titulo">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="propostas-titulo" className="mr-auto flex items-center gap-2 font-semibold text-[var(--marca)]">
          <Icone nome="escudo" className="h-5 w-5" />
          Propostas em PDF (saem assinadas)
        </h2>
        {podeOperar && aberta && (
          <button className="btn-primario" onClick={() => setMontando(true)}>
            <Icone nome="documento" className="h-4 w-4" />
            Montar proposta
          </button>
        )}
      </div>
      <p className="text-sm text-[var(--texto-suave)]">
        Monte a proposta aqui (papel timbrado da MDC) ou anexe uma proposta feita fora, em PDF. Ao baixar, ela sai com a assinatura digital do certificado da MDC (ICP-Brasil), que pode ser
        conferida em validar.iti.gov.br. Cada download fica registrado no histórico.
      </p>

      {propostas.length === 0 ? (
        <EstadoVazio icone="documento" titulo="Nenhuma proposta anexada">
          {podeOperar ? "Anexe abaixo o PDF da proposta enviada a esta empresa." : "Quem opera o Comercial anexa as propostas."}
        </EstadoVazio>
      ) : (
        <ul className="divide-y divide-[var(--borda)] rounded-lg border border-[var(--borda)]">
          {propostas.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              <Icone nome="documento" className="h-5 w-5 shrink-0 text-[var(--marca)]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" title={p.nome}>
                  {p.nome}
                </p>
                <p className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--texto-suave)]">
                  {porArquivo.has(p.id) ? "Montada" : "Anexada"} em {fmtDataHora(p.enviado_em)}
                  {p.tamanho ? ` · ${fmtTamanho(p.tamanho)}` : ""}
                  {porArquivo.has(p.id) &&
                    (porArquivo.get(p.id)!.versao === ultimaVersao ? (
                      <span className="chip bg-emerald-50 text-emerald-800">Versão {porArquivo.get(p.id)!.versao} · atual</span>
                    ) : (
                      <span className="chip bg-neutral-100 text-neutral-700">Versão {porArquivo.get(p.id)!.versao} · substituída</span>
                    ))}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {podeOperar && aberta && semDados && p.id === maisRecente && (
                  <button className="btn" onClick={() => editarPeloPdf(p)} disabled={lendo === p.id} title="Lê os dados deste PDF e grava uma versão nova">
                    <Icone nome="editar" className="h-4 w-4" />
                    {lendo === p.id ? "Lendo a proposta…" : "Editar"}
                  </button>
                )}
                {podeOperar && aberta && porArquivo.get(p.id)?.versao === ultimaVersao && (
                  <button className="btn" onClick={() => setEditando(porArquivo.get(p.id)!)} title="Abre com os dados desta proposta e grava uma versão nova">
                    <Icone nome="editar" className="h-4 w-4" />
                    Editar
                  </button>
                )}
                <button className="btn-primario" onClick={() => baixar(p)} disabled={baixando === p.id}>
                  <Icone nome="baixar" className="h-4 w-4" />
                  {baixando === p.id ? "Assinando…" : "Baixar assinada"}
                </button>
                {ehAdmin && (
                  <button className="btn" onClick={() => setRetirando(p)} title="Tira a proposta da ficha (fica registrada)">
                    <Icone nome="lixeira" className="h-4 w-4" />
                    Retirar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {podeOperar && (
        <CampoArquivo
          accept=".pdf"
          aoEscolher={anexar}
          ocupado={enviando}
          titulo={enviando ? "Anexando a proposta…" : "Arraste o PDF da proposta aqui ou clique para escolher"}
          dica="Só PDF. O arquivo anexado não muda; a assinatura é aplicada a cada download."
        />
      )}

      {editando && (
        <MontarProposta
          oportunidade={o}
          revisando={editando}
          aoFechar={() => setEditando(null)}
          aoConcluir={() => {
            setEditando(null);
            avisar(`Proposta gravada como versão ${editando.versao + 1} e baixada assinada pela MDC. A versão anterior ficou no histórico.`);
            aoMudar();
          }}
        />
      )}

      {montando && (
        <MontarProposta
          oportunidade={o}
          aoFechar={() => setMontando(false)}
          aoConcluir={() => {
            setMontando(false);
            avisar("Proposta montada, anexada e baixada assinada pela MDC.");
            aoMudar();
          }}
        />
      )}

      {retirando && (
        <JanelaMotivo
          titulo="Retirar proposta da ficha"
          descricao={<>A proposta “{retirando.nome}” sai da ficha, mas continua registrada na auditoria. Informe o motivo.</>}
          botao="Retirar"
          aoConfirmar={async (motivo) => {
            const { error } = await supabase().rpc("hub_arquivo_retirar", { p_arquivo: retirando.id, p_motivo: motivo });
            if (error) throw error;
            avisar("Proposta retirada da ficha.");
            setRetirando(null);
            aoMudar();
          }}
          aoFechar={() => setRetirando(null)}
        />
      )}
    </section>
  );
}
