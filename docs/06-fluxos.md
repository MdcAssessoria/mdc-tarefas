# 6. Fluxos importantes

> **Resumo:** quatro fluxos concentram quase toda a regra de negócio: o balancete (Demonstrativos → Portal),
> as tarefas recorrentes do mês, o Societário (que cria tarefas e mexe em clientes) e o Atendimento.
> Muitas coisas acontecem **sozinhas no banco** (gatilhos e agendador); o mapa da seção 6.4 mostra todas.

## 6.1 Balancete: do PDF ou Excel do Domínio ao Portal do cliente

```mermaid
sequenceDiagram
    actor A as Analista
    participant T as Tela Importar balancete
    participant L as dominios/demonstrativos/balancete (navegador)
    participant DB as Banco
    participant EF as Função demonstrativo-pdf
    actor C as Cliente
    A->>T: um ou vários PDF/Excel do Domínio (várias empresas e meses)
    T->>L: lerArquivoBalancete (PDF: pdf.ts monta a matriz pela posição das colunas) → lerBalancete → empresa (CNPJ/código) e competência → classificar (mapa de contas) → analisar
    L-->>T: resumo, índices, alertas, conferências, BP/DRE/DFC
    T->>DB: grava portal_balancetes (rascunho) + linhas (lote: um arquivo por vez, mesmo salvarBalancete)
    A->>T: revisa painel, escreve parecer
    A->>DB: portal_publicar_balancete (só quem gere Demonstrativos)
    DB-->>C: aparece no Portal (aviso no sino)
    C->>EF: baixa o PDF
    EF->>DB: lê com o login do cliente (RLS)
    EF->>EF: assina com o certificado A1 do Cofre
    EF-->>C: PDF assinado
```

Regras: no lote, arquivo de mês já publicado fica de fora (precisa despublicar) e rascunho existente só é trocado
quando marcado "Substituir"; o resumo por empresa sai em PDF e Excel. Na análise e no Portal, o período (mês,
trimestre, semestre ou ano do calendário) é escolhido no topo e agrega os balancetes no navegador; o "Baixar PDF"
segue esse período e o servidor refaz o cálculo só com meses publicados: assina só período completo, período que só
falta o fim sai parcial e sem assinatura, e mês faltando no meio bloqueia o PDF. A importação (um arquivo ou lote) e o
"Reprocessar" gravam cabeçalho, cálculo e contas numa transação só (`portal_gravar_balancete`, `portal_regravar_contas`). Detalhes em [modulos/demonstrativos.md](modulos/demonstrativos.md).

Balancete publicado e suas linhas não mudam (gatilhos `publicacao_protegida` e
`linhas_balancete_protegidas`); para corrigir, despublique, ajuste e publique de novo.

**Leitura do PDF (18/12/2026).** Além do layout do Domínio, `pdf.ts` aceita o balancete salvo do Excel em PDF
(títulos CODIGO | CONTA | NOME: CONTA vira Classificação e NOME vira Descrição). A classificação sem pontos é
pontuada pelo prefixo em `pontuarPeloPrefixo` (a mãe é a conta anterior cujo número é o começo do número da filha:
11101000001 abaixo de 11101 vira 1.1.1.01.000001). CNPJ quebrado em duas linhas no cabeçalho é juntado.
`conferirFechamento` gera avisos (sem bloquear) quando débitos ≠ créditos no 1º nível ou quando a conta-mãe não
bate com a soma das filhas diretas. Sem D/C, as contas redutoras "(-)" dentro de receita/PL mantêm o débito.

## 6.2 Tarefas recorrentes do mês

```mermaid
flowchart LR
    CRON[pg_cron todo dia 06h05] --> G[app.gerar_tarefas_recorrentes]
    BOT[Botão Gerar tarefas<br/>Configurações] --> GC[gerar_competencia]
    GC --> G
    G --> M{Para cada modelo ativo<br/>e cada cliente que se encaixa<br/>regime · segmento · grupo}
    M --> P[prazo = dia do modelo<br/>ajustado para dia útil<br/>app.vencimento + feriados]
    P --> R[responsável = cliente_responsaveis<br/>do setor do modelo]
    R --> T[(tarefas)]
```

