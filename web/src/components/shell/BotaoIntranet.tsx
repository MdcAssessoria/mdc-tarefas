// Botão "Intranet" do menu do HUB: pede à Função conecta-entrar um passe assinado (pessoa, setor, cargo e papel) e
// abre o Ledgra Conecta numa aba nova já logado. A chave privada fica só nos segredos da Função.
"use client";
import { useState } from "react";
import { chamarFuncao } from "@/lib/funcoesEdge";
import { traduzirErro } from "@/lib/erros";
import { Icone } from "@/components/ui/Icone";

export function BotaoIntranet({ org, recolhido }: { org: string; recolhido: boolean }) {
  const [erro, setErro] = useState<string | null>(null);
  const [abrindo, setAbrindo] = useState(false);
  async function abrir() {
    setErro(null);
    // a aba abre já no clique (o celular bloqueia janela aberta depois de esperar o servidor)
    const aba = window.open("", "_blank");
    setAbrindo(true);
    try {
      const r = await chamarFuncao<{ url?: string }>("conecta-entrar", { corpo: { org } });
      if (!r.url || !/^https:\/\/[^/]+\/entrar#passe=/.test(r.url)) throw new Error("A intranet não devolveu a entrada.");
      if (aba) aba.location.replace(r.url);
      else window.location.assign(r.url);
    } catch (e) {
      aba?.close();
      setErro(traduzirErro(e));
    }
    setAbrindo(false);
  }
  return (
    <>
      <button onClick={abrir} disabled={abrindo} title="Intranet"
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] hover:bg-white/[0.05] hover:text-white disabled:opacity-60 ${recolhido ? "justify-center" : ""}`}>
        <Icone nome="megafone" className="h-[19px] w-[19px] shrink-0" />
        {!recolhido && <span className="truncate">{abrindo ? "Abrindo a intranet…" : "Intranet"}</span>}
        {!recolhido && <Icone nome="externo" className="ml-auto h-3.5 w-3.5 opacity-50" />}
      </button>
      {erro && !recolhido && <p role="alert" className="px-3 pb-1 text-[12px] text-red-200">{erro}</p>}
    </>
  );
}
