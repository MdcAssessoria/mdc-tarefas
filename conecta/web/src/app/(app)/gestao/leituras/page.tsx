// Painel de leitura geral: tudo que foi pedido para ler (documentos e comunicados), com filtro e Excel/PDF.
"use client";
import { ClipboardCheck } from "lucide-react";
import { Cabecalho } from "@/components/ui";
import { PainelLeitura } from "@/components/PainelLeitura";
import { useSessao } from "@/components/sessao";

export default function Leituras() {
  const s = useSessao();
  return (
    <>
      <Cabecalho icone={<ClipboardCheck size={20} />} titulo="Painel de leitura"
        sub={s.papel === "gestor" ? `Pessoas do setor ${s.setor ?? ""}` : "Todas as pessoas da empresa"} />
      <PainelLeitura titulo="Leituras" />
    </>
  );
}
