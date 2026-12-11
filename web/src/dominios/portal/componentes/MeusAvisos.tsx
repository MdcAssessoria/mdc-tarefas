// Portal do Cliente › Documentos › Meus avisos: a própria pessoa diz por onde quer o aviso de documento novo na caixa
// (e-mail, WhatsApp) e informa o celular. Grava por portal_contato_salvar (139), que só aceita o próprio e-mail.
"use client";

import { useCallback, useState } from "react";
import { supabase } from "@/lib/supabase";
import { exigir } from "@/lib/exigir";
import { traduzirErro } from "@/lib/erros";
import { useConsulta } from "@/lib/useConsulta";
import { Icone } from "@/components/ui/Icone";
import type { EmpresaPortal } from "../tipos";

interface Contato {
  email: string;
  celular: string | null;
  avisar_email: boolean;
  avisar_whatsapp: boolean;
}

/** "5511999998888" → "(11) 99999-8888" para mostrar no campo. */
function celularBR(c: string | null) {
  const n = (c ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return n;
}

export function MeusAvisos({ emp }: { emp: EmpresaPortal }) {
  const consulta = useConsulta(
    useCallback(async () => {
      const sb = supabase();
      const { data: u } = await sb.auth.getUser();
      const r = await sb
        .from("portal_usuarios")
        .select("email,celular,avisar_email,avisar_whatsapp")
        .eq("cliente_id", emp.cliente_id)
        .eq("user_id", u.user?.id ?? "")
        .maybeSingle();
      return exigir(r) as Contato | null;
    }, [emp.cliente_id]),
  );
  const c = consulta.dados;
  return (
    <section className="cartao h-fit p-4" aria-label="Meus avisos">
      <h2 className="flex items-center gap-2 font-semibold text-[var(--marca)]">
        <Icone nome="sino" className="h-4 w-4" />
        Meus avisos
      </h2>
      <p className="mb-3 text-xs text-neutral-500">
        Quando a MDC publicar um documento, avisamos você aqui no Portal e pelos canais marcados.
      </p>
      {consulta.erro ? (
        <p className="text-sm text-red-700">{consulta.erro}</p>
      ) : !c ? (
        <p className="text-sm text-neutral-500">Carregando…</p>
      ) : (
        <FormAvisos
          key={`${c.email}-${c.celular}-${c.avisar_email}-${c.avisar_whatsapp}`}
          emp={emp}
          inicial={c}
          aoSalvar={consulta.recarregar}
        />
      )}
    </section>
  );
}

function FormAvisos({ emp, inicial, aoSalvar }: { emp: EmpresaPortal; inicial: Contato; aoSalvar: () => void }) {
  const [celular, setCelular] = useState(celularBR(inicial.celular));
  const [email, setEmail] = useState(inicial.avisar_email);
  const [zap, setZap] = useState(inicial.avisar_whatsapp);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const n = celular.replace(/\D/g, "");
    if (n && n.length !== 10 && n.length !== 11) return setMsg({ ok: false, texto: "Celular com DDD: 10 ou 11 números." });
    setOcupado(true);
    const { error } = await supabase().rpc("portal_contato_salvar", {
      p_cliente: emp.cliente_id,
      p_email: inicial.email,
      p_celular: n,
      p_avisar_email: email,
      p_avisar_whatsapp: zap,
    });
    setOcupado(false);
    if (error) return setMsg({ ok: false, texto: traduzirErro(error) });
    setMsg({ ok: true, texto: "Avisos atualizados." });
    aoSalvar();
  }
  return (
    <form onSubmit={(e) => void salvar(e)} className="space-y-2 text-sm">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} />
        <span className="min-w-0 break-all">Por e-mail ({inicial.email})</span>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={zap} onChange={(e) => setZap(e.target.checked)} />
        Por WhatsApp
      </label>
      <label className="campo">
        <span>Celular com DDD</span>
        <input inputMode="tel" value={celular} onChange={(e) => setCelular(e.target.value)} placeholder="(11) 99999-9999" />
      </label>
      {msg && <p className={msg.ok ? "text-emerald-800" : "text-red-700"}>{msg.texto}</p>}
      <button className="btn" type="submit" disabled={ocupado}>
        <Icone nome="check" className="h-4 w-4" />
        {ocupado ? "Salvando…" : "Salvar avisos"}
      </button>
    </form>
  );
}
