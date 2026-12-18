# 5. Segurança e acessos

> **Resumo:** quem pode ver ou mudar cada dado é decidido **no banco**, não na tela. A tela só esconde botões
> por conveniência. Toda regra de verdade está nas políticas RLS e nas funções `app.hub_pode` (equipe da MDC)
> e `app.portal_pode` (usuário do cliente). Se você mexer só na tela, a segurança não muda.

## 5.1 Os três tipos de pessoa

```mermaid
flowchart LR
    subgraph MDC["Equipe da MDC (tabela membros)"]
        A[Administrador<br/>vê e faz tudo]
        G[Gestor / Analista<br/>vê o que o perfil libera]
        T[TV<br/>só o painel]
    end
    subgraph CLI["Cliente (tabela portal_usuarios)"]
        C[Usuário do cliente<br/>só as empresas dele<br/>e só as permissões dele]
    end
    A -->|cadastra e convida| G
    A -->|convida pelo Portal| C
```

| Quem | Onde fica | Como o banco decide |
| --- | --- | --- |
| Administrador | `membros.papel = 'admin'` | `app.hub_pode` devolve sempre verdadeiro |
| Gestor, analista | `membros` + `hub_perfis` + `hub_acessos` | `app.hub_pode(org, app, nível)` olha o acesso daquele app e o nível |
| TV | `membros.papel = 'tv'` | Só lê o painel de tarefas |
| Usuário do cliente | `portal_usuarios` (uma linha por empresa) | `app.portal_pode(cliente, permissão)` |

## 5.2 Níveis de acesso a cada ferramenta

Cada ferramenta do HUB (`hub_apps.slug`: `tarefas`, `clientes`, `societario`, `demonstrativos`, `atendimento`,
`vencimentos`, `comercial`, `crm`, `config`, `hub`, `financeiro`, `licencas`...) tem três níveis, do menor para o maior:

| Nível | Peso | Pode |
| --- | --- | --- |
| `ver` | 1 | Consultar |
| `operar` | 2 | Criar e alterar no dia a dia |
| `gerir` | 3 | Configurar, excluir, publicar |

O **perfil** (`hub_perfis.apps`, ex.: `{"tarefas":"operar","demonstrativos":"ver"}`) é a forma normal de dar
acesso: ao trocar o perfil de uma pessoa, gatilhos regravam `hub_acessos` dela. O administrador não usa perfil.

**Desde a 039 (02/11/2026)**, só o administrador define o que cada pessoa vê, de dois jeitos, no cadastro e na edição
(Pessoas e acessos): **módulos escolhidos um a um** (`hub_convidar(..., p_apps)`, `hub_editar_membro(..., p_apps)` e
`hub_definir_acessos`, que troca todos de uma vez e tira a pessoa do perfil) ou **perfil pronto** (muda junto com o
perfil). Convite com módulos escolhidos não ganha o Tarefas padrão. O banco também passou a exigir o módulo em duas
tabelas que só olhavam o papel: `tarefas` (ver para ler, operar para criar e mudar) e `hub_arquivos` (anexo só para
quem tem o módulo dele, por `app.arquivo_pode`). Testes: `supabase/testes/93_base_039.sql` e `94_acesso_039.sql`.

**Módulo desligado (143, 18/12/2026):** `app.validar_apps_equipe` ignora módulo com `hub_apps.status = 'desligado'`
(não grava e não trava o resto) e só recusa slug que não existe no catálogo. Antes, quem tinha um módulo desligado
depois de liberado (Licenças, Vencimentos...) não podia ser editado: a tela devolvia a lista e o banco barrava tudo.
A 143 limpou esses módulos de `hub_acessos` e `hub_perfis` (cópia em `app.bkp_20261218_hub_acessos` e
`app.bkp_20261218_hub_perfis`). Na tela, `semModulosDesligados` (`web/src/dominios/acessos/modulos.ts`) tira os
desligados ao abrir **Editar pessoa** e o **perfil**. Religar um módulo não devolve as liberações antigas: restaurar
pela cópia ou liberar de novo pela tela.

## 5.3 Como uma tela lê um dado (o caminho da segurança)

```mermaid
sequenceDiagram
    participant Tela as Tela (navegador)
    participant SB as Supabase (API)
    participant RLS as Política RLS
    participant F as app.hub_pode
    Tela->>SB: select * from tarefas where org_id = X
    SB->>RLS: usuário logado = auth.uid()
    RLS->>F: hub_pode(X, 'tarefas', 'ver')?
    F-->>RLS: sim / não
    RLS-->>Tela: só as linhas permitidas
```

Para gravar, a política de `insert/update` costuma exigir `operar`; para excluir, `gerir`. Operações com regra
de negócio (convidar, publicar balancete, transferir trabalho) passam por funções `public.*` que conferem a
permissão na primeira linha.

## 5.4 Acesso novo: senha provisória (desde 12/11/2026)

> **Endereço do link (16/11/2026):** todo link que vai para outra pessoa (senha provisória, convite, assinatura de
> contrato, convite da família, TV, QR do app) sai no endereço oficial **https://hub.mdcassessoria.com/hub-mdc/…**,
> mesmo quando quem gera abriu o HUB por `mdc-tarefas.vercel.app`. Na tela: `origemPublica()` / `enderecoHub()`
> (`web/src/lib/caminho.ts`); na Edge Function `convite`: segredo opcional `HUB_ENDERECO`, senão o oficial. Só o
> computador de desenvolvimento (localhost) mantém o endereço local.

Ninguém cria conta sozinho: o cadastro público está desligado. O e-mail de convite pela Microsoft ficou complexo de
configurar, então o acesso passou a ser por **senha provisória** (migração 071, decisão do Edvaldo):

