// Propostas montadas no HUB (migração 142): cada PDF gerado guarda os dados usados para que a proposta possa ser
// editada enquanto a oportunidade está aberta. Editar grava uma VERSÃO nova (novo PDF, versão + 1 no banco); as
// anteriores ficam como histórico. O número da versão é dado pelo banco (gatilho crm_proposta_conferir).
import { supabase } from "@/lib/supabase";
import { exigir } from "@/lib/exigir";
import type { Etapa } from "./crm";
import type { DadosProposta } from "./proposta";

export interface PropostaMontada {
  id: string;
  arquivo_id: string;
  versao: number;
  dados: Partial<DadosProposta>;
  criado_em: string;
}

export async function listarPropostasMontadas(oportunidade: string): Promise<PropostaMontada[]> {
  return exigir(
    await supabase()
      .from("crm_propostas")
      .select("id, arquivo_id, versao, dados, criado_em")
      .eq("oportunidade_id", oportunidade)
      .order("versao", { ascending: false }),
  ) as PropostaMontada[];
}

/** Grava os dados da proposta junto do PDF já anexado; devolve a versão que o banco deu. */
export async function gravarPropostaMontada(org: string, oportunidade: string, arquivo: string, dados: DadosProposta): Promise<number> {
  const r = exigir(
    await supabase()
      .from("crm_propostas")
      .insert({ org_id: org, oportunidade_id: oportunidade, arquivo_id: arquivo, versao: 1, dados: dados as never })
      .select("versao")
      .single(),
  ) as { versao: number };
  return r.versao;
}

/** Proposta só se edita com a oportunidade aberta (o banco confere de novo). */
export const propostaEditavel = (etapa: Etapa) => etapa !== "ganho" && etapa !== "perdido";
