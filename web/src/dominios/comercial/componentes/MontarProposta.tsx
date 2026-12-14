// Montar proposta comercial no HUB (pedido do Edvaldo, 14/12/2026). Dois usos:
//  - "Proposta direta" (tela Comercial): empresa nova, sem passar pelas etapas do funil — o CNPJ traz os dados da
//    Receita, a oportunidade nasce já em "Proposta" e a proposta fica anexada a ela;
//  - na ficha de uma oportunidade que já está no funil (Proposta e contrato › Montar proposta): anexa a proposta e
//    leva a oportunidade para "Proposta" se ela ainda estava antes.
// O PDF sai no papel timbrado da MDC (contratoPdf, sem testemunhas) e é baixado já assinado pela MDC (proposta-pdf).
"use client";

import { useId, useState } from "react";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { enviarArquivo } from "@/lib/arquivos/armazenamento";
import { baixarBytes } from "@/lib/arquivos/baixar";
import { nomeArquivo } from "@/lib/arquivos/exportarLista";
import { hojeISO } from "@/lib/datas";
import { traduzirErro } from "@/lib/erros";
import { brl } from "@/lib/formato/moeda";
import { carregarLogo } from "@/lib/marca";
import type { DadosCnpj } from "@/lib/consultaCnpj";
import { CampoCnpj, ResumoCnpj } from "@/components/ui/CampoCnpj";
import { ColunaFormulario, ColunasFormulario } from "@/components/ui/ColunasFormulario";
import { Icone } from "@/components/ui/Icone";
import { Modal } from "@/components/ui/Modal";
import { gerarContratoPdf } from "../contratoPdf";
import { ORIGENS, SERVICOS_PADRAO } from "../crm";
import type { Oportunidade } from "../crm";
import { pendenciasProposta, propostaInicial, textoProposta, validadeAte } from "../proposta";
import type { DadosProposta } from "../proposta";
import { atualizarOportunidade, criarOportunidade, moverEtapa, registrarAtividade } from "../repositorio";
import { baixarPropostaAssinada } from "../baixarProposta";

/** Valor digitado em reais ("1.200,50") → número; vazio ou inválido = 0. */
export function lerReais(s: string): number {
  const t = s.trim().replace(/[R$\s]/g, "");
  if (!t) return 0;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
}

/** Campo de reais: guarda o texto digitado e entrega o número; ao sair do campo mostra no formato brasileiro. */
function CampoReais({ rotulo, valor, aoMudar, obrigatorio }: { rotulo: string; valor: number; aoMudar: (n: number) => void; obrigatorio?: boolean }) {
  const [txt, setTxt] = useState(valor ? valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "");
  return (
    <label className="campo">
      <span>
        {rotulo}
        {obrigatorio ? " *" : ""}
      </span>
      <input
        inputMode="decimal"
        value={txt}
        placeholder="0,00"
        onChange={(e) => {
          setTxt(e.target.value);
          aoMudar(lerReais(e.target.value));
        }}
        onBlur={() => setTxt(valor ? valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "")}
      />
    </label>
  );
}

/** Preenche os dados da empresa com o que a Receita devolveu (sem apagar o que a pessoa já digitou no contato). */
export function comDadosDaReceita<T extends { empresa: string; razao_social: string; cidade: string; uf: string; email: string; whatsapp: string }>(
  f: T,
  d: DadosCnpj,
): T {
  return {
    ...f,
    razao_social: d.razaoSocial,
    empresa: f.empresa.trim() || d.nomeFantasia || d.razaoSocial,
    cidade: d.municipio ?? f.cidade,
    uf: d.uf ?? f.uf,
    email: f.email.trim() || d.email || "",
    whatsapp: f.whatsapp.trim() || d.telefone || "",
  };
}

