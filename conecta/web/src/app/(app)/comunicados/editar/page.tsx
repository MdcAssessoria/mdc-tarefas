// Escrever comunicado (rascunho → publicar). Público: todos (diretoria) ou setores, funções e pessoas.
"use client";
import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Megaphone, Save, Send, Trash2 } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { hojeISO, somarDias } from "@/lib/formato";
import { BotaoAcao, Cabecalho, Mensagem } from "@/components/ui";
import { ehDiretoria, useSessao } from "@/components/sessao";

interface Opcao { id: string; nome: string; setor_id?: string | null }
interface Form { id?: string; titulo: string; texto: string; urgencia: string; destaque: boolean; publico_todos: boolean;
  publico: { tipo: string; alvo_id: string }[]; valido_ate: string; exige_ciencia: boolean; prazo: string }

function Editor() {
  const id = useSearchParams().get("id");
  const s = useSessao();
  const carga = useConsulta(useCallback(async () => {
    const db = supabase();
    const [setores, funcoes, pessoas] = await Promise.all([
      db.from("setores").select("id, nome").eq("ativo", true).order("numero"),
      db.from("funcoes").select("id, nome, setor_id").eq("ativa", true).order("nome"),
      db.from("pessoas").select("id, nome, setor_id").eq("ativa", true).order("nome"),
    ]);
    let form: Form = { titulo: "", texto: "", urgencia: "normal", destaque: false, publico_todos: ehDiretoria(s),
      publico: s.papel === "gestor" && s.setor_id ? [{ tipo: "setor", alvo_id: s.setor_id }] : [], valido_ate: "", exige_ciencia: false, prazo: somarDias(hojeISO(), 7) };
    if (id) {
      const c = exigir(await db.from("comunicados").select("*").eq("id", id).single()) as Form & Record<string, unknown>;
      const pub = exigir(await db.from("comunicado_publico").select("tipo, alvo_id").eq("comunicado_id", id)) as Form["publico"];
      form = { id, titulo: c.titulo, texto: c.texto, urgencia: c.urgencia, destaque: c.destaque, publico_todos: c.publico_todos,
        publico: pub, valido_ate: (c.valido_ate as string) ?? "", exige_ciencia: c.exige_ciencia, prazo: (c.prazo as string) ?? form.prazo };
    }
    return { setores: exigir(setores) as Opcao[], funcoes: exigir(funcoes) as Opcao[], pessoas: exigir(pessoas) as Opcao[], form };
  }, [id, s]));
  if (carga.carregando) return <p className="text-sm text-suave">Carregando…</p>;
  if (carga.erro || !carga.dados) return <Mensagem tipo="erro">{carga.erro}</Mensagem>;
  return <FormComunicado key={id ?? "novo"} {...carga.dados} />;
}

