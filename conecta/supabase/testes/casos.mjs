// Casos de teste do banco do Ledgra Conecta (rodados por rodar.mjs dentro de uma transação desfeita ao final).
// Cada caso prova o fluxo certo funcionando E o ataque/erro bloqueado.
const U = {
  admin: "00000000-0000-0000-0000-0000000000a1",
  gestor: "00000000-0000-0000-0000-0000000000b2",
  leitor: "00000000-0000-0000-0000-0000000000c3",
  outro: "00000000-0000-0000-0000-0000000000d4", // pessoa de outra empresa
};

async function servidor(db) {
  await db.exec("reset role");
  await db.exec("set request.jwt.claim.sub = ''");
  await db.exec("set request.jwt.claim.role = 'service_role'");
  await db.exec("set role service_role");
}
async function como(db, uid) {
  await db.exec("reset role");
  await db.exec(`set request.jwt.claim.sub = '${uid}'`);
  await db.exec("set request.jwt.claim.role = 'authenticated'");
  await db.exec("set role authenticated");
}
async function um(db, sql, params = []) {
  return (await db.query(sql, params)).rows[0];
}
function igual(real, esperado, msg) {
  if (String(real) !== String(esperado)) throw new Error(`${msg}: esperado ${esperado}, veio ${real}`);
}
// roda dentro de um savepoint: o erro esperado não derruba a transação do caso
async function deveFalhar(db, fn, trecho) {
  await db.exec("savepoint sp");
  try {
    await fn();
  } catch (e) {
    await db.exec("rollback to savepoint sp");
    if (trecho && !String(e.message).includes(trecho)) throw new Error(`falhou com outra mensagem: ${e.message}`);
    return;
  }
  throw new Error(`deveria ter falhado (${trecho})`);
}

let jti = 0;
async function entrar(db, uid, extra = {}) {
  await servidor(db);
  const p = {
    sistema: "hub-mdc", jti: `j${++jti}`, expira_em: new Date(Date.now() + 60000).toISOString(), user_id: uid,
    conta_externa: "mdc", conta_nome: "MDC Assessoria", id_externo: uid, nome: "Pessoa " + uid.slice(-2),
    email: `p${uid.slice(-2)}@mdc.com`, setor: "Fiscal", cargo: "Analista Fiscal Pleno", papel: "leitor", ...extra,
  };
  const r = await um(db, "select public.entrada_registrar($1::jsonb) r", [JSON.stringify(p)]);
  return r.r;
}