export function MontarProposta({
  oportunidade,
  aoFechar,
  aoConcluir,
}: {
  /** Sem oportunidade = proposta direta (cria a oportunidade já em "Proposta"). */
  oportunidade?: Oportunidade | null;
  aoFechar: () => void;
  aoConcluir: (id: string) => void;
}) {
  const { org, eu } = useOrg();
  const hoje = hojeISO();
  const [d, setD] = useState<DadosProposta>(() => propostaInicial(hoje, oportunidade));
  const [origem, setOrigem] = useState("indicacao");
  const [receita, setReceita] = useState<DadosCnpj | null>(null);
  const [extra, setExtra] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<"previa" | "gerar" | null>(null);
  const idForm = useId();
  const direta = !oportunidade;
  const set = <K extends keyof DadosProposta>(k: K, v: DadosProposta[K]) => setD((x) => ({ ...x, [k]: v }));
  const txt = (k: keyof DadosProposta) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never);
  const inteiro = (k: keyof DadosProposta, min = 0) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(k, Math.max(min, Math.round(Number(e.target.value) || 0)) as never);
  const servicos = [...SERVICOS_PADRAO, ...d.servicos.filter((s) => !SERVICOS_PADRAO.includes(s))];

  async function pdf(rascunho: boolean) {
    const ate = validadeAte(d, hoje);
    return gerarContratoPdf({
      texto: textoProposta(d, hoje),
      numero: "",
      cabecalho: `Proposta comercial  ·  válida até ${ate.slice(8, 10)}/${ate.slice(5, 7)}/${ate.slice(0, 4)}`,
      contratante: { nome: (d.razao_social || d.empresa).trim(), representante: d.contato.trim(), documento: d.cnpj },
      logo: await carregarLogo(org.logo_url),
      rascunho,
      rotulos: { parte: "DE ACORDO DO CLIENTE", mdc: "MDC ASSESSORIA" },
      tituloArquivo: `Proposta comercial — ${(d.razao_social || d.empresa).trim()}`,
      semTestemunhas: true,
    });
  }
  const nomePdf = () => `${nomeArquivo("Proposta", (d.empresa || d.razao_social).split(" ").slice(0, 3).join(" "), hoje)}.pdf`;

  async function previa() {
    const p = pendenciasProposta(d);
    if (p.length) return setErro(p.join(" "));
    setOcupado("previa");
    setErro(null);
    try {
      baixarBytes(await pdf(true), nomePdf());
    } catch (e) {
      setErro(traduzirErro(e));
    } finally {
      setOcupado(null);
    }
  }

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    const p = pendenciasProposta(d);
    if (p.length) return setErro(p.join(" "));
    setOcupado("gerar");
    setErro(null);
    try {
      const vazio = (s: string) => s.trim() || null;
      let id = oportunidade?.id;
      if (!id) {
        id = await criarOportunidade(org.id, eu.user_id, {
          empresa: (d.empresa || d.razao_social).trim(),
          razao_social: vazio(d.razao_social),
          contato_nome: vazio(d.contato),
          whatsapp: vazio(d.whatsapp),
          email: vazio(d.email),
          cnpj: vazio(d.cnpj),
          cidade: vazio(d.cidade),
          uf: vazio(d.uf.toUpperCase()),
          origem,
          valor_mensal: d.honorario_mensal,
          etapa: "proposta",
        });
      } else {
        if (["novo", "contato", "reuniao"].includes(oportunidade!.etapa)) await moverEtapa(id, "proposta");
        await atualizarOportunidade(id, { valor_mensal: d.honorario_mensal });
      }
      const bytes = await pdf(false);
      const arq = await enviarArquivo(new File([bytes as BlobPart], nomePdf(), { type: "application/pdf" }), {
        org: org.id,
        app: "comercial",
        ref: id,
      });
      await registrarAtividade({ id } as Oportunidade, {
        tipo: "nota",
        texto: `Proposta montada no HUB${direta ? " (proposta direta)" : ""}: honorário ${brl(d.honorario_mensal)}/mês, válida até ${validadeAte(d, hoje).split("-").reverse().join("/")}.`,
        quando: "",
      });
      // baixa já assinada; se a assinatura falhar, a proposta continua anexada e pode ser baixada na ficha
      await baixarPropostaAssinada(arq.id).catch(() => undefined);
      aoConcluir(id);
    } catch (e) {
      setErro(traduzirErro(e));
      setOcupado(null);
    }
  }

  return (
    <Modal
      titulo={direta ? "Proposta direta" : "Montar proposta"}
      descricao={
        direta
          ? "Monte a proposta sem passar pelas etapas do funil. A empresa entra no Comercial já em “Proposta”, com o PDF anexado e assinado pela MDC."
          : "A proposta sai no papel timbrado da MDC, fica anexada à oportunidade e é baixada assinada digitalmente."
      }
      aoFechar={aoFechar}
      largura="6xl"
      avisoRodape={
        erro && (
          <p role="alert" className="rounded-md bg-red-50 p-2 text-sm text-red-800">
            {erro}
          </p>
        )
      }
      rodape={
        <>
          <button type="button" className="btn" onClick={previa} disabled={!!ocupado}>
            <Icone nome="olho" className="h-4 w-4" />
            {ocupado === "previa" ? "Gerando…" : "Ver prévia"}
          </button>
          <button type="button" className="btn" onClick={aoFechar}>
            Voltar
          </button>
          <button type="submit" form={idForm} className="btn-primario" disabled={!!ocupado}>
            <Icone nome="documento" className="h-4 w-4" />
            {ocupado === "gerar" ? "Gerando…" : "Gerar proposta"}
          </button>
        </>
      }
    >
      <form id={idForm} onSubmit={gerar}>
        <ColunasFormulario>
          <ColunaFormulario>
            <CampoCnpj
              valor={d.cnpj}
              aoMudar={(v) => set("cnpj", v)}
              aoCarregar={(r) => {
                setReceita(r);
                setD((x) => comDadosDaReceita(x, r));
              }}
              ajuda="Digite o CNPJ e clique em Buscar dados: a Receita traz razão social, cidade, situação e sócios."
            />
            {receita && <ResumoCnpj d={receita} />}
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="campo sm:col-span-2">
                <span>Razão social</span>
                <input value={d.razao_social} onChange={txt("razao_social")} />
              </label>
              <label className="campo">
                <span>Empresa (como é conhecida) *</span>
                <input required value={d.empresa} onChange={txt("empresa")} />
              </label>
              <label className="campo">
                <span>Contato (aos cuidados de)</span>
                <input value={d.contato} onChange={txt("contato")} />
              </label>
              <label className="campo">
                <span>E-mail</span>
                <input type="email" value={d.email} onChange={txt("email")} />
              </label>
              <label className="campo">
                <span>WhatsApp</span>
                <input inputMode="tel" value={d.whatsapp} onChange={txt("whatsapp")} placeholder="(11) 99999-0000" />
              </label>
              <label className="campo">
                <span>Cidade</span>
                <input value={d.cidade} onChange={txt("cidade")} />
              </label>
              <label className="campo">
                <span>UF</span>
                <input maxLength={2} value={d.uf} onChange={txt("uf")} />
              </label>
              {direta && (
                <label className="campo sm:col-span-2">
                  <span>Como chegou até nós</span>
                  <select value={origem} onChange={(e) => setOrigem(e.target.value)}>
                    {ORIGENS.filter((o) => o.id !== "simulador" && o.id !== "pessoal").map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.nome}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </ColunaFormulario>
          <ColunaFormulario>
            <div className="grid gap-2 sm:grid-cols-2">
              <CampoReais rotulo="Honorário mensal (R$)" valor={d.honorario_mensal} aoMudar={(n) => set("honorario_mensal", n)} obrigatorio />
              <label className="campo">
                <span>Dia do vencimento</span>
                <input type="number" min={1} max={28} value={d.vencimento_dia} onChange={inteiro("vencimento_dia", 1)} />
              </label>
              <label className="campo">
                <span>Funcionários incluídos</span>
                <input type="number" min={0} value={d.funcionarios_incluidos} onChange={inteiro("funcionarios_incluidos")} />
              </label>
              <CampoReais rotulo="Por funcionário adicional (R$)" valor={d.valor_funcionario_adicional} aoMudar={(n) => set("valor_funcionario_adicional", n)} />
              <CampoReais rotulo="Taxa de implantação (R$)" valor={d.taxa_implantacao} aoMudar={(n) => set("taxa_implantacao", n)} />
              <label className="campo">
                <span>Parcelas da implantação</span>
                <input type="number" min={1} value={d.parcelas_implantacao} onChange={inteiro("parcelas_implantacao", 1)} />
              </label>
              <label className="campo">
                <span>Início previsto *</span>
                <input type="date" required value={d.inicio} onChange={txt("inicio")} />
              </label>
              <label className="campo">
                <span>Validade da proposta (dias)</span>
                <input type="number" min={1} value={d.validade_dias} onChange={inteiro("validade_dias", 1)} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[var(--marca)]" checked={d.decimo_terceiro} onChange={(e) => set("decimo_terceiro", e.target.checked)} />
              Cobrar 13º honorário em dezembro
            </label>
            <fieldset className="space-y-1.5 rounded-lg border border-[var(--borda)] p-3">
              <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold text-[var(--marca)]">
                <Icone nome="lista" className="h-4 w-4" />
                Serviços incluídos
              </legend>
              {servicos.map((s) => (
                <label key={s} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--marca)]"
                    checked={d.servicos.includes(s)}
                    onChange={(e) => set("servicos", e.target.checked ? [...d.servicos, s] : d.servicos.filter((x) => x !== s))}
                  />
                  {s}
                </label>
              ))}
              <div className="flex gap-2 pt-1">
                <input className="entrada min-w-0 flex-1" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Outro serviço" aria-label="Outro serviço" />
                <button
                  type="button"
                  className="btn shrink-0"
                  disabled={!extra.trim()}
                  onClick={() => {
                    set("servicos", [...d.servicos, extra.trim()]);
                    setExtra("");
                  }}
                >
                  <Icone nome="mais" className="h-4 w-4" />
                  Incluir
                </button>
              </div>
            </fieldset>
            <label className="campo">
              <span>Observações (entram na proposta)</span>
              <textarea rows={3} value={d.observacoes} onChange={txt("observacoes")} placeholder="Condições especiais, prazos, o que não está incluído…" />
            </label>
          </ColunaFormulario>
        </ColunasFormulario>
      </form>
    </Modal>
  );
}