É idempotente: rodar de novo para a mesma competência não duplica tarefas.

**Quem cadastra as rotinas (modelos):** só **gestor ou administrador** grava em `modelos_recorrentes` (RLS
`modelos_write` = `app.eh_gestor`). Analista vê os modelos mas não salva: foi a causa de "o usuário não consegue gravar
a rotina" em 14/11/2026. Quem vai montar rotinas precisa entrar como gestor.

**Catálogo padrão da MDC (14/11/2026):** `supabase/seed_catalogo_rotinas_mdc.sql` cadastra 38 rotinas (escrituração,
obrigações acessórias, DP, contábil e atendimento) **desligadas**; cada uma é conferida e ligada em Configurações ›
Obrigações recorrentes. Pode rodar de novo sem duplicar.

### 6.2.1 Tarefa avulsa para vários clientes de uma vez (18/11/2026, pedido do Edvaldo)

Na janela **Nova tarefa**, a escolha "Um cliente | Vários clientes" abre a lista de clientes ativos com busca (nome,
CNPJ ou código do Domínio), filtros por regime e grupo, "Marcar os N mostrados" e "Desmarcar todos". O botão vira
"Criar para N clientes" e grava uma tarefa por cliente numa única chamada à tabela `tarefas` (uma transação: entram
todas ou nenhuma; a mesma política `tarefas_insert`, sem migração). Responsável: uma pessoa para todas ou "O
responsável de cada cliente neste setor" (`cliente_responsaveis`; sem cadastro, a tarefa nasce sem responsável e a
janela lista quem ficou assim). Cliente que já tem tarefa com o mesmo título e competência (não cancelada) aparece
com "já tem" e fica de fora. Limite de 500 por vez. Regras em `web/src/dominios/tarefas/lote.ts` (com teste); peça
`SeletorClientes.tsx`.

### 6.2.2 Compromisso com horário e lembrete (089, 19/11/2026, pedido do Edvaldo)

- `tarefas.hora` (opcional, exige prazo — CHECK `tarefas_hora_com_prazo`): o compromisso é `prazo + hora` no fuso da
  organização. Campo **Horário (opcional)** no `TarefaEditor` (também na criação para vários clientes); a lista mostra o
  relógio e a hora no `PrazoBadge` e `ordenarTarefas` põe os compromissos do dia primeiro, pela hora.
- pg_cron `tarefas-lembretes` (a cada minuto) → `app.tarefa_lembretes_rodar()`: tarefa aberta, de 10 min antes até a
  hora → **"Em N minutos: título"**; da hora até 30 min depois → **"Agora: título"**. Vai para o responsável (sem
  responsável, quem criou; só membro ativo), no sino (`hub_notificacoes`, link `/tarefas?tarefa=<id>`, que abre a tarefa)
  e, se a pessoa ativou o aparelho, na fila `app.pessoal_push_fila` com `validade_seg = 900` (não chega atrasado). A Função
  `pessoal-aviso` é chamada no mesmo minuto quando há lembrete na fila e manda com o TTL que `pessoal_push_reservar`
  devolve.
- `app.tarefa_lembretes (tarefa_id, tipo, momento)` registra o que já avisou: mudar dia ou hora gera momento novo (avisa
  de novo) e a tarefa não é tocada (nada de "atualizado em" nem histórico por causa do lembrete).
- Ativar o aparelho: rodapé do sino (`components/shell/AvisosAparelho.tsx`, mesmas peças do MDC · Pessoal em
  `dominios/pessoal/avisoCelular.ts`). Sair do HUB desliga os avisos daquele aparelho.

## 6.3 Societário: uma tarefa concluída avança o processo

