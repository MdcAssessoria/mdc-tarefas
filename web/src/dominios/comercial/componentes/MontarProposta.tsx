// Montar proposta comercial no HUB (pedido do Edvaldo, 14/12/2026). Dois usos:
//  - "Proposta direta" (tela Comercial): empresa nova, sem passar pelas etapas do funil — o CNPJ traz os dados da
//    Receita, a oportunidade nasce já em "Proposta" e a proposta fica anexada a ela;
//  - na ficha de uma oportunidade que já está no funil (Proposta e contrato › Montar proposta): anexa a proposta e
//    leva a oportunidade para "Proposta" se ela ainda estava antes.
// O PDF tem layout próprio (propostaPdf: capa, quem somos, diferenciais, cultura, escopo, investimento e de acordo) e
// é baixado já assinado pela MDC (proposta-pdf).
"use client";

import { useId, useState } from "react";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { enviarArquivo } from "@/lib/arquivos/armazenamento";
import { baixarBytes } from "@/lib/arquivos/baixar";
import { nomeArquivo } from "@/lib/arquivos/exportarLista";
import { hojeISO } from "@/lib/datas";
import { traduzirErro } from "@/lib/erros";
import { soDigitos } from "@/lib/documento";
import { supabase } from "@/lib/supabase";
import { brl } from "@/lib/formato/moeda";
import { carregarLogo } from "@/lib/marca";
import type { DadosCnpj } from "@/lib/consultaCnpj";
import { CampoCnpj, ResumoCnpj } from "@/components/ui/CampoCnpj";
import { ColunaFormulario, ColunasFormulario } from "@/components/ui/ColunasFormulario";
import { Icone } from "@/components/ui/Icone";
import { Modal } from "@/components/ui/Modal";
import { ORIGENS, SERVICOS_PADRAO } from "../crm";
import type { Oportunidade } from "../crm";
import { honorarioTotal, investimentoMensal, pendenciasProposta, propostaInicial, propostaSalva, validadeAte } from "../proposta";
import { gravarPropostaMontada } from "../propostasMontadas";
import type { PropostaMontada } from "../propostasMontadas";
import { gerarPropostaPdf } from "../propostaPdf";
import type { DadosProposta, EmpresaProposta } from "../proposta";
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

type LinhaEmpresa = EmpresaProposta & { chave: number };
let proxChave = 1;

/** Demais CNPJs da proposta (grupo, filiais): cada um com busca na Receita e o honorário dele. */
function OutrasEmpresas({ lista, aoMudar }: { lista: LinhaEmpresa[]; aoMudar: (l: LinhaEmpresa[]) => void }) {
  const mudar = (chave: number, campos: Partial<EmpresaProposta>) => aoMudar(lista.map((e) => (e.chave === chave ? { ...e, ...campos } : e)));
  return (
    <fieldset className="space-y-3 rounded-lg border border-[var(--borda)] p-3">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold text-[var(--marca)]">
        <Icone nome="ramificacao" className="h-4 w-4" />
        Demais CNPJs da proposta
      </legend>
      {lista.length === 0 && (
        <p className="text-xs text-[var(--texto-suave)]">
          Grupo com mais de uma empresa ou filial? Inclua cada CNPJ com o honorário dele. A proposta mostra a tabela das empresas e o total.
        </p>
      )}
      {lista.map((e, k) => (
        <div key={e.chave} className="space-y-2 rounded-md bg-[var(--fundo)] p-2">
          <div className="flex items-center justify-between">
            <b className="text-xs text-[var(--texto-suave)]">CNPJ adicional {k + 1}</b>
            <button type="button" className="btn" onClick={() => aoMudar(lista.filter((x) => x.chave !== e.chave))}>
              <Icone nome="lixeira" className="h-4 w-4" />
              Tirar
            </button>
          </div>
          <CampoCnpj
            valor={e.cnpj}
            aoMudar={(v) => mudar(e.chave, { cnpj: v })}
            aoCarregar={(r) => mudar(e.chave, { razao_social: r.razaoSocial, cidade: r.municipio ?? e.cidade, uf: r.uf ?? e.uf })}
            ajuda="Buscar dados traz a razão social, a cidade e a UF."
          />
          <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <label className="campo">
              <span>Razão social *</span>
              <input value={e.razao_social} onChange={(ev) => mudar(e.chave, { razao_social: ev.target.value })} />
            </label>
            <CampoReais rotulo="Honorário (R$/mês)" valor={e.honorario_mensal} aoMudar={(n) => mudar(e.chave, { honorario_mensal: n })} />
          </div>
        </div>
      ))}
      <button
        type="button"
        className="btn self-start"
        onClick={() => aoMudar([...lista, { chave: proxChave++, cnpj: "", razao_social: "", cidade: "", uf: "", honorario_mensal: 0 }])}
      >
        <Icone nome="mais" className="h-4 w-4" />
        Incluir CNPJ
      </button>
    </fieldset>
  );
}