1. O administrador cadastra a pessoa (Pessoas e acessos › Cadastrar pessoa, ou o acesso de cliente no Portal).
2. O administrador **digita a senha provisória** (8 a 72 caracteres) ou deixa em branco para o HUB gerar uma aleatória
   (`Mdc-XXXX-0000`). A senha aparece uma vez só, com
   "Enviar pelo WhatsApp" e "Copiar mensagem" (endereço, e-mail e senha). Quem pode gerar: `hub_pode_senha_provisoria`
   (equipe: administrador da organização; Portal: gestor ou Atendimento › gerir). A Função `convite`
   (`{ senha_provisoria: true }`) cria a conta (`admin.createUser`, já confirmada; os gatilhos de convite ligam à
   organização ou às empresas do Portal) ou troca a senha de quem já tem conta, e grava `app_metadata.trocar_senha`.
3. No primeiro acesso, o login vê a marca e abre "Crie sua senha"; o `OrgProvider` e o Portal também mandam para
   `/login?trocar=1` enquanto a marca existir. Ao salvar, `hub_senha_trocada()` tira a marca da própria conta e a sessão é
   renovada. **103 (SEG-04):** a Função `convite` guarda o resumo (md5 do `encrypted_password`) da provisória em
   `app.senha_provisoria` por `hub_senha_provisoria_marcar` (só `service_role`); `hub_senha_trocada()` recusa enquanto o
   resumo for o mesmo ("Crie a sua senha nova") e, sem resumo, pede uma provisória nova. A tela também recusa a nova igual
   à provisória digitada no login.
4. Senha esquecida: "Esqueci a senha" orienta a pedir ao administrador, que usa **Redefinir senha** na linha da pessoa
   (gera outra provisória; a anterior deixa de valer). Na lista, conta com senha provisória aparece como "Aguardando criar
   a senha" (`hub_situacao_contas`).
5. Vários de uma vez (14/11/2026): **Liberar acesso de quem falta** (ao lado de "Cadastrar pessoa") lista os convites sem
   conta e quem nunca entrou já marcados, e quem já entrou desmarcado (para quem entrou pelo link e a senha não gravou).
   O HUB gera uma senha por pessoa, uma de cada vez, pela mesma Função `convite`, e mostra cada uma só nessa hora, com
   "Enviar pelo WhatsApp" e "Copiar mensagem". Ficam de fora a própria pessoa, o Painel TV e quem não tem e-mail
   (regra em `dominios/acessos/liberarAcessos.ts`, com teste).

O caminho por e-mail continua no código: com os segredos `GRAPH_*` (aplicativo "HUB-MDC envio de e-mails" já registrado
no Entra, ID `d0840295-11fd-45b5-8f9c-5a02de661dfa`), a Função `convite` manda o e-mail pela caixa `hub@` (Microsoft Graph,
`supabase/functions/_email`). Falta só a permissão Mail.Send restrita à caixa (RBAC do Exchange, seção 7.7) e os segredos.

**Trocar a própria senha (30/11/2026):** o cadeado ao lado do "Sair" (`components/shell/TrocarSenha.tsx`) vale para todo
perfil, inclusive o administrador: confere a senha atual num cliente Supabase à parte (sem guardar sessão) e troca por
`auth.updateUser`. A janela de senha provisória continua recusando a própria conta. **Esqueci a senha** manda o link por
e-mail (`resetPasswordForEmail`, volta em `/login?redefinir=1`, modo "nova", que também chama `hub_senha_trocada`);
a resposta é a mesma com ou sem conta. Regras em `lib/senhaProvisoria.ts` (`problemaSenhaNova`, com teste).

## 5.5 Cuidados que valem para qualquer mudança

- **Nunca** use a chave `service_role` no navegador. O app usa só a chave publicável (pública por natureza).
- Funções Edge pegam as chaves só por `_compartilhado/chaves.ts` (`chaveSecreta`/`chavePublica`): chave nova `sb_secret_`/`sb_publishable_` com volta à antiga até a desativação (SEG-01, 20/11/2026; capítulo 7.4). Nunca registre o valor de uma chave em log ou resposta.
- Toda tabela nova: `org_id`, RLS ligado, políticas com `app.hub_pode` ou `app.portal_pode`.
- Toda função `security definer`: `set search_path` fixo e checagem de permissão logo no início.
- Edge Functions conferem o token do usuário e a origem (lista `ORIGENS` em `supabase/functions/convite`, `_fiscal/http.ts`, `_ledgra_link/http.ts` e `balancete-agente/agente.ts`; desde 04/11/2026 inclui `https://hub.mdcassessoria.com`).
- Certificado digital: o arquivo e a senha ficam no **Supabase Vault** (`hub_certificados` guarda só as referências).
- Depois de qualquer migração, rode os avisos de segurança do Supabase (Advisors).

## 5.6 Travas que o banco garante (migração 020, aplicada em 01/11/2026)