```mermaid
flowchart TB
    A[Tarefa da fase concluída] -->|gatilho tarefas_fase_societario| B[soc_mudar_fase]
    B --> C{Última fase?}
    C -- não --> D[app.soc_iniciar_fase<br/>cria a tarefa da próxima fase]
    C -- sim --> E[soc_concluir_processo]
    E -->|abertura| F[cria o cliente no cadastro]
    E -->|baixa| G[inativa o cliente<br/>app.aplicar_inativacao]
    G -->|gatilho clientes_inativo_venc| H[encerra os vencimentos do cliente]
    G --> I[cancela tarefas futuras]
```

Concluir uma **baixa** (que inativa o cliente) é só para gestor ou administrador.

**Empresa ainda não cadastrada** (ex.: chega à MDC já precisando de alteração contratual): no "Novo processo", em
Cliente, escolha "Empresa ainda não cadastrada no HUB", digite o CNPJ e clique em **Buscar dados**: a razão social e a
UF vêm da Receita (BrasilAPI) e o quadro mostra situação, endereço, CNAE e sócios, com o botão para anotar esses dados
nas observações. Tudo continua editável à mão. O processo anda normalmente.
Quando um gestor cadastrar a empresa em Tarefas › Configurações › Clientes, a ficha do processo oferece **Ligar ao
cliente** (`soc_vincular_cliente`, migração 037): o processo e as tarefas das fases passam para o cliente, com registro
no histórico e na auditoria. Na abertura nada muda: concluir o processo cadastra a empresa sozinho.

**Avançar no quadro** (desde 02/11/2026, molde 8.3.1): no computador, arrastar o cartão para uma coluna à frente
abre a janela "Avançar o processo" já com a fase escolhida; o botão **Avançar** do cartão abre a mesma janela (é o
caminho no celular, onde o quadro vira a lista de cartões por fase com o seletor "Ver a fase", e no teclado). Ao
confirmar, as fases do meio ainda pendentes são dispensadas e a atual é concluída (`soc_mudar_fase`, nessa ordem;
regra em `dominios/societario/processos.ts`, `passosParaAvancar`). Voltar uma fase só pela ficha do processo.
Na ficha, concluir pede confirmação (`useConfirmar`) e cancelar pede o motivo (`JanelaMotivo`, vai para o histórico).
Os indicadores da lista (fase atrasada, previsão vencida, com exigência, parados há 5+ dias) filtram a lista ao clicar.

## 6.3.1 Societário: acervo do cliente como base da alteração (073)

- **Guardar:** em Societário › Documentos dos clientes ("Guardar documento") ou na ficha do processo, pelo botão
  "Guardar no acervo" de cada anexo. A janela pede o tipo (contrato social, alteração, consolidação, cartão CNPJ,
  documento de sócio, procuração, ata, certidão, inscrição, alvará, outro), data, descrição e registro na Junta.
- **Substituir:** ao guardar uma alteração ou consolidação, o HUB sugere o documento do contrato que estava vigente;
  ele passa a "Substituído" (continua guardado) e o novo vira a base. Cartão CNPJ, alvará etc. sugerem o do mesmo tipo.
- **Usar como base:** a ficha de todo processo ligado a um cliente mostra o cartão "Documentos do cliente" com os
  vigentes de contrato, CNPJ e sócios (regra `documentosBase` em `dominios/societario/acervo.ts`), com Abrir e o
  atalho para o acervo completo filtrado pelo cliente.
- **Retirar:** só quem gerencia o Societário, com motivo; a ficha e o arquivo ficam no histórico e na auditoria.

## 6.3.2 Societário: ficha de abertura (112)

- **Onde:** cartão "Ficha de abertura" da tela do processo, só no tipo abertura (`CartaoAbertura`, janelas
  `JanelaFichaAbertura` e `JanelaSocio`). Grava aos poucos; o processo concluído ou cancelado não muda mais.