export function MontarProposta({
  oportunidade,
  revisando,
  aoFechar,
  aoConcluir,
}: {
  /** Sem oportunidade = proposta direta (cria a oportunidade já em "Proposta"). */
  oportunidade?: Oportunidade | null;
  /** Editar uma proposta já gerada (142): abre com os dados dela e grava como versão nova. */
  revisando?: PropostaMontada | null;
  aoFechar: () => void;
  aoConcluir: (id: string) => void;
}) {
  const { org, eu } = useOrg();
  const hoje = hojeISO();
  const [d, setD] = useState<DadosProposta>(() => (revisando ? propostaSalva(hoje, revisando.dados) : propostaInicial(hoje, oportunidade)));
  const [origem, setOrigem] = useState("indicacao");
  const [receita, setReceita] = useState<DadosCnpj | null>(null);
  const [extra, setExtra] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  // proposta direta com CNPJ que já tem oportunidade aberta: avisa uma vez para não duplicar (15/12/2026)
  const [duplicadaOk, setDuplicadaOk] = useState(false);
  const [ocupado, setOcupado] = useState<"previa" | "gerar" | null>(null);
  const idForm = useId();
  const direta = !oportunidade;
  const [outras, setOutras] = useState<LinhaEmpresa[]>(() =>
    (revisando?.dados.outras_empresas ?? []).map((e) => ({ ...e, chave: proxChave++ })),
  );
  // a proposta leva os demais CNPJs sem a chave de tela
  const dados = (): DadosProposta => ({ ...d, outras_empresas: outras.map(({ chave: _c, ...e }) => e) });
  const set = <K extends keyof DadosProposta>(k: K, v: DadosProposta[K]) => setD((x) => ({ ...x, [k]: v }));
  const txt = (k: keyof DadosProposta) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never);
  const inteiro = (k: keyof DadosProposta, min = 0) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(k, Math.max(min, Math.round(Number(e.target.value) || 0)) as never);
  const servicos = [...SERVICOS_PADRAO, ...d.servicos.filter((s) => !SERVICOS_PADRAO.includes(s))];

  const pdf = async () => gerarPropostaPdf(dados(), hoje, await carregarLogo(org.logo_url));
  const versao = revisando ? revisando.versao + 1 : null;
  const nomePdf = () =>
    `${nomeArquivo("Proposta", (d.empresa || d.razao_social).split(" ").slice(0, 3).join(" "), hoje)}${versao ? ` v${versao}` : ""}.pdf`;

  async function previa() {
    const p = pendenciasProposta(dados());
    if (p.length) return setErro(p.join(" "));
    setOcupado("previa");
    setErro(null);
    try {
      baixarBytes(await pdf(), nomePdf());
    } catch (e) {
      setErro(traduzirErro(e));
    } finally {
      setOcupado(null);
    }
  }

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    const p = pendenciasProposta(dados());
    if (p.length) return setErro(p.join(" "));
    setOcupado("gerar");
    setErro(null);
    try {
      const vazio = (s: string) => s.trim() || null;
      let id = oportunidade?.id;
      if (!id && !duplicadaOk && soDigitos(d.cnpj).length === 14) {
        const { data: iguais } = await supabase()
          .from("crm_oportunidades")
          .select("empresa, etapa, cnpj")
          .eq("org_id", org.id)
          .is("arquivado_em", null)
          .not("etapa", "in", "(ganho,perdido)");
        const igual = (iguais ?? []).find((x) => soDigitos(x.cnpj ?? "") === soDigitos(d.cnpj));
        if (igual) {
          setDuplicadaOk(true);
          setOcupado(null);
          return setErro(
            `Já existe a oportunidade “${igual.empresa}” com este CNPJ no funil. Para não duplicar, feche esta janela, abra a ficha dela e use Montar proposta (ou Editar). Se for mesmo outra, clique em Gerar proposta de novo.`,
          );
        }
      }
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
          valor_mensal: investimentoMensal(dados()),
          etapa: "proposta",
        });
      } else {
        if (["novo", "contato", "reuniao"].includes(oportunidade!.etapa)) await moverEtapa(id, "proposta");
        await atualizarOportunidade(id, { valor_mensal: investimentoMensal(dados()) });
      }
      const bytes = await pdf();
      const arq = await enviarArquivo(new File([bytes as BlobPart], nomePdf(), { type: "application/pdf" }), {
        org: org.id,
        app: "comercial",
        ref: id,
      });
      const v = await gravarPropostaMontada(org.id, id, arq.id, dados());
      await registrarAtividade({ id } as Oportunidade, {
        tipo: "nota",
        texto: `${revisando ? `Proposta revisada (versão ${v})` : `Proposta montada no HUB${direta ? " (proposta direta)" : ""}`}: investimento ${brl(investimentoMensal(dados()))}/mês${d.revisao_ativa ? ` + revisão tributária com ${d.exito_percentual}% de êxito` : ""}${outras.length ? ` (${outras.length + 1} CNPJs: ${[d.cnpj, ...outras.map((e) => e.cnpj)].filter(Boolean).join(", ")})` : ""}, válida até ${validadeAte(d, hoje).split("-").reverse().join("/")}.`,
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
      titulo={direta ? "Proposta direta" : revisando ? `Editar proposta (gera a versão ${versao})` : "Montar proposta"}
      descricao={
        direta
          ? "Monte a proposta sem passar pelas etapas do funil. A empresa entra no Comercial já em “Proposta”, com o PDF anexado e assinado pela MDC."
          : revisando
            ? revisando.versao
              ? `Abre com os dados da versão ${revisando.versao}. Ao gravar, sai um PDF novo assinado pela MDC; a versão anterior fica no histórico da ficha.`
              : "Dados lidos do PDF da proposta. Confira (principalmente os serviços) e grave: sai um PDF novo assinado pela MDC e a proposta passa a ter versões."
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
            {ocupado === "gerar" ? "Gerando…" : revisando ? "Gravar e baixar assinada" : "Gerar proposta"}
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
            <OutrasEmpresas lista={outras} aoMudar={setOutras} />
          </ColunaFormulario>
          <ColunaFormulario>
            <div className="grid gap-2 sm:grid-cols-2">
              <CampoReais rotulo={outras.length ? "Honorário do CNPJ principal (R$/mês)" : "Honorário mensal (R$)"} valor={d.honorario_mensal} aoMudar={(n) => set("honorario_mensal", n)} obrigatorio />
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
              <label className="campo">
                <span>Documentos do cliente até o dia</span>
                <input type="number" min={1} max={28} value={d.prazo_documentos} onChange={inteiro("prazo_documentos", 1)} />
              </label>
            </div>
            {outras.length > 0 && (
              <p className="rounded-md bg-[var(--fundo)] p-2 text-sm">
                Honorário mensal total ({outras.length + 1} CNPJs): <b className="text-[var(--marca)]">{brl(honorarioTotal(dados()))}</b>
              </p>
            )}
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
            <fieldset className="space-y-2 rounded-lg border border-[var(--borda)] p-3">
              <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold text-[var(--marca)]">
                <Icone nome="tendencia" className="h-4 w-4" />
                Serviços adicionais
              </legend>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4 accent-[var(--marca)]" checked={d.consultoria_ativa} onChange={(e) => set("consultoria_ativa", e.target.checked)} />
                Planejamento fiscal, contábil e gestão (consultoria mensal)
              </label>
              {d.consultoria_ativa && (
                <div className="grid gap-2 pl-6 sm:grid-cols-2">
                  <CampoReais rotulo="Valor da consultoria (R$/mês)" valor={d.consultoria_valor} aoMudar={(n) => set("consultoria_valor", n)} obrigatorio />
                  <label className="campo">
                    <span>Horas por semana</span>
                    <input type="number" min={0} value={d.consultoria_horas} onChange={inteiro("consultoria_horas")} />
                  </label>
                </div>
              )}
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4 accent-[var(--marca)]" checked={d.revisao_ativa} onChange={(e) => set("revisao_ativa", e.target.checked)} />
                Revisão tributária e auditoria (honorários de êxito)
              </label>
              {d.revisao_ativa && (
                <div className="grid gap-2 pl-6 sm:grid-cols-3">
                  <label className="campo">
                    <span>Êxito (%)</span>
                    <input type="number" min={1} max={50} value={d.exito_percentual} onChange={inteiro("exito_percentual", 1)} />
                  </label>
                  <label className="campo">
                    <span>Redução de carga (meses)</span>
                    <input type="number" min={1} value={d.exito_meses_reducao} onChange={inteiro("exito_meses_reducao", 1)} />
                  </label>
                  <label className="campo">
                    <span>Após o contrato (meses)</span>
                    <input type="number" min={0} value={d.exito_meses_cauda} onChange={inteiro("exito_meses_cauda")} />
                  </label>
                </div>
              )}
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