| Trava | Onde |
| --- | --- |
| Acesso ao Portal só nasce por convite; a equipe só desativa ou muda permissões. Pessoa da equipe não pode ter acesso de cliente **ativo** na própria organização. O acesso não muda de pessoa nem de empresa. Tudo fica na auditoria. | política `portal_usuarios_update` + gatilho `portal_usuario_nao_equipe` |
| Contas de balancete publicado não mudam | gatilho `linhas_balancete_protegidas` |
| Concluir processo só se estiver aberto; baixa (que inativa o cliente) só gestor | `soc_concluir_processo` |
| A TV só lê a logo (`<org>/marca`); arquivo enviado não muda de caminho, empresa, cliente nem de quem enviou; apagar só gestor ou quem enviou | políticas `hub_arquivos_equipe_*`, `hub_storage_equipe_*`, gatilho `hub_arquivos_imutavel` |
| Funções internas `app.*` não podem ser chamadas pela API, exceto as usadas pelas regras de acesso | grants da 020 |
| Importar e reprocessar balancete gravam tudo numa transação (ou grava inteiro, ou nada muda); mês publicado é recusado (021) | `portal_gravar_balancete`, `portal_regravar_contas` |
| Link de criar senha (WhatsApp, ou quando o e-mail falha): e-mail da equipe (convite pendente ou membro) só administrador; cliente administrador, gestor ou quem gere o Atendimento; só conta que nunca entrou; acesso de cliente recusa e-mail da equipe e a equipe recusa qualquer e-mail que seja ou já tenha sido acesso de cliente; cada link na auditoria (024, 025, 027) | `hub_pode_ver_link_convite` + Função `convite` (`so_link`) |
| Pasta do SharePoint: só administrador vê e muda; mudança na auditoria; segredo Microsoft só nos segredos da função (023) | `hub_integracoes`, gatilho `integracao_auditada` |
| Números de balancete publicado (resumo, índices, demonstrações, período) não mudam; só o comentário do contador (022) | gatilho `balancete_publicado_imutavel` |
| Financeiro: ver exige a ferramenta Financeiro (ver); cadastrar banco, importar plano e extrato exigem operar; plano e extrato só pelas funções (tudo ou nada, auditadas); conta bancária só liga em conta analítica do mesmo cliente (026) | `fin_*`, `fin_importar_plano`, `fin_importar_extrato`, `tg_fin_conta_bancaria` |
| Financeiro (cadastros, a pagar/receber, estoque): `app.fin_pode(cliente, nível)` = equipe com a ferramenta Financeiro no nível pedido **ou** pessoa do cliente no Portal com a permissão `financeiro` (ver/operar; `gerir` é só da equipe). Sem apagar: cadastro inativa, título cancela, baixa e movimento estornam (motivo obrigatório). Situação/valor pago do título e movimentos de estoque só pelas funções; saída de estoque trava o item e confere o saldo; estoque negativo só a equipe com gerir libera. Gravações diretas (cadastros, edição de título e de conta bancária) vão para a auditoria pelo gatilho `tg_fin_auditar` (028/029). Categorias (ligadas ao plano) e centros de custo: só a equipe grava, o Portal só lê; nenhum cadastro muda de empresa (`tg_fin_sem_troca_empresa`, 030) | `fin_pessoas`, `fin_categorias`, `fin_centros_custo`, `fin_titulos`, `fin_baixas`, `est_*`, `fin_lancar`, `fin_baixar`, `fin_estornar_baixa`, `fin_cancelar_titulo`, `est_movimentar`, `est_estornar_movimento`, `est_definir_negativo`, `tg_fin_titulo`, `tg_fin_categoria`, `tg_est_item` |
| Estoque e pedidos (033): mesmo `app.fin_pode` (ver para ler, operar para gravar). Pedidos e linhas só pelas funções `est_pedido_*` (tudo ou nada, auditadas); custo médio só o HUB grava (`tg_est_item_v2`); venda confirmada e compra recebida travam os itens em ordem e conferem o saldo; cancelar recusa se há parcela paga ou se a compra já foi consumida; fotos dos itens só na pasta `<org>/estoque/<cliente>/` (Storage: Portal com a permissão financeiro vê e envia imagens). As telas usam o nível dos módulos `estoque`, `saidas` e `entradas` para mostrar os botões; a separação por módulo no banco fica para a integração | `est_grupos`, `est_pedidos`, `est_pedido_itens`, `est_pedido_titulos`, `est_salvar_item`, `est_importar_itens`, `est_inventario`, `est_pedido_*`, `app.est_recalcular`, `app.est_pedido_lancar`, políticas `est_fotos_*` |

| Licenças (031): só a equipe com a ferramenta `licencas` lê; gravação só pelas funções `lic_*` (operar: baixa, desfazer baixa, cancelar e gerar mensalidades; gerir: módulos, planos, contratos, reajuste e bloqueio), sempre com motivo e auditoria; nada se apaga. **Portal com módulo pago**: `app.fin_pode` (e as políticas de Portal de contas bancárias e plano) só vale se `app.cliente_tem_modulo(cliente, 'financeiro')`: contrato ativo e vigente com o módulo e cliente sem bloqueio manual. A equipe MDC continua acessando cliente bloqueado. O Portal vê só `{bloqueado, módulos}` (`portal_licenca_situacao`), nunca o motivo | `lic_*`, `app.cliente_tem_modulo`, `app.cliente_bloqueado`, `app.fin_pode`, `portal_licenca_situacao` |

| Notas fiscais (032): ver = `app.fin_pode(cliente, 'ver')`; lançar, desfazer, enviar XML e manifestar = `operar`. Notas, itens, eventos, controle da captura, certificados, parâmetros, tipos e regras: **sem gravação direta** (revogada), só pelas funções. Certificado A1 da empresa: arquivo e senha no Vault (`fis_pfx_<cliente>`/`fis_senha_<cliente>`), lido só pelas Funções Edge (`fis_cert_obter` = service_role); quem envia: equipe com Financeiro `gerir` ou o próprio cliente no Portal (`fis_pode_certificado`); o CNPJ raiz do certificado precisa ser o da empresa. Parâmetros só a equipe (`operar`); regras dos tipos de entrada só a equipe (`gerir`). NF-e só é lançada depois da Confirmação da operação. Bucket `fiscal` privado: ler com `ver` na empresa do caminho `<org>/<cliente>/…`; enviar só em `…/upload/…` com `operar`; sem troca nem exclusão de XML. Agendador da captura com token próprio no Vault (`fiscal_captura_token`) | `fis_*`, `fis_cert_*`, `fis_processar_nota`, `fis_registrar_upload`, políticas `fis_storage_*`, `app.fis_caminho_pode` |

| Módulos de gestão separados (034/035, aplicadas em 02/11/2026): ferramentas `entradas`, `saidas`, `estoque`, `centros_custo`, `plano_contas`, `relatorios` em `hub_apps` (o código passou a aceitar sublinhado). A 035 fez `app.hub_pode(org, 'financeiro', nível)` aceitar **qualquer** ferramenta de gestão em **qualquer** nível — quem tinha só "Relatórios" ganhava o Financeiro inteiro, inclusive o que é sensível (certificado, estoque negativo, regras dos tipos de entrada) — e o Portal passou a usar os dados de gestão com contrato de qualquer módulo (até só Relatórios, de cortesia). **Desfeito pela 036** (linha abaixo). Transferências entre contas só por `fin_transferir`/`fin_estornar_transferencia` | `app.modulos_gestao`, `app.cliente_tem_gestao`, `fin_transferencias` |

