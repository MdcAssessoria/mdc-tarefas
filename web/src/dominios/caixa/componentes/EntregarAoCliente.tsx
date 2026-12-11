// Entregar ao cliente na conclusão da tarefa (pedido do Edvaldo, 11/12/2026: "conectar o portal no HUB"). Quando uma
// tarefa de cliente é concluída e tem anexos que ainda não estão no Portal, esta janela pergunta se entrega — todos já
// vêm marcados. Entregar = hub_arquivos.visivel_cliente = true; o banco (139) publica na caixa do cliente com a área do
// setor da tarefa e a competência dela, e avisa todas as pessoas do cliente (sino, e-mail, WhatsApp).
// Ninguém publica sem confirmar: é a regra de sigilo do plano (a equipe decide, o sistema só sugere).
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { exigir } from "@/lib/exigir";
import { traduzirErro } from "@/lib/erros";
import { useConsulta } from "@/lib/useConsulta";
import { fmtTamanho } from "@/lib/arquivos/armazenamento";
import { plural } from "@/lib/formato/numero";
import { Icone } from "@/components/ui/Icone";
import { Modal } from "@/components/ui/Modal";

interface Anexo {
  id: string;
  nome: string;
  tamanho: number | null;
}

export function EntregarAoCliente({
  tarefaId,
  titulo,
  clienteId,
  nomeCliente,
  aoFechar,
  aoEntregar,
}: {
  tarefaId: string;
  titulo: string;
  clienteId: string;
  nomeCliente: string;
  aoFechar: () => void;
  aoEntregar: (quantos: number) => void;
}) {
  const consulta = useConsulta(
    useCallback(async () => {
      const sb = supabase();
      const [a, p] = await Promise.all([
        sb
          .from("hub_arquivos")
          .select("id,nome,tamanho")
          .eq("app", "tarefas")
          .eq("ref_id", tarefaId)
          .eq("visivel_cliente", false)
          .is("retirado_em", null)
          .order("enviado_em"),
        sb.from("portal_usuarios").select("user_id", { count: "exact", head: true }).eq("cliente_id", clienteId).eq("ativo", true),
      ]);
      return { anexos: (exigir(a) as Anexo[]) ?? [], pessoas: p.count ?? 0 };
    }, [tarefaId, clienteId]),
  );
  const [desmarcados, setDesmarcados] = useState<ReadonlySet<string>>(new Set());
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const dados = consulta.dados;
  // sem anexo para entregar (ou erro ao ler): fecha sem incomodar ninguém
  const nadaAEntregar = !!consulta.erro || (!!dados && !dados.anexos.length);
  useEffect(() => {
    if (nadaAEntregar) aoFechar();
  }, [nadaAEntregar, aoFechar]);
  if (!dados || nadaAEntregar) return null;
  const escolhidos = dados.anexos.filter((a) => !desmarcados.has(a.id));

  async function entregar() {
    if (!escolhidos.length) return setErro("Marque pelo menos um arquivo ou clique em Agora não.");
    setOcupado(true);
    const { error } = await supabase()
      .from("hub_arquivos")
      .update({ visivel_cliente: true })
      .in(
        "id",
        escolhidos.map((a) => a.id),
      );
    setOcupado(false);
    if (error) return setErro(traduzirErro(error));
    aoEntregar(escolhidos.length);
  }

  return (
    <Modal
      titulo="Entregar ao cliente?"
      descricao={`A tarefa “${titulo}” foi concluída. Os anexos marcados vão para a caixa de ${nomeCliente} no Portal.`}
      aoFechar={aoFechar}
      avisoRodape={erro && <span className="text-sm text-red-700">{erro}</span>}
      rodape={
        <>
          <button className="btn-primario" onClick={() => void entregar()} disabled={ocupado}>
            <Icone nome="enviar" className="h-4 w-4" />
            {ocupado ? "Entregando…" : "Entregar ao cliente"}
          </button>
          <button className="btn" onClick={aoFechar} disabled={ocupado}>
            <Icone nome="voltar" className="h-4 w-4" />
            Agora não
          </button>
        </>
      }
    >
      <ul className="space-y-2 text-sm">
        {dados.anexos.map((a) => (
          <li key={a.id}>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!desmarcados.has(a.id)}
                onChange={() =>
                  setDesmarcados((s) => {
                    const n = new Set(s);
                    if (n.has(a.id)) n.delete(a.id);
                    else n.add(a.id);
                    return n;
                  })
                }
              />
              <Icone nome="clipe" className="h-4 w-4 shrink-0 text-neutral-500" />
              <span className="min-w-0 break-all">{a.nome}</span>
              {a.tamanho != null && <span className="shrink-0 text-xs text-neutral-500">{fmtTamanho(a.tamanho)}</span>}
            </label>
          </li>
        ))}
      </ul>
      <p className="text-xs text-neutral-500">
        {dados.pessoas
          ? `${plural(dados.pessoas, "pessoa do cliente recebe", "pessoas do cliente recebem")} o aviso no Portal, por e-mail e por WhatsApp.`
          : "Ninguém deste cliente tem acesso ao Portal ainda: o documento fica guardado na caixa e aparece quando o acesso for liberado (Atendimento → Acessos do portal)."}
      </p>
    </Modal>
  );
}