- **Consultas públicas (navegador, sem chave):** CNAE-Subclasses do IBGE (`servicodados.ibge.gov.br/api/v2/cnae/subclasses`,
  baixada uma vez por sessão e filtrada por código ou palavra), CEP pelo ViaCEP (traz o IBGE; reserva BrasilAPI) e
  municípios da UF pelo IBGE (`dominios/societario/consultasAbertura.ts`).
- **Regime × CNAE:** `cnae_restricoes` (Simples: Anexo VI = impeditivo, Anexo VII = analisar; Presumido: art. 14, II,
  VI e VII da Lei 9.718/1998). O banco recusa a combinação impeditiva ao salvar a ficha ou um sócio
  (`app.soc_abertura_conferir`), com a mesma frase da tela (`conferirAbertura` em `dominios/societario/abertura.ts`).
  Listas na redação da Res. CGSN 140/2018 com as CGSN 143/2018, 150/2019 e 156/2020. Conferido em 22/11/2026: a
  CGSN 190/2026 (DOU 10/08/2026, efeitos em 01/01/2027) altera os Anexos I a V e insere o XIII, sem mexer nos
  Anexos VI e VII. Alteração posterior entra por migração nova.
- **Faltas e avisos (só tela):** percentuais ≠ 100%, sem administrador, CPF inválido, regime de bens, quotas que não
  fecham, sócio com outras empresas no Simples (LC 123, art. 3º, § 4º, III e IV), receita até R$ 78 mi no Presumido.
- **Documentos:** cada item esperado tem "Anexar" (envia para o processo e já chama `soc_abertura_documento_tipar`); tipo `contrato_social_previo` desde a 114. Cada anexo do processo recebe um tipo (e o sócio) por `soc_abertura_documento_tipar`; a lista de
  esperados vem de `documentosEsperados` (RG/CNH e comprovante por sócio, certidão de casamento, IPTU, locação,
  matrícula ou autorização conforme o imóvel).
- **Concluir:** `soc_concluir_processo` cria o cliente com razão social, fantasia, cidade, UF e regime da ficha (os anexos
  continuam no processo: o cliente do arquivo não muda depois do envio — gatilho `hub_arquivos_imutavel`).

## 6.3.3 Societário: editar e excluir processo (113)

- **Editar dados** (`JanelaEditarProcesso`, `soc_processo_editar`, operar, só em andamento): nome da empresa (enquanto
  não há cliente ligado), CNPJ (14 números), UF, observações, responsável (membro ativo) e previsão (não antes da
  abertura). Na abertura, nome e UF seguem para a ficha. Evento na linha do tempo com o antes e o depois.
- **Excluir processo** (`soc_processo_excluir`, gerir, motivo ≥ 5 letras): não exclui concluído nem processo com
  anexo ativo (arquivo é imutável: retirar antes). Apaga fases, protocolos, taxas, exigências, eventos e ficha
  (cascata); cancela as tarefas das fases (tarefa nunca se apaga); retrato completo em `hub_auditoria`
  (`excluir_processo`). Documento do acervo e conversa do portal ficam, sem o processo.

## 6.4 Mapa de automações (o que acontece sem ninguém clicar)