| Auditoria independente de 02/11/2026 (036): `app.hub_pode` volta a ser estrito (só a ferramenta pedida). Dados de gestão por assunto com `app.gestao_pode(cliente, nível, módulos)` (tabela 5.7): ler = qualquer módulo de gestão; gravar = o módulo do assunto; sensível continua só no Financeiro. Portal: permissão `financeiro` (ver e lançar) ou `financeiro_ver` (só ver), lista fechada de permissões e liberar Financeiro só com Financeiro (gerir) (`app.portal_perm_validas`, gatilho `portal_perm_valida`). Certificado e regras de notas no Portal só com cliente sem bloqueio e contrato de Entradas/Financeiro; módulo inativo não libera. XML enviado à mão: chave conferida (DV, CNPJ do emitente, modelo 55/65/57 ou NFS-e) e o modelo vem da chave; a nota da SEFAZ/ADN substitui a enviada à mão não lançada (auditoria) e, se já lançada, avisa os administradores. Nota cancelada pelo emitente depois de lançada: auditoria + sino + não deixa pagar. Título de nota/pedido só muda pelo documento de origem; nota, autor e data do título não mudam. Venda faturada só cancela com Financeiro (gerir) e motivo citando a nota. Saída com data passada não deixa a ficha negativa em nenhum dia. Desfazer nota recalcula o custo médio. Contrato de licença sem corrida (gatilho trava o cliente). Fotos de itens e envios do Portal só na pasta da organização do cliente. Desfazer extrato marca (não apaga). Leads do Simulador: até 20 por minuto. **Nada se apaga**: tarefas, vencimentos, CRM, feriados, perfis, convites do Portal e clientes sem DELETE (política, grant e gatilho `nada_se_apaga`); no lugar `tarefa_cancelar`, `venc_encerrar`, `crm_arquivar` (e `crm_excluir`, 054: exclusão de vez só por quem gere, com motivo e retrato na auditoria), `feriado_inativar`, `hub_inativar_perfil`, `portal_cancelar_convite`, com motivo e auditoria. CNPJ do cliente com certificado/notas só o administrador muda | `app.hub_pode`, `app.hub_pode_algum`, `app.gestao_pode`, `app.fin_pode`, `app.fin_lancar_titulos`, `fis_registrar_upload`, `app.fis_gravar_nota`, `app.fis_gravar_evento`, `app.est_gravar`, `est_pedido_permissao`, `lic_contrato_produto_unico`, `nada_se_apaga`, `cliente_cnpj` |


| NFS-e automática e papel timbrado (052): a rodada diária é chamada pelo pg_cron com token próprio no Vault (`nfse_automatica_token`, gerado pela migração, nunca digitado; conferido em `nfse_token_confere`, tamanho fixo de 64). A Função Edge `nfse-automatica` vai sem checagem de login (como `fiscal-captura`) e só aceita esse token; listar, emitir e registrar são só da chave de serviço. Ligar o automático exige confirmação explícita (`confirmo_automatico`) e Contratos `gerir`. Tentativas (`nfse_auto_tentativas`): a tela só lê (Contratos ver), sem gravação nem exclusão. Papel timbrado (`org_papel_timbrado`): lê quem é da organização; grava só o administrador por `org_papel_timbrado_salvar` (auditado) | `nfse_token_confere`, `nfse_auto_*`, `org_papel_timbrado_salvar` |

## 5.7 Quem grava o quê nos módulos de gestão (036, revista na 042)

Regra (042): a gestão é **só da empresa da própria organização** (MDC; `organizacoes.gestao_cliente_id`). **Ler** = equipe
com qualquer módulo de gestão (`app.modulos_gestao()`; Contratos tem leitura própria). **Gravar** = o módulo do assunto
(tabela), na equipe com o nível pedido. O Portal do Cliente **não** lê nem grava gestão, nem envia certificado (as linhas
históricas acima que citam o Portal, `cliente_tem_modulo` e `financeiro_ver` valem só até a 041).