// Monta a conta MDC com admin, setor Fiscal, função Analista Fiscal, de-para do cargo, gestor e leitor.
async function base(db) {
  await db.exec("reset role");
  for (const [k, id] of Object.entries(U)) await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${k}@mdc.com`]);
  await entrar(db, U.admin, { papel: "admin", cargo: "Diretor", setor: "Diretoria" });
  await como(db, U.admin);
  const setor = (await um(db, "select public.setor_salvar($1::jsonb) id", [JSON.stringify({ numero: 4, sigla: "FIS", nome: "Fiscal" })])).id;
  const funcao = (await um(db, "select public.funcao_salvar($1::jsonb) id", [JSON.stringify({ nome: "Analista Fiscal", setor_id: setor })])).id;
  await db.query("select public.cargo_funcao_definir('Analista Fiscal Pleno', $1)", [funcao]);
  await entrar(db, U.gestor, { papel: "gestor", cargo: "Gestor Fiscal" });
  await entrar(db, U.leitor);
  return { setor, funcao };
}

// Envia o "arquivo" (registro no storage) e publica a versão, como a tela faz.
async function publicar(db, doc, extra = {}) {
  const caminho = (await um(db, "select public.documento_versao_caminho($1, 'pdf') c", [doc])).c;
  await db.query("insert into storage.objects (bucket_id, name) values ('documentos', $1)", [caminho]);
  const p = { arquivo: caminho, nome_arquivo: "x.pdf", tamanho: 1000, hash: "a".repeat(64), palavras: 400, paginas: 2, ...extra };
  return (await um(db, "select public.documento_versao_publicar($1, $2::jsonb) r", [doc, JSON.stringify(p)])).r;
}

export default [
  ["entrada pelo passe cria conta, pessoa, setor e função pelo cargo; passe repetido é recusado", async (db) => {
    const { funcao } = await base(db);
    await como(db, U.leitor);
    const s = (await um(db, "select public.minha_sessao() s")).s;
    igual(s.setor, "Fiscal", "setor pelo nome");
    igual(s.funcoes[0].id, funcao, "função pelo de-para do cargo");
    igual(s.papel, "leitor", "papel");
    await servidor(db);
    const p = { sistema: "hub-mdc", jti: "repetido", expira_em: new Date().toISOString(), user_id: U.leitor, conta_externa: "mdc", nome: "x", email: "x@x", papel: "leitor" };
    await um(db, "select public.entrada_registrar($1::jsonb)", [JSON.stringify(p)]);
    await deveFalhar(db, () => db.query("select public.entrada_registrar($1::jsonb)", [JSON.stringify(p)]), "já foi usado");
    await como(db, U.leitor);
    await deveFalhar(db, () => db.query("select public.entrada_registrar($1::jsonb)", [JSON.stringify({ ...p, jti: "z" })]), "permission denied");
  }],

  ["primeiro acesso: só o e-mail autorizado, uma vez", async (db) => {
    await db.exec("reset role");
    await db.query("insert into auth.users (id, email) values ($1, 'edvaldo@mdcassessoria.com'), ($2, 'intruso@x.com')", [U.admin, U.outro]);
    await como(db, U.outro);
    await deveFalhar(db, () => db.query("select public.primeiro_acesso_reivindicar()"), "não está autorizado");
    await como(db, U.admin);
    await db.query("select public.primeiro_acesso_reivindicar()");
    igual((await um(db, "select public.minha_sessao()->>'papel' p")).p, "admin", "vira admin");
    await deveFalhar(db, () => db.query("select public.primeiro_acesso_reivindicar()"), "não está autorizado");
  }],

  ["navegador não grava direto nas tabelas", async (db) => {
    await base(db);
    await como(db, U.admin);
    await deveFalhar(db, () => db.query("update public.pessoas set papel = 'admin'"), "permission denied");
    await deveFalhar(db, () => db.query("insert into public.ciencias (conta_id) values (gen_random_uuid())"), "permission denied");
  }],

  ["documento: código por setor e tipo; gestor de outro setor e leitor não criam", async (db) => {
    const { setor } = await base(db);
    await como(db, U.gestor);
    const d1 = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "POP", titulo: "Apuração do ICMS MG" })])).id;
    const d2 = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "POP", titulo: "Guia ST" })])).id;
    igual((await um(db, "select codigo from public.documentos where id = $1", [d1])).codigo, "FIS-POP-001", "código 1");
    igual((await um(db, "select codigo from public.documentos where id = $1", [d2])).codigo, "FIS-POP-002", "código 2");
    await como(db, U.leitor);
    await deveFalhar(db, () => db.query("select public.documento_salvar($1::jsonb)", [JSON.stringify({ setor_id: setor, tipo: "POP", titulo: "Xxx" })]), "seu setor");
  }],

  ["matriz obrigatória gera leitura; ciência exige páginas e tempo; registro imutável", async (db) => {
    const { setor, funcao } = await base(db);
    await como(db, U.gestor);
    const doc = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "NOR", titulo: "Fechamento fiscal" })])).id;
    const r = await publicar(db, doc);
    igual(r.tempo_minimo, 120, "400 palavras a 200/min = 120 s");
    await db.query("select public.matriz_definir($1, $2, 'obrigatorio')", [doc, funcao]);
    await como(db, U.leitor);
    const pend = await db.query("select * from public.minhas_pendencias()");
    igual(pend.rows.length, 1, "uma pendência");
    const leitura = pend.rows[0].leitura_id;
    await deveFalhar(db, () => db.query("select public.ciencia_registrar($1, '{\"segundos_ativos\":999,\"paginas_vistas\":2}')", [leitura]), "Abra o documento");
    await db.query("select public.leitura_abrir($1)", [leitura]);
    await deveFalhar(db, () => db.query("select public.ciencia_registrar($1, '{\"segundos_ativos\":999,\"paginas_vistas\":1}')", [leitura]), "última página");
    await deveFalhar(db, () => db.query("select public.ciencia_registrar($1, '{\"segundos_ativos\":999,\"paginas_vistas\":2}')", [leitura]), "tempo mínimo");
    // simula a abertura há 3 minutos (servidor)
    await db.exec("reset role");
    await db.query("update public.leituras set aberta_em = now() - interval '3 minutes' where id = $1", [leitura]);
    await como(db, U.leitor);
    await deveFalhar(db, () => db.query("select public.ciencia_registrar($1, '{\"segundos_ativos\":30,\"paginas_vistas\":2}')", [leitura]), "tempo mínimo");
    await db.query("select public.ciencia_registrar($1, '{\"segundos_ativos\":130,\"paginas_vistas\":2,\"dispositivo\":\"teste\"}')", [leitura]);
    igual((await db.query("select * from public.minhas_pendencias()")).rows.length, 0, "sem pendência");
    await db.exec("reset role");
    await deveFalhar(db, () => db.query("delete from public.ciencias"), "não pode ser alterado");
    await como(db, U.gestor);
    const painel = await db.query("select * from public.painel_leituras($1)", [doc]);
    igual(painel.rows[0].situacao, "lida", "gestor vê no painel");
  }],

  ["versão nova pede nova leitura; leitor de outra função não vê o documento", async (db) => {
    const { setor, funcao } = await base(db);
    await como(db, U.gestor);
    const doc = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "POL", titulo: "Política de prazos" })])).id;
    await publicar(db, doc);
    await db.query("select public.matriz_definir($1, $2, 'obrigatorio')", [doc, funcao]);
    await deveFalhar(db, () => publicar(db, doc, { mudancas: "" }), "o que mudou");
    await publicar(db, doc, { mudancas: "Prazo do dia 10 para o dia 8" });
    await como(db, U.leitor);
    const pend = await db.query("select * from public.minhas_pendencias()");
    igual(pend.rows.length, 1, "uma pendência só (a da versão 2)");
    igual(pend.rows[0].versao, 2, "versão 2");
    await db.exec("reset role");
    await db.query("insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e5', 'e5@mdc.com')");
    await entrar(db, "00000000-0000-0000-0000-0000000000e5", { cargo: "Recepcionista", setor: "Recepção" });
    await como(db, "00000000-0000-0000-0000-0000000000e5");
    igual((await db.query("select * from public.documentos")).rows.length, 0, "não enxerga");
    igual((await db.query("select * from storage.objects where bucket_id = 'documentos'")).rows.length, 0, "não lê o arquivo");
  }],

  ["outra empresa não enxerga nada da MDC", async (db) => {
    const { setor } = await base(db);
    await como(db, U.gestor);
    await db.query("select public.documento_salvar($1::jsonb)", [JSON.stringify({ setor_id: setor, tipo: "POL", titulo: "Política interna" })]);
    await entrar(db, U.outro, { conta_externa: "outra", conta_nome: "Outra Ltda", papel: "admin" });
    await como(db, U.outro);
    igual((await db.query("select * from public.documentos")).rows.length, 0, "documentos");
    igual((await db.query("select * from public.setores")).rows.length, 0, "setores");
    igual((await db.query("select * from public.pessoas")).rows.length, 1, "só ela mesma");
    await deveFalhar(db, () => db.query("select public.matriz_definir((select id from public.documentos limit 1), gen_random_uuid(), 'consulta')"), "não encontrado");
  }],

  ["comunicado: gestor só para o próprio setor; ciência gera leitura para o público; retirar dispensa", async (db) => {
    const { setor } = await base(db);
    await como(db, U.gestor);
    await deveFalhar(db, () => db.query("select public.comunicado_salvar($1::jsonb)", [JSON.stringify({ titulo: "Aviso geral", texto: "Texto do aviso", publico_todos: true })]), "diretoria");
    const prazo = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
    const c = (await um(db, "select public.comunicado_salvar($1::jsonb) id", [JSON.stringify({
      titulo: "Mudança no fechamento", texto: "O fechamento passa para o dia 8.", publico_todos: false,
      publico: [{ tipo: "setor", alvo_id: setor }], exige_ciencia: true, prazo })])).id;
    const r = (await um(db, "select public.comunicado_publicar($1) r", [c])).r;
    igual(r.leituras, 2, "gestor e leitor do Fiscal");
    await como(db, U.leitor);
    igual((await db.query("select * from public.comunicados")).rows.length, 1, "leitor vê");
    await como(db, U.admin); // admin não é do Fiscal, mas é diretoria: vê
    igual((await db.query("select * from public.comunicados")).rows.length, 1, "diretoria vê");
    await como(db, U.leitor);
    await deveFalhar(db, () => db.query("select public.comunicado_retirar($1, 'não quero')", [c]), "Só quem publicou");
    await como(db, U.gestor);
    await db.query("select public.comunicado_retirar($1, 'publicado por engano')", [c]);
    await como(db, U.leitor);
    igual((await db.query("select * from public.minhas_pendencias()")).rows.length, 0, "leitura dispensada");
  }],

  ["obsoleto dispensa leituras; tempo reduzido exige motivo", async (db) => {
    const { setor, funcao } = await base(db);
    await como(db, U.gestor);
    const doc = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "MOD", titulo: "Modelo de carta" })])).id;
    await deveFalhar(db, () => publicar(db, doc, { tempo_minimo: 20 }), "informe o motivo");
    await publicar(db, doc, { tempo_minimo: 20, tempo_motivo: "Só um formulário" });
    await db.query("select public.matriz_definir($1, $2, 'obrigatorio')", [doc, funcao]);
    await db.query("select public.documento_situacao($1, 'obsoleto', 'substituído pelo modelo novo')", [doc]);
    await como(db, U.leitor);
    igual((await db.query("select * from public.minhas_pendencias()")).rows.length, 0, "dispensada");
  }],

  ["arquivo só entra na pasta do documento do setor do gestor", async (db) => {
    const { setor } = await base(db);
    await como(db, U.gestor);
    const doc = (await um(db, "select public.documento_salvar($1::jsonb) id", [JSON.stringify({ setor_id: setor, tipo: "POP", titulo: "Procedimento X" })])).id;
    const caminho = (await um(db, "select public.documento_versao_caminho($1, 'pdf') c", [doc])).c;
    await db.query("insert into storage.objects (bucket_id, name) values ('documentos', $1)", [caminho]);
    await deveFalhar(db, () => db.query("insert into storage.objects (bucket_id, name) values ('documentos', 'qualquer/coisa.pdf')"), "row-level security");
    await como(db, U.leitor);
    await deveFalhar(db, () => db.query("insert into storage.objects (bucket_id, name) values ('documentos', $1)", [caminho.replace("_v01", "_v09")]), "row-level security");
  }],
];