| Gatilho ou agenda | Quando | O que faz |
| --- | --- | --- |
| pg_cron `gerar-tarefas-recorrentes` | Todo dia 06h05 | Gera as tarefas do mês |
| pg_cron `avisar-vencimentos` → `app.venc_avisar` | Todo dia 06h15 | Avisos de vencimento 60/30/7 dias no sino |
| pg_cron `licencas-diaria` → `app.lic_rotina_diaria` | Todo dia 06h25 | Encerra contratos de licença com prazo vencido, gera as mensalidades do mês (sem duplicar) e, uma vez por dia, avisa no sino (administradores e quem tem Licenças) das mensalidades que venceram ontem e dos clientes que chegaram aos dias de atraso em que o HUB sugere bloquear. Bloquear é manual |
| pg_cron `fin-indices-buscar` → `app.fin_indices_pedir` | Todo dia 06h20 | Pede ao Banco Central (API SGS, por `pg_net`) os últimos 24 meses de IPCA, INPC e IGP-M; a resposta é lida depois e grava `fin_indices` |
| pg_cron `financeiro-recorrentes` → `app.fin_recorrentes_rotina` | Todo dia 06h30 | Lê os índices que chegaram; renova vigências com renovação automática; lança no Financeiro a conta do mês de cada contrato ativo da empresa da gestão cujo dia de gerar chegou — a receber, com a fatura e a fila de envio (043, [6.6](#66-fatura-dos-contratos-a-receber)) — e recupera o mês anterior, sem duplicar; erro num contrato vai para a auditoria e a rotina segue; encerra contratos cujo fim passou; avisa no sino (administradores e Contratos gerir) reajustes do mês e fins de vigência chegando ([módulo](modulos/contratos.md)) |
| pg_cron `tarefas-lembretes` → `app.tarefa_lembretes_rodar` e Função `pessoal-aviso` | A cada minuto; a função só quando há lembrete na fila | Tarefas (089): lembrete do compromisso com horário 10 min antes e na hora, no sino e no aparelho ativado ([6.2.2](#622-compromisso-com-horário-e-lembrete-089-19112026-pedido-do-edvaldo)) |
| pg_cron `pessoal-resumo` → `app.pessoal_resumo_rodar` e Função `pessoal-aviso` | A cada hora (minuto 3); a função só quando há aviso na fila | MDC · Pessoal (076): uma vez por dia, depois da hora escolhida por cada pessoa, o resumo das finanças da família no sino e, para quem ligou, no celular (Web Push). Sem nada a contar, não avisa ([módulo](modulos/pessoal.md#3-resumo-diário-migração-076)) |
| `organizacoes_semear_licencas` | Organização criada | Cadastra os módulos vendáveis e o plano Gestão completa (preço zero) |
| `tarefas_historico` | Toda mudança de tarefa | Grava o histórico |
| `tarefas_fase_societario` | Tarefa de fase concluída | Avança o processo societário |
| `clientes_inativo_venc` | Cliente inativado | Encerra os vencimentos dele |
| `crm_op_etapa` | Oportunidade muda de etapa | Registra a data da etapa |
| `membros_perfil`, `hub_perfis_propagar` | Perfil trocado ou editado | Regrava os acessos da pessoa |
| `aplicar_convites`, `aplicar_convites_portal` | Conta criada pelo convite | Liga a conta à organização ou ao cliente |
| `portal_usuario_nao_equipe` | Acesso de portal criado ou mudado | Impede equipe como usuário do portal e audita |
| pg_cron `agente-balancetes` → Função `balancete-agente` | A cada 15 min, só com a pasta ligada em Configurações › Integrações | Lê a pasta de balancetes do SharePoint, cria rascunhos, move os arquivos e registra em `hub_importacoes` |
| pg_cron `fiscal-captura` → Função `fiscal-captura` | A cada 15 min, só se houver empresa com captura ligada e certificado válido | Para cada empresa liberada: Distribuição DF-e da SEFAZ (NF-e, respeitando 137/656 e 1 hora de espera), ciência automática nos resumos, ADN da NFS-e; grava XML no bucket `fiscal` e as notas/eventos ([fluxo](modulos/notas-fiscais.md#4-fluxos)) |
| `fatura_nfse_aberta` | Fatura cancelada | Recusa se a NFS-e está sendo enviada ou com resultado incerto em produção (046) |
| Ferramenta aberta do HUB (`/ferramentas/simulador-regime`) → `crm_receber_lead` | Lead preenchido na página aberta | Cria a oportunidade no CRM |
| `fin_conta_bancaria_valida`, `fin_categoria_valida`, `fin_titulo_valida`, `est_item_valida` | Gravação de conta bancária, categoria, título ou item | Confere empresa, conta analítica ativa do plano, tipo da categoria x tipo do título, travas de situação do título e de item com saldo |
| `sem_troca_empresa`, `cliente_mesma_org` (tabelas `fin_*` e `est_*`) | Cadastro do Financeiro/estoque alterado | Impede mudar de empresa ou de organização |
| `fin_auditar` | Conta bancária, fornecedor/cliente, categoria, centro de custo, título, item, grupo de produto ou estoque criado/alterado direto pela tela | Registra antes e depois na auditoria (as funções `fin_*`/`est_*` registram o próprio evento) |
| `app.est_recalcular` (chamado por `app.est_gravar` e pelos estornos) | Todo movimento de estoque gravado ou estornado | Recalcula a ficha do item (saldo e custo médio depois de cada movimento) e o custo médio do cadastro |
| `est_pedido_confirmar` / `est_pedido_receber` → `app.est_pedido_lancar` | Venda confirmada / compra recebida | Baixa ou dá entrada no estoque dos itens estocáveis e cria uma conta a receber/pagar por parcela (`fin_lancar`) |
| `est_pedido_cancelar` | Pedido cancelado | Estorna os movimentos do pedido e cancela as parcelas em aberto |

## 6.5 Atendimento: conversa vira tarefa

O cliente abre uma conversa no Portal (`portal_abrir_conversa`); a equipe responde em `/atendimento`. Se o pedido
der trabalho, o botão "virar tarefa" chama `portal_conversa_para_tarefa`, que cria a tarefa ligada à conversa e
avisa o cliente com uma mensagem de sistema.

Telas (molde 8.3.1, desde 02/11/2026): `/atendimento` tem indicadores que filtram (novas, resposta atrasada, minhas),
filtros de busca/situação/assunto e PDF/Excel da lista. A lista e a conversa usam a mesma moldura do "Fale com a MDC"
do Portal (`dominios/atendimento/componentes/PainelConversas`): no computador ficam lado a lado; no celular aparece uma
de cada vez, com o botão "Voltar". Nova conversa (equipe ou cliente) abre na janela `NovaConversa`.

## 6.5.1 Caixa do cliente: documento publicado chega a todos do cliente (139, 10/12/2026)

1. A equipe publica em Atendimento › Caixa dos clientes (`dominios/caixa/componentes/CaixaDosClientes.tsx`): arquivo em
   `<org>/caixa/<cliente>/…`, `hub_arquivos.app = 'caixa'`, `caixa_area` e `competencia` escolhidas. Anexo de tarefa
   marcado "Mostrar ao cliente" também publica (área pelo setor da tarefa, `app.caixa_area_padrao`). Desde 11/12/2026,
   concluir tarefa de cliente com anexos abre `EntregarAoCliente` (tela Tarefas: botão rápido e editor, `aoConcluir`):
   anexos já marcados, confirmar = `visivel_cliente = true` (nada publica sem confirmação).
2. Gatilho `zz_caixa_publicar` grava `publicado_em`; `zz_caixa_avisar` põe na fila `portal_avisos` toda pessoa ativa do
   Portal do cliente e manda o sino (`app.notificar`, link `/portal?empresa=&aba=documentos&arquivo=`).
3. Agendador `portal-avisar` (5 min) → Função `portal-avisar`: espera 3 min para juntar, manda UM e-mail (Graph) e UM
   WhatsApp (modelo `WHATSAPP_MODELO_PORTAL`, 4 campos) por pessoa e cliente, sem anexo, e marca a fila.
4. No Portal, aba Documentos (`PortalDocumentos`, aberta a todos do cliente; quem não tem "documentos" vê só a caixa):
   selo **Novo** até abrir; abrir grava `caixa_arquivo_visto` (a equipe vê "Visto por"). "Meus avisos" (`MeusAvisos`)
   grava celular e canais por `portal_contato_salvar`.
5. Retirar: `hub_arquivo_retirar` (administrador, com motivo); some do Portal.
6. Endereço próprio: `portal.mdcassessoria.com` → `/hub-mdc/portal` (redirect por host em `next.config.ts`, como o
   pessoal); sem login vai a `/login?next=/portal`, que mostra a capa "Portal do Cliente" (`ehEntradaDoPortal`). Falta o
   CNAME do domínio para a Vercel, o domínio no projeto da Vercel e a URL nas "Redirect URLs" do Auth do Supabase.

## 6.6 Fatura dos contratos a receber

Migração 043 (etapa 1, sem integrações). Cada contrato a receber diz **o documento** (NFS-e ou só nota fatura), **o que
enviar** (nota + fatura + boleto, nota + fatura com boleto depois, fatura + boleto ou só a fatura), **o dia de gerar** (1–28)
e **por onde** (e-mail, WhatsApp, Portal do Cliente).

```mermaid
flowchart TD
    CRON[pg_cron 06h30<br/>fin_recorrentes_rotina] --> G{dia de gerar chegou?<br/>contrato ativo da MDC}
    MAO[Gerar fatura agora<br/>fin_fatura_gerar_agora + motivo] --> L
    G -- sim, mês sem conta --> L[fin_recorrente_lancar_mes<br/>trava o contrato]
    L --> T[conta a receber no Financeiro<br/>documento = Fatura AAAA/NNNNN]
    L --> F[fin_faturas<br/>número sem repetir por ano]
    F --> E[fin_envios: um item por canal]
    E --> P{NFS-e?}
    P -- não --> PO[Portal: publicado<br/>portal_minhas_faturas]
    P -- sim --> AN[aguardando_nf<br/>etapa 2: Emissor Nacional]
    AN -. nota emitida .-> PO
    E --> EW[e-mail / WhatsApp:<br/>aguardando configuração]
    EW -. canal ligado .-> FILA[na fila: pg_cron 10 min<br/>Função fatura-enviar]
    FILA --> OK[enviado]
    FILA -. falhou .-> ESP[espera 10 min → 24 h<br/>3ª falha avisa no sino]
    ESP --> FILA
    F -. cancelar com motivo .-> C[cancelada + conta em aberto cancelada]
```

- **Vencimento:** dia de vencer igual ou antes do dia de gerar → vence no mês seguinte (gera 25, vence 5 → 05 do mês
  seguinte); depois → mesmo mês. A pagar continua gerando no dia 1 com vencimento no mesmo mês.
- **Situação:** `gerada` (sem canal) · `aguardando_nf` · `pronta` (falta enviar) · `enviada` (todos os canais) · `cancelada`.
  Boleto: `a_definir` enquanto a plataforma não é escolhida.
- **Sem duplicar:** trava do contrato + índices únicos das contas e faturas não canceladas. Mês cancelado não volta pela
  rotina; volta à mão, com motivo (também serve para o mês que a rotina perdeu).
- **Etapa 2 — NFS-e (046, feito):** ver o fluxo abaixo. Envio real de e-mail (Microsoft 365) e WhatsApp (Meta): 053, falta a TI ligar os
  canais (docs/07, seção 7.7). A fazer: o modo automático da nota.

```mermaid
sequenceDiagram
    actor P as Pessoa (Contratos operar)
    participant T as Faturas › Emitir nota
    participant EF as Função nfse-emitir
    participant DB as Banco
    participant S as Sefin Nacional (mTLS)
    P->>T: Emitir nota (confere ambiente e dados)
    T->>DB: nfse_preparar (dados da DPS e pendências)
    T->>EF: POST {fatura} com o login
    EF->>DB: nfse_preparar com o login (pode_emitir, pronto)
    EF->>DB: nfse_reservar (service_role: trava, nDPS sem repetir)
    EF->>DB: fis_cert_obter (A1 do cofre)
    alt reenvio depois de resultado incerto
      EF->>S: GET /dps/{Id}
      S-->>EF: já saiu (chave) → GET /nfse/{chave} · ou 404 → segue
    end
    EF->>S: POST /nfse {dpsXmlGZipB64} (DPS assinada)
    S-->>EF: 201 chaveAcesso + nfseXmlGZipB64 · 4xx erros · sem resposta
    EF->>DB: Storage fiscal/nfse-emitidas + nfse_registrar_resultado
    DB-->>T: produção: fatura emitida → fin_fatura_processar (Portal)
```

## 6.7 Comercial: proposta direta (14/12/2026, pedido do Edvaldo)

1. **Nova oportunidade** começa pelo CNPJ: `CampoCnpj` → `consultarCnpj` (BrasilAPI/Receita) → `comDadosDaReceita`
   preenche razão social, empresa (fantasia), cidade, UF, e-mail e telefone vazios; o `ResumoCnpj` mostra situação e sócios.
2. **Proposta direta** (botão na tela Comercial) abre `MontarProposta` sem oportunidade: dados do cliente pelo CNPJ,
   honorário, funcionários, implantação, 13º, início, validade, serviços e observações (`dominios/comercial/proposta.ts`,
   `linhasInvestimento`, `honorarioTotal`, `outras_empresas` = demais CNPJs com o honorário de cada um, com teste).
3. **Gerar proposta**: `criarOportunidade(..., etapa: "proposta")` (insert direto: o gatilho `crm_op_etapa` só age no
   update; só "novo" ou "proposta" são aceitos pelo tipo) → PDF por `gerarPropostaPdf` (`propostaPdf.ts`: capa, quem somos, diferenciais, cultura e combinados, escopo, investimento com a tabela dos CNPJs, passos e de acordo; textos institucionais em `APRESENTACAO_MDC`) → anexo
   `hub_arquivos` app `comercial` (= Propostas em PDF) → nota no histórico → download assinado (`proposta-pdf`).
4. Na ficha, **Montar proposta** usa a mesma janela com a oportunidade: anexa e, se a etapa estava antes de Proposta,
   move para Proposta (`moverEtapa`, que registra a mudança no histórico).

### 6.5.2 Caixa do cliente: balancete validado e lote pelo CNPJ (14/12/2026)

- **Balancete validado (Fase B):** em Demonstrativos, publicar o mês (`portal_publicar_balancete`) chama em seguida a
  Função `demonstrativo-pdf` (PDF oficial do mês) e `publicarNaCaixa` (`dominios/caixa/publicar.ts`) na área
  `contabil` e competência do balancete; nome por `nomeDemonstrativoCaixa` ("(revisão N)" se o mês já estava na caixa).
  Falha aqui não desfaz a publicação: a mensagem diz o motivo. Daí em diante segue a Caixa (aviso 139, SharePoint 141).
- **Lote pelo CNPJ (Fase C):** `PublicarEmLote` lê o CNPJ do nome de cada arquivo (`cnpjNoNome`) e acha o cliente
  (`clienteDoArquivo`: CNPJ igual, ou a raiz de um único cliente = "confira"); a equipe confere/troca e só então publica.


## 6.9 Intranet (Ledgra Conecta)

A intranet é um **sistema próprio**, com banco e Vercel próprios. O código fica em `conecta/` e a explicação completa em `conecta/README.md`.

**Como a pessoa entra pelo HUB**

1. A pessoa clica em **Intranet** no menu lateral (`BotaoIntranet`).
2. A Função `conecta-entrar` monta o passe:
   - lê nome, setor, perfil (que vai como cargo) e papel de quem está logado;
   - assina com o segredo `CONECTA_CHAVE_PRIVADA`, com validade de 2 minutos e uso único;
   - devolve `<CONECTA_URL>/entrar#passe=…`.
3. A intranet confere a assinatura com a chave pública, cria a sessão e leva a pessoa ao setor e às funções dela.

**Papéis do HUB na intranet**

| HUB | Intranet |
|---|---|
| admin | admin |
| gestor | gestor |
| analista | leitor |
| TV | não entra |