| Assunto | Módulos que gravam | Onde |
| --- | --- | --- |
| Contas a pagar/receber avulsas, baixas, estornos, transferências | Financeiro | `fin_lancar`, `fin_baixar`, `fin_estornar_baixa`, `fin_cancelar_titulo`, `fin_transferir`, política de `fin_titulos` |
| Conciliação do extrato (051): conciliar, criar lançamento, transferência, ignorar e desfazer (operar; ignorar e desfazer com motivo); ler (ver) | Financeiro (só a empresa da gestão). `fin_conciliacoes` e `fin_conciliacao_itens`: leitura com `app.fin_pode(cliente,'ver')`, gravação direta revogada, gatilhos `gestao_so_empresa`, `cliente_mesma_org` e `nada_se_apaga`; linha de outra empresa é recusada; `app.fin_conciliar_ligar` não é executável pelo site | `fin_conciliar*`, `fin_extrato_ignorar`, `fin_conciliacao_desfazer`, `fin_conciliacao_dados` |
| Notas de entrada: enviar XML, lançar, desfazer, de-para, manifestar, XML no Storage | Entradas, Financeiro | `fis_registrar_upload`, `fis_processar_nota`, `fis_desfazer_lancamento`, `fis_pode`, `fis_depara_itens`, `app.fis_caminho_pode` |
| Pedido de venda | Saídas, Financeiro | gatilho `est_pedido_permissao`, `app.est_pedido_travar` |
| Pedido de compra | Entradas, Financeiro | gatilho `est_pedido_permissao`, `app.est_pedido_travar` |
| Itens, estoques, movimentos, inventário, fotos, fornecedores/clientes | Estoque, Financeiro, Entradas, Saídas (`app.fin_pode`) | `est_*`, `fin_pessoas`, políticas `est_fotos_*` |
| Plano de contas (importar) e categorias | Plano de contas, Financeiro (só equipe) | `fin_importar_plano`, políticas de `fin_categorias` |
| Centros de custo | Centros de custo, Financeiro (só equipe) | políticas de `fin_centros_custo` |
| Relatórios | ninguém grava (só leitura) | — |
| Contratos fixos (041/042/043): cadastrar, editar, suspender, reativar, encerrar, reajustar, anexar; gerar fatura à mão e cancelar fatura (043, operar, sempre com motivo) | Contratos (só equipe; o Portal não vê contratos). Faturas e fila de envio (`fin_faturas`, `fin_envios`): leitura com Contratos (ver), gravação só pelas funções, nada se apaga, gatilho `gestao_so_empresa`. **Portal (043):** o cliente lê só as faturas publicadas para o próprio cadastro (`cliente_carteira_id`) pela função `portal_minhas_faturas(cliente)`, que exige o login do Portal desse cliente com a permissão `documentos`; a tabela continua fechada para o Portal. **050:** `portal_faturas_detalhe(cliente)` (mesma regra) devolve também os dados do PDF, a NFS-e emitida em produção e o boleto válido; no bucket `fiscal` o cliente lê só o XML da NFS-e de produção de fatura publicada para ele (`fis_storage_portal_nfse` → `app.portal_nfse_pode`); fatura cancelada some do Portal e o XML dela também. As contas do mês nascem no Financeiro pelo caminho interno `app.fin_lancar_titulos`. **Leitura própria (042, revista na 047):** as contas que o próprio contrato gerou (política `contratos_ver` de `fin_titulos`); os cadastros (fornecedores/clientes, categorias, centros, bancos) **não** são lidos pela tabela desde a 047 (SEG-03): a tela usa `fin_recorrente_opcoes(cliente)`, que devolve só id, nome, tipo e ativo e, para o PDF da fatura, nome, CNPJ/CPF, e-mail e cidade/UF apenas dos clientes que já têm fatura; Contratos **não** está em `app.modulos_gestao()` e não lê o resto do Financeiro, notas nem estoque | `app.contratos_pode`, `fin_recorrente_*`, `fin_indices_atualizar`, políticas `contratos_ver` |
| Envio das faturas por e-mail e WhatsApp (053): o site nunca vê segredo (a tela mostra só os **nomes** que faltam); `fin_envio_canais` fechada para anon/authenticated; reservar a fila, gravar resultado e ligar/desligar canal só `service_role`; o agendador chama a Função `fatura-enviar` com o token do Vault `fatura_enviar_token` (gerado pelo banco, comparado pelo resumo SHA-256); "Reenviar" exige Contratos operar e motivo; "Enviar teste" exige Contratos gerir, 5 por hora, auditado; o e-mail sai por um aplicativo do Azure com `Mail.Send` restrito à caixa `hub@` pelo RBAC para Aplicativos; o XML da NFS-e anexado só da pasta da própria organização | `fin_envio_*`, Função `fatura-enviar` |
| Outros sistemas da MDC no HUB (092, auditoria 19/11/2026 SEG-01): o Ledgra não guarda a chave de serviço do HUB; o servidor dele chama a Função `hub-integracao` com o código do sistema (Vault `integracao_token_<sistema>`, gerado pelo banco, conferido por `integracao_token_confere`, só `service_role`). Ações liberadas: licença pelo CNPJ, busca de clientes ativos da MDC com os campos da tela, Raio-X, carteira (126) e lead do Ledgra Prisma (131, `crm_prisma_registrar`, só `service_role`: cliente ativo não vira lead e nada é gravado; mesmo lead = ferramenta + CNPJ + e-mail); código do Domínio de 1 ou 2 dígitos busca só pelo código, 093; cada chamada fica em `app.integracao_chamadas` (sem os dados). Trocar o código: `integracao_token_girar` só no SQL Editor | Função `hub-integracao`, `integracao_*` |
| HUB → Ledgra Auditor (122, 26/11/2026): a Função `ledgra-auditoria` confere Auditoria fiscal operar (ferramenta própria desde a 125) com o login de quem chamou (`auditoria_erp_pode`), lê o código do Ledgra no Vault por `integracao_token_ler` (só `service_role`, nunca vai ao navegador) e chama o Ledgra; lá a conferência roda como o usuário do Ledgra com o mesmo e-mail. O resultado fica em `auditorias_erp` (RLS: Demonstrativos ver; sem gravação pelo site) | Função `ledgra-auditoria`, `auditoria_erp_pode`, `integracao_token_ler` |
| Licenças só para consulta (136, 02/12/2026): as funções que cadastram ou mudam licença (contrato, chave, criar acesso no Ledgra, empresas e módulos, bloqueio, reajuste, encerramento, uso, sistemas, produtos e pacotes) perderam a execução para `authenticated`/`anon`; as telas escondem os botões e mostram **Abrir no Ledgra**. O cadastro é no Ledgra (Administração › Licenças, só Administrador MDC) | `lic_*` (136) |
| Ponte HUB → Ledgra encerrada (135, 02/12/2026): entrada pelo HUB recusada (`ledgra_entrada_pode` = false), Função `ledgra-equipe` removida do repositório e as funções 130–134 sem execução para o navegador. A Equipe MDC (módulos, áreas, Cofre e carteira) é administrada só no Ledgra | `ledgra_entrada_pode` |
| HUB = cadastro mestre da Equipe MDC no Ledgra (134, 02/12/2026, encerrado na 135): `hub_ledgra_acessos` guarda também contabil/fiscal/dp/cofre_gestor (gestor exige o Cofre); `ledgra_equipe_para_enviar` manda nome, perfil pelo setor e as marcas; no Ledgra (20261741) o Cofre da MDC mostra a quem tem `cofre` só as senhas dos clientes da carteira, com registro de cada senha aberta | `hub_ledgra_definir`, `ledgra_equipe_para_enviar` |
| HUB → Ledgra, Equipe MDC (133, 02/12/2026): a Função `ledgra-equipe` só roda para administrador (confere `ledgra_equipe_para_enviar` com o login de quem chamou) e fala com o Ledgra pelo código de integração do Vault; o Ledgra grava só Auditor e Legislação de quem já está ativo na Equipe MDC (`equipe_mdc_modulos_pelo_hub`, só service_role, auditoria_log) | `ledgra_equipe_para_enviar` |
| HUB → Ledgra, módulo por pessoa (130, 30/11/2026): além da ferramenta, o módulo pedido precisa estar marcado para a pessoa (`hub_ledgra_acessos`, grava só `hub_ledgra_definir`, administrador, com registro no histórico); `ledgra-entrar` confere `ledgra_entrada_pode(org, modulo)`. 132: Ledgra Prisma na lista; o Ledgra só abre para a equipe MDC (`is_mdc`, 20262402) | `hub_ledgra_definir`, `ledgra_meus_modulos`, `ledgra_entrada_pode(uuid, text)` |
| HUB → Ledgra, entrada nos módulos (126, 27/11/2026): a Função `ledgra-entrar` confere Módulos do Ledgra ver (`ledgra_entrada_pode`) com o login de quem chamou, lê o código do Ledgra por `integracao_token_ler` e pede ao Ledgra (`/api/public/hub/entrar`) a entrada do MESMO e-mail; o Ledgra só abre se esse e-mail tem usuário ativo com o módulo (`modulo_hub_entrada`, registrada em `auditoria_log`) e devolve a sessão no fragmento do endereço `/entrar-hub`, aceito pela tela só se for https de ledgra.com.br | Função `ledgra-entrar`, `ledgra_entrada_pode`, `integracao_token_ler` |
| HUB → Ledgra, conta própria de módulos avulsos (127, 28/11/2026): a Função `ledgra-conta` chama `lic_ledgra_conta_preparar` com o login de quem pediu (Licenças operar; confere a licença e gera a chave), lê o código do Ledgra por `integracao_token_ler` e manda a chave e os dados ao Ledgra (`/api/public/hub/conta`), que cria a empresa, a licença e o responsável. A chave não volta à tela; a senha provisória do responsável volta UMA vez (só conta nova) e o Ledgra exige a troca no primeiro acesso. Módulos do ERP ou licença full são recusados no banco | Função `ledgra-conta`, `lic_ledgra_conta_preparar`, `integracao_token_ler` |
| BI de Gestão (094): `bi_relatorio` é `security definer` com `search_path` fixo; antes de calcular confere `app.bi_pode_ver` em cada empresa pedida (equipe com a ferramenta `bi_gestao` ou Portal do Cliente com o BI) e recusa empresas de organizações diferentes. Só `authenticated` executa | `bi_relatorio`, `app.bi_pode_ver` |
| Omie e BI (099): ninguém logado grava nas tabelas `omie_*`/`bi_*` (só leitura pelas políticas); `anon` sem acesso. A ligação com a Omie (credencial), os grupos e o mapa de categorias são cadastrados pela equipe técnica até haver tela com função própria. Gravação pelo site só pelas funções `bi_complementar_importar`/`cancelar`, `bi_orcamento_gravar`, `bi_projecao_salvar`/`excluir`/`provisionar` (116) e `omie_pedir_sincronizacao`. Importação de complementares exige empresas de uma só organização | `099_omie_bi_sem_gravacao_direta.sql` |
| BI de Gestão (097): os números de cada empresa só abrem para administrador, responsável pela empresa ou quem teve pedido aprovado (1 a 90 dias, padrão 30; ninguém aprova o próprio). `bi_pode_ver`/`bi_pode_lancar` exigem isso além da ferramenta; RLS de `omie_*`, `bi_complementares` e `bi_orcamento` segue essas funções. Toda abertura do relatório fica em `app.bi_acessos_log` (leitura só do administrador). Funções `security definer` com `search_path` fixo, sem `anon` | `bi_acessos`, `app.bi_liberado`, `bi_acesso_*`, `bi_indicadores`, `bi_orcamento_gravar` |
| NFS-e das faturas (046): conferir (ver), emitir (operar), parâmetros (gerir) | Contratos. Tabelas `nfse_*` só leitura com Contratos (ver); gravação só pelas funções; nada se apaga; `gestao_so_empresa`. A Função Edge `nfse-emitir` (verify_jwt) confere o login com `nfse_preparar` (`pode_emitir`) e só então usa a chave de serviço para `nfse_reservar`/`nfse_registrar_resultado` (execute só `service_role`) e `fis_cert_obter`. Bucket `fiscal`: Contratos (ver) lê só `<org>/<cliente>/nfse-emitidas/…`; quem grava é a função. Ir para produção pede confirmação; certificado, senha e XML nunca vão para log | `nfse_*`, `app.nfse_*`, `app.fis_caminho_pode` |
| Contratos a pagar que lançam contas (048, BD-03) | Contratos (operar) **e** Financeiro (operar): criar, editar, reativar, gerar à mão e atualizar contas no reajuste. A receber e "só documento": só Contratos | `app.contratos_lanca_pode` |
| Cadastro no Ledgra Link (064): empresas, termos, contas, certificados e credenciais | Contratos (gerir). A Função Edge `ledgra-link` confere `link_pode_cadastrar` com o login de quem pediu; senha do certificado e Client Secret vão direto para o cofre do Ledgra Link (não são gravados no HUB nem voltam na resposta); o PDF do termo é gravado pela função em `<org>/ledgra-link/termos/` e o SHA-256 vai para o Ledgra Link | `link_pode_cadastrar` |
| Boleto das faturas (049): configurar banco (gerir), gerar (operar), ver (ver) | Contratos. Tabelas `link_contas_banco` e `fin_fatura_boletos` só leitura com Contratos (ver); gravação só pelas funções; nada se apaga; `gestao_so_empresa`. A Função Edge `ledgra-link` confere o login com `fatura_boleto_preparar` e só então usa a chave do Ledgra Link e a chave de serviço para `fatura_boleto_registrar` (execute só `service_role`). O aviso de pagamento entra pela `ledgra-link-webhook` (assinatura) e `link_aplicar_evento` baixa uma vez só | `link_*`, `fatura_boleto_*` |
| **Sensível (estrito no Financeiro)**: certificado A1 (gerir), regras dos tipos de entrada (gerir), estoque negativo (gerir), contas bancárias, importar e desfazer extrato, parâmetros de notas (operar) | Financeiro | `fis_pode_certificado`, `fis_salvar_tipo_entrada`, `est_definir_negativo`, `fin_contas_bancarias`, `fin_importar_extrato`, `fin_desfazer_lote`, `fis_salvar_parametros` |