function FormComunicado({ form: inicial, setores, funcoes, pessoas }: { form: Form; setores: Opcao[]; funcoes: Opcao[]; pessoas: Opcao[] }) {
  const s = useSessao();
  const router = useRouter();
  const [f, setF] = useState(inicial);
  const [erro, setErro] = useState<string | null>(null);
  const dir = ehDiretoria(s);
  const meus = <T extends Opcao>(l: T[], tipo: string) => (dir ? l : l.filter((o) => (tipo === "setor" ? o.id : o.setor_id) === s.setor_id));
  const marcado = (tipo: string, id: string) => f.publico.some((p) => p.tipo === tipo && p.alvo_id === id);
  const alternar = (tipo: string, id: string) =>
    setF({ ...f, publico: marcado(tipo, id) ? f.publico.filter((p) => !(p.tipo === tipo && p.alvo_id === id)) : [...f.publico, { tipo, alvo_id: id }] });

  async function salvar(publicar: boolean) {
    setErro(null);
    try {
      const novoId = await rpc<string>("comunicado_salvar", { p: f });
      if (publicar) {
        const r = await rpc<{ codigo: string }>("comunicado_publicar", { p_id: novoId });
        router.replace(`/comunicados/${novoId}?publicado=${encodeURIComponent(r.codigo)}`);
      } else router.replace(`/comunicados/editar?id=${novoId}&salvo=1`);
      setF({ ...f, id: novoId });
    } catch (e) { setErro(traduzirErro(e)); }
  }

  const grupo = (titulo: string, tipo: string, lista: Opcao[]) => !!lista.length && (
    <fieldset className="rounded-lg border border-borda p-3"><legend className="px-1 text-xs font-semibold text-suave">{titulo}</legend>
      <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
        {lista.map((o) => (
          <label key={o.id} className={`cursor-pointer rounded-full px-3 py-1 text-xs ring-1 ${marcado(tipo, o.id) ? "bg-marca text-white ring-marca" : "ring-borda"}`}>
            <input type="checkbox" className="sr-only" checked={marcado(tipo, o.id)} onChange={() => alternar(tipo, o.id)} />{o.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <>
      <Cabecalho icone={<Megaphone size={20} />} titulo={f.id ? "Rascunho do comunicado" : "Novo comunicado"}
        acoes={<button className="btn" onClick={() => router.push("/comunicados")}><ArrowLeft size={14} />Comunicados</button>} />
      <form id="form-com" className="grid gap-4 lg:grid-cols-[2fr_1fr]" onSubmit={(e) => e.preventDefault()}>
        <div className="cartao space-y-3">
          <label className="campo"><span>Título</span><input className="entrada" required maxLength={150} value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></label>
          <label className="campo"><span>Texto</span>
            <textarea className="entrada min-h-[260px]" required value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })}
              placeholder="Escreva o comunicado. Linhas em branco separam parágrafos." />
          </label>
        </div>
        <div className="cartao space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="campo"><span>Urgência</span><select className="entrada" value={f.urgencia} onChange={(e) => setF({ ...f, urgencia: e.target.value })}>
              <option value="normal">Normal</option><option value="urgente">Urgente</option></select></label>
            <label className="campo"><span>Mostrar até</span><input type="date" className="entrada" value={f.valido_ate} onChange={(e) => setF({ ...f, valido_ate: e.target.value })} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.destaque} onChange={(e) => setF({ ...f, destaque: e.target.checked })} />Destaque no mural</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.exige_ciencia} onChange={(e) => setF({ ...f, exige_ciencia: e.target.checked })} />Exigir &quot;Li e estou ciente&quot;</label>
          {f.exige_ciencia && <label className="campo"><span>Prazo da ciência</span><input type="date" required className="entrada" value={f.prazo} min={hojeISO()} onChange={(e) => setF({ ...f, prazo: e.target.value })} /></label>}
          <p className="pt-2 text-sm font-semibold text-marca">Para quem</p>
          {dir && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.publico_todos} onChange={(e) => setF({ ...f, publico_todos: e.target.checked })} />Todos da empresa</label>}
          {!f.publico_todos && <>{grupo("Setores", "setor", meus(setores, "setor"))}{grupo("Funções", "funcao", meus(funcoes, "funcao"))}{grupo("Pessoas", "pessoa", meus(pessoas, "pessoa"))}</>}
        </div>
      </form>
      {erro && <div className="mt-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <BotaoAcao icone={<Send size={16} />} aoClicar={() => salvar(true)} desabilitado={f.titulo.trim().length < 3 || f.texto.trim().length < 3}>Publicar</BotaoAcao>
        <BotaoAcao classe="btn" icone={<Save size={16} />} aoClicar={() => salvar(false)} desabilitado={f.titulo.trim().length < 3 || f.texto.trim().length < 3}>Salvar rascunho</BotaoAcao>
        {f.id && <BotaoAcao classe="btn-perigo" icone={<Trash2 size={16} />} aoClicar={async () => {
          try { await rpc("comunicado_excluir", { p_id: f.id }); router.replace("/comunicados"); } catch (e) { setErro(traduzirErro(e)); }
        }}>Excluir rascunho</BotaoAcao>}
      </div>
    </>
  );
}

export default function Pagina() {
  return <Suspense><Editor /></Suspense>;
}