**Gestão só da MDC (042, decisão do Edvaldo em 02–03/11/2026).** A gestão (Financeiro, Entradas, Saídas, Estoque, Centros de
custo, Plano de contas, Relatórios e Contratos) vale só para a empresa da própria organização: `organizacoes.gestao_cliente_id`
(na MDC, o cadastro de CNPJ 48.140.121/0001-65). `app.empresa_gestao(cliente)` entra em `app.gestao_pode`, `app.fin_pode`,
`app.contratos_pode`, `fis_pode_certificado` e nas leituras de plano e bancos; o gatilho `gestao_so_empresa` em todas as
tabelas `fin_*`, `fis_*` e `est_*` com `cliente_id` recusa gravar outra empresa ("A gestão do HUB é só da empresa da MDC"),
inclusive pelas Funções Edge. A rotina dos contratos e a captura de notas (`fis_captura_reservar`) também filtram a empresa
da gestão (043, BD-01/BD-02): um cadastro antigo de outra empresa é ignorado e não trava a rotina. O Portal do Cliente não lê mais gestão. A Cobrança Ledgra (`lic_*`) continua listando clientes.

**Arquivos (042).** No bucket `hub-arquivos` a equipe só lê o arquivo que tem registro em `hub_arquivos` visível pela regra do
módulo (039), a logo (`marca`) e o que ela mesma enviou; envia só na pasta de um módulo que opera (`marca`: gestor); apaga só o
quem enviou um arquivo que ainda não virou registro (047: nem o administrador apaga arquivo com registro). O registro do anexo pela equipe (gatilho
`hub_arquivos_equipe`) exige caminho `<org>/<módulo>/…` (no Portal, a pasta do próprio cliente) e arquivo enviado pela
própria pessoa; `enviado_por` é sempre quem está logado; módulo e referência não mudam depois. Valores "NaN"/infinito são
recusados em todas as colunas numéricas de `fin_*`, `fis_*`, `est_*`, `lic_*` e `crm_*` (travas `*_numero_valido`).

**Anexos sem apagar e empresa da Gestão auditada (047, reauditoria de 03/11/2026).** O registro de `hub_arquivos` não sai
mais da tabela (gatilho `nada_se_apaga`, sem política de DELETE). "Retirar anexo" é só do administrador, com motivo de 5
letras ou mais, pela função `hub_arquivo_retirar`: o anexo some do Portal e das listas, fica marcado (`retirado_em`,
`retirado_por`, `retirado_motivo`) e vai para `hub_auditoria`; marcar à mão pela API é recusado e um anexo retirado não
volta ao Portal (SEG-01). `organizacoes.gestao_cliente_id` só muda por `org_definir_empresa_gestao` (administrador; trocar
uma empresa já definida pede motivo; auditada); o gatilho `org_empresa_gestao` recusa a mudança direta (SEG-02). Anexo
enviado pelo Portal com referência só entra se a tarefa ou a conversa for do próprio cliente (gatilho
`hub_arquivos_portal_ref`, SEG-09). NaN/infinito também são recusados nas colunas numéricas de `portal_*` e `soc_*`
(SEG-08).

Contas geradas por nota ou pedido nascem pela função interna `app.fin_lancar_titulos` (quem tem Entradas ou Saídas gera as
contas do documento sem precisar do Financeiro) e só mudam ou cancelam pelo documento de origem.

## 5.8 MDC · Pessoal: cadastro aberto sem abrir o HUB (075)

Quem cria conta no MDC · Pessoal vira administrador da **própria família** (organização `tipo = 'pessoal'`), e nada
além disso. Para que um desconhecido não use esse papel para chegar a outras contas:

- convite do HUB, do Portal e link gerado não funcionam em família (gatilho `pessoal_sem_convite`); só o convite com
  código da tela Família, que guarda apenas o resumo do código e tem limite de tentativas erradas;
- `membros` de família só aceita quem criou a família ou aceitou um convite (`app.pessoal_entradas`);
- a senha provisória do HUB (5.4) não vale para quem está numa família, nem para conta com Portal em organização que
  quem pede não administra;
- o tipo da organização não muda pela tela, e a família não recebe licenças, perfis da equipe nem Ledgra;
- a tela (`Guarda`) só abre Início, Tarefas, Finanças (sem certificado) e Família; a RLS de sempre separa uma
  família da outra;
- dado de família só chega à MDC com autorização específica (077): caixa desmarcada, texto e versão gravados, retirada
  a qualquer momento (o lead é arquivado); a família nunca lê o Funil da MDC;
- **desde a 078 (auditoria de 14/11/2026), no banco:** organização `pessoal` só tem Tarefas e Financeiro em
  `app.hub_pode`/`hub_pode_algum` (o "administrador da família" não é administrador de mais nada), `app.eh_gestor` é
  falso e o Fiscal recusa o cliente da família; conta com `app_metadata.origem = 'pessoal'` nunca vira equipe nem
  Portal (gatilho em `membros`/`portal_usuarios`; os gatilhos de convite a ignoram);
- a criação de conta passa pela Função Edge `pessoal-cadastro` (limite por IP, campo contra robôs); o site nunca usa
  a chave de serviço.

Avisos do Supabase que continuam e são esperados: as funções `public.*` chamadas pelas telas (cada uma confere a
permissão na primeira linha) e `crm_receber_lead`, que recebe os leads do Simulador sem login. Pendente no painel
(Authentication › Policies): ligar a proteção contra senha vazada.

## 5.9 PIN das áreas pessoais (080, 14/11/2026)

> **Resumo:** organizações marcadas com `exige_pin` (hoje: **Financeiro pessoal — Edvaldo** e **Família Carvalho**)
> pedem um PIN de 4 números ao entrar. Digitado, vale 30 minutos para aquela pessoa. O banco também barra mexer em
> pessoas e acessos dessas organizações sem o PIN liberado.

Atenção: o "Financeiro pessoal — Edvaldo" é do tipo `empresa` (organização do HUB), não `pessoal`. Por isso a trava usa
a marcação própria `organizacoes.exige_pin`, e não o tipo.

| Peça | Onde | O que faz |
| --- | --- | --- |
| Porta (tela) | `dominios/acessos/componentes/TravaPin.tsx`, ligada no `OrgProvider` | Antes de qualquer tela da organização: cria o PIN (1ª vez), pede o PIN, "Esqueci meu PIN" (senha do HUB) e tranca sozinha quando acabam os 30 minutos |
| PIN de cada pessoa | `app.pin_usuarios` | Só o resumo bcrypt (`extensions.crypt`), erros seguidos, travado até, liberado até. Ninguém lê pela API |
| Conferir | `pin_conferir(org, pin)` | Certo: libera 30 min. Errado: conta o erro (não lança exceção para o contador ficar gravado). 5 erros: trava 15 min |
| Criar ou trocar | `pin_definir(org, pin)` | 1ª vez: livre. Troca: só com o PIN liberado ou logo depois de entrar com a senha (5 min). Não aceita "PIN atual" (sem contador, daria para testar os 10 mil números). Recusa 0000, 1234 e afins |
| Trancar | `pin_trancar()` | Chamado ao sair do HUB (menu lateral e menu do Pessoal) |
| Trava no banco | gatilho `exige_pin` em `membros`, `hub_acessos`, `app.convites`, `pessoal_convites` (`app.tg_exige_pin`) | Sem PIN liberado, recusa cadastrar, convidar, alterar ou tirar pessoas e mudar acessos dessas organizações. Não barra rotina sem login (cron, Função Edge com chave de serviço) nem a pessoa mexendo no próprio cadastro (aceitar convite) |
| Ligar/desligar | `org_definir_exige_pin(org, ligado)` | Só administrador; desligar exige o PIN liberado. Gravar `exige_pin` direto na tabela é recusado (gatilho `org_exige_pin_fixo`) |

Toda tentativa vai para `hub_auditoria` (app `acessos`: `pin_criar`, `pin_trocar`, `pin_ok`, `pin_erro`, `pin_travado`,
`pin_ligar`, `pin_desligar`). Testes: `bash supabase/testes/rodar_pin.sh`.

Limite conhecido: a leitura dos dados da organização continua protegida pelo RLS de sempre (só membros leem); o PIN é
a porta da tela e a trava das mudanças de pessoas e acessos, não uma segunda trava de leitura.

## 5.10 Assinatura de contrato de licença sem login (085, 15/11/2026)

A página `/assinar/<código>` é aberta pelo cliente sem conta no HUB. Ela só chama duas funções liberadas para `anon`:
`lic_assinatura_abrir` (devolve o texto do contrato daquele link) e `lic_assinatura_aceitar` (assina). O código tem 48
letras aleatórias (192 bits); o banco guarda só o hash SHA-256, o link vence em 15 dias, gerar outro invalida o
anterior e 10 tentativas com CPF diferente do indicado travam o link. Código errado não revela nada. A página não entra
em buscadores e não envia o endereço a outros sites (`referrer: no-referrer`). A equipe só lê os contratos emitidos com
a permissão de valores das licenças; a tabela não tem gravação direta (só as funções `lic_documento_*`). O arquivo do
contrato assinado em papel (086) fica na pasta `licencas-contrato` do Storage: `app.arquivo_pode` só libera essa pasta
para quem tem `licencas` › gerir, mesmo para ler.

## 5.x Correções da 103 (reauditoria de 19/11/2026: SEG-04 a SEG-07)

- **SEG-04 senha provisória:** ver 5.4, passo 3.
- **SEG-05 assinatura pelo link:** o IP de prova é o do proxy confiável (`app.ip_da_requisicao`: `cf-connecting-ip`,
  depois `x-real-ip`, depois o ÚLTIMO valor do `x-forwarded-for`); a cadeia inteira fica em `assinatura.ip_cadeia`.
  `lic_assinatura_abrir` devolve a assinatura com o CPF mascarado (`***.***.***-NN`) e sem IP nem navegador; o registro
  completo fica só com a MDC. A validade como assinatura eletrônica simples (Lei 14.063/2020, art. 4º, I; MP 2.200-2/2001,
  art. 10, §2º) é julgamento jurídico do Dr. Itamar.
- **SEG-06 uso informado pela chave:** teto `app.lic_uso_teto` = 3× os incluídos, mínimo incluídos + 20 (sem limite = sem
  teto). Acima dele `lic_usos.usuarios` (a base da cobrança) fica no teto, `usuarios_informados` guarda o maior número e
  `a_conferir` liga com aviso no sino. A MDC decide em `lic_uso_confirmar(contrato, competência, aceitar, motivo)`
  (licenças › gerir, motivo de 5+ letras, auditado); `conferido_ate` evita pedir de novo pelo mesmo número.
- **SEG-07 leads:** `crm_receber_lead` e `crm_raiox_conferir` acham a MDC por `app.org_mdc()` (`slug = 'mdc'`); o
  Simulador aceita um lead por e-mail ou CNPJ a cada 24 horas (o repetido é ignorado sem erro). Turnstile no Simulador
  continua pendente (fica no repositório do simulador).
- Teste: `supabase/testes/172_seguranca_103_producao.sql` (roda na produção numa transação que termina em erro de
  propósito; ensaio de 20/11/2026 com todos os casos esperados).

## Tarefas › Gerir: empresas e relatório da equipe (123, 27/11/2026)

`app.gere_tarefas(org)` = `app.eh_gestor(org)` ou `app.hub_pode(org, 'tarefas', 'gerir')` (fora da organização
pessoal). Vale nas políticas de escrita de `clientes` (insert/update) e `cliente_responsaveis`, em `inativar_cliente` e
`reativar_cliente` e na leitura de `tarefas` (relatório da equipe). A edição de tarefas e as demais abas de
Configurações (obrigações, setores, feriados, equipe, organização) seguem com gestor/administrador; a importação de
clientes (`/clientes/importar`) também. Na tela: `gereTarefas` no `OrgProvider`; aba Configurações com `gestor` +
`minimo: "gerir"` (basta um dos dois).

