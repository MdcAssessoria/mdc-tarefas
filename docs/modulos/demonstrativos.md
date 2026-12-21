# Módulo Demonstrativos

> **Resumo:** a equipe importa o balancete do Domínio (um arquivo ou vários de uma vez), o HUB calcula balanço, DRE,
> DFC, índices e fragilidades, a equipe revisa e publica, e o cliente vê no Portal. A análise pode ser vista por mês,
> trimestre, semestre ou ano do calendário, com comparação ao mesmo período do ano anterior.

## 1. Telas

| Endereço | Quem usa | O que faz |
| --- | --- | --- |
| `/demonstrativos` | Equipe | Lista de balancetes no molde 8.3.1: indicadores que filtram (a revisar, publicados, conferência pendente), filtros de empresa/competência/situação (+ fragilidades em "Mais filtros"), PDF e Excel do que está na tela; reprocessar rascunhos |
| `/demonstrativos/importar` | Equipe (operar) | Importa **um** arquivo (revisão conta a conta antes de gravar) ou **vários** de uma vez (lote) |
| `/demonstrativos/[id]` | Equipe | Análise do cliente: Painel, Balanço/DRE/DFC, Balancete, Índices, Fragilidades, Parecer; publicar (pede confirmação se há conferência pendente), despublicar (confirma) e **Excluir** em rascunho (`JanelaMotivo` → `portal_balancete_excluir`, 145). Ajuste de grupo ou de linha da DFC abre a janela "Só para esta empresa" / "Para todas as empresas" (`JanelaEscolha`) |
| `/demonstrativos/importacoes` | Equipe | Histórico de importações: indicadores por resultado, período em um clique, PDF/Excel |
| `/demonstrativos/riscos` | Equipe | Riscos da carteira (último balancete de cada cliente), indicadores que filtram, PDF/Excel |
| `/auditoria-fiscal` (módulo próprio desde a 125) | Ferramenta Auditoria fiscal (enviar: operar) | Auditoria fiscal do relatório do SAP pelo Ledgra Auditor (122): envio (empresa, CNPJ da filial, regime de PIS/COFINS, arquivo .txt/.xlsx/.csv), histórico com período e busca, resultado com indicadores que filtram, contagem por regra (clique filtra), achados com PDF/Excel e link **Abrir no Ledgra**. Ver seção 3c |
| `/demonstrativos/certificado` | Administrador | e-CPF do contador e e-CNPJ da organização que assinam o PDF |
| `/portal` (abas Resumo, Balanço/DRE/DFC, Balancete, Índices, Parecer) | Cliente | Só os balancetes publicados (`dominios/portal/componentes/PortalDemonstrativos`) |

**Gráficos (desde 02/11/2026):** `componentes/Graficos.tsx` desenha cascata, evolução e colunas na largura real do
quadro (`lib/useLargura`), com letra de 11–12 px de verdade no computador e no celular. Abaixo de 520 px a cascata
vira barras deitadas com o nome e o valor escritos em cada linha, e os gráficos de mês pulam rótulos do eixo para não
encavalar; as legendas são HTML e quebram linha. Antes o SVG tinha 720 px fixos e encolhia: a letra chegava a 5 px no
celular (auditoria de 02/11/2026). As cores continuam as de `componentes/paletas.ts`.

**Tabelas no padrão demonstrativo da MDC (desde 21/11/2026):** Balanço, DRE, DFC (`componentes/Demonstracoes.tsx`) e
o balancete em árvore (`componentes/ArvoreBalancete.tsx`) usam o mesmo quadro do BI de Gestão
(`components/ui/QuadroDemonstrativo.tsx` + estilo `.demo` em `globals.css`): cabeçalho verde preso no topo, primeira
coluna presa ao rolar para o lado, subtotais em verde-claro, resultado com filete dourado e coluna principal destacada.
O balanço mostra Ativo e Passivo + PL um embaixo do outro até telas muito largas (2xl), para não cortar a variação.

Código: regras em `web/src/dominios/demonstrativos/` (leitura e cálculos em `balancete/`, `calculosDemonstracoes.ts`,
`periodos.ts`, `selecaoPeriodo.ts`, `importacaoLote.ts`, gravação em `repositorio.ts`, peças de tela em `componentes/`);
pedaços da tela de importação em `web/src/app/(hub)/demonstrativos/importar/_componentes/`; editor do parecer em
`componentes/EditorParecer.tsx`. As telas não mexem nos arquivos de cálculo copiados para a função Edge
(`scripts/sync-funcoes.sh`).

## 2. Visão por período

No topo da análise (equipe: abas Painel, Balanço/DRE/DFC e Índices; Portal: todas as abas) ficam três escolhas:
**Ano** (só anos com balancete) · **Visão** (Mês, Trimestre, Semestre, Ano) · **Qual período** (jan…dez,
1º–4º trimestre, 1º–2º semestre, ano inteiro). A visão fica lembrada no navegador; ano e período começam no
período que contém o balancete aberto (equipe) ou no último com dado (Portal).

| Regra | Onde |
| --- | --- |
| Períodos fixos do calendário: jan–mar = 1º trimestre, jan–jun = 1º semestre, ano = todos os meses | `selecaoPeriodo.ts` (`mesesDoPeriodo`) |
| DRE e DFC somam os meses; balanço é o do último mês importado contra a abertura do primeiro | `periodos.ts` (`agregar`), chamado por `selecionar` |
| Índices: margens e carga sobre a DRE do período; liquidez e endividamento no fechamento; prazos pela média dos meses | `periodos.ts` (regras de antes, sem mudança) |
| Completude em linguagem simples: "3 de 3 meses importados", "2 de 3 meses importados · falta mar/2024" | `selecionar` |
| Comparação com o mesmo período do ano anterior quando ele existe (KPIs, DRE, DFC, PDF e Excel do período) | `mesmoPeriodoAnoAnterior` |
| Opção sem dado aparece desabilitada com o porquê | `opcoesDoAno`, `visoesDoAno` |
| Balancete **acumulado** (vários meses num arquivo, ex.: jan–dez de MDC e Greencore): é usado direto no menor período do calendário que o contém (jan–dez → Ano; jan–mar → 1º trimestre). Mês/Trimestre/Semestre cobertos só por ele ficam indisponíveis: "este cliente enviou o balancete do ano inteiro de uma vez" | `ehAcumulado`, `selecionar` |

Exportação:
- **Baixar PDF · <período>** (`componentes/BotaoPdf.tsx` → Função Edge `demonstrativo-pdf`): o PDF **completo** (capa,
  termômetro, balanço, DRE, DFC, índices, pontos de atenção e balancete de verificação) **do período escolhido**, assinado
  com o certificado A1 quando tudo o que entra nele está publicado. O botão manda só a escolha (ano, visão, número); o
  servidor refaz o período com as mesmas regras da tela (`selecaoPeriodo.ts`, `periodos.ts`, `linhasPeriodo.ts`, copiados
  pelo `scripts/sync-funcoes.sh`) **usando só meses publicados**, para ninguém conseguir mandar números próprios para um
  documento assinado. Mês único = PDF daquele mês (com acumulado do ano); trimestre/semestre/ano = coluna de comparação
  com o mesmo período do ano anterior, balancete do período (abertura do 1º mês, movimento somado, fechamento do último)
  e sem parecer (o parecer é mensal). Regra única para tela e servidor (`pdfPeriodo.ts`):
  - **completo** (todos os meses do período publicados): sai assinado;
  - **parcial** (só faltam os últimos meses): sai **assinado** desde 18/12/2026 (decisão do Edvaldo, revê o A-P1 da
    auditoria de 31/10), com selo dourado "PERÍODO PARCIAL", nota no fim e "-parcial" no nome; sem marca d'água;
  - **Só demonstrações** (19/12/2026): `so_demonstracoes: true` no corpo → `apenasDemonstracoes` em `gerarPdf`: capa
    simples ("Demonstrações contábeis"), Balanço, DRE, balancete e responsabilidade técnica/assinatura; sem termômetro,
    números-chave, análise, DFC, índices, pontos de atenção e parecer. Arquivo com "-demonstracoes" no nome.
  - **lacuna** (falta mês publicado no meio ou no começo): não gera, porque caixa e balancete não fechariam; o botão
    fica desligado e diz o que publicar (no Portal: "fica disponível quando a MDC concluir …").
  - A coluna de comparação com o ano anterior só aparece quando os dois períodos estão completos.
  - Limitação conhecida: empresa aberta no meio do ano cai em "lacuna" no PDF anual do primeiro exercício.
  - Acabamento (04/11/2026): rascunho leva marca d'água "RASCUNHO" e selo em
    **todas** as páginas (D-03); descrição longa de conta quebra linha em vez de terminar em "…" (D-10); o balancete
    de verificação fecha com o **total de débitos e créditos** das contas analíticas e diz se está equilibrado (DES-05);
    o papel timbrado lê razão social, CNPJ e cidade da **empresa da Gestão** da organização (cadastro), com os dados
    da MDC como reserva (D-11). Testes em `supabase/functions/demonstrativo-pdf/pdf_test.ts` (Deno).
- **Excel do período** (`componentes/ExportarPeriodo.tsx`): planilha no navegador com os valores como número.

```mermaid
flowchart LR
    H[(portal_balancetes<br/>do cliente)] --> A{Ano · Visão · Qual período}
    A --> S[selecionar]
    S -->|há acumulado do período| AC[usa o acumulado direto]
    S -->|balancetes mensais| AG[agregar: soma DRE e DFC,<br/>balanço do último mês,<br/>índices do período]
    AC --> P[Painel · Demonstrações · Índices]
    AG --> P
    S --> C[completude:<br/>3 de 3 meses / falta mar]
    A --> ANT[mesmo período<br/>do ano anterior] --> P
    P --> X[PDF e Excel do período<br/>no navegador]
    S --> B[balancete-base = último mês] --> PDF[PDF assinado<br/>demonstrativo-pdf]
```

## 3. Importação em lote

```mermaid
sequenceDiagram
    actor A as Analista
    participant T as Importar balancete
    participant L as importacaoLote.ts + leitor
    participant R as repositorio.ts (salvarBalancete)
    participant DB as Banco
    A->>T: arrasta vários Excel (várias empresas e meses)
    T->>L: lerBalancete em cada arquivo
    L-->>T: empresa (CNPJ ou código Domínio), competência, período (mês ou acumulado)
    T->>DB: balancetes já gravados da organização (cliente, competência, situação)
    T-->>A: lista: arquivo · empresa · competência · situação
    A->>T: escolhe empresa não reconhecida, marca "substituir rascunho"
    A->>T: Importar todos
    loop um arquivo por vez (barra de progresso)
        T->>R: classificar com o mapa da empresa + salvarBalancete
        R->>DB: grava rascunho + linhas
    end
    T-->>A: resumo por empresa (entrou / ficou de fora + motivo), PDF e Excel
```

Situações de cada arquivo: **Pronto**, **Pronto · substitui o rascunho**, **Empresa não encontrada** (escolha na lista),
**Falta a competência**, **Já existe (rascunho)** (marque "Substituir"), **Já publicado** (nunca substitui: despublique
antes), **Repetido neste lote**, **Arquivo ilegível** (com o motivo do leitor). Só os prontos são gravados.
Um arquivo só continua na revisão detalhada de sempre (grupos conta a conta, conferências e prévia).

## 3b. Pasta do SharePoint (agente automático)

Configurado em **Configurações › Integrações** (só administrador): endereço do site, biblioteca e pasta, gravados em
`hub_integracoes` (nada fica no código). A cada 15 minutos o `pg_cron` (`agente-balancetes`) chama a Função Edge
`balancete-agente`, que para cada arquivo da pasta:

1. lê com o SheetJS 0.20.3 e as **mesmas regras da tela** (cópias em `supabase/functions/balancete-agente/nucleo/`,
   geradas por `scripts/sync-funcoes.sh` a partir de `web/src`: leitura, classificação, `analise.ts`, reconhecimento da empresa);
2. reconhece a empresa (CNPJ ou código do Domínio) e a competência; classifica com as regras salvas;
3. grava o **rascunho** pela mesma função do banco da tela (`portal_gravar_balancete`, origem `pasta`), numa transação só;
4. move o arquivo para **Processados** ou **Com problema** e registra em `hub_importacoes`;
5. avisa no sino os administradores e gestores.

Nunca publica e nunca substitui mês publicado nem rascunho existente (ficam "para revisar", com o motivo). O acesso à
Microsoft é um aplicativo do Entra ID com `Sites.Selected` (só aquele site); segredos `MS_TENANT_ID`, `MS_CLIENT_ID`,
`MS_CLIENT_SECRET` nos segredos da função. Passo a passo do TI: [`infra/microsoft-365/README.md`](../../infra/microsoft-365/README.md).
A chamada do agendador usa um token gerado pelo próprio banco e guardado no Vault (`agente_balancete_token`).

**Histórico de importações** (`/demonstrativos/importacoes`): tudo o que chegou (um arquivo, lote ou pasta), com filtros
de período, porta e resultado, e exportação em PDF e Excel.

## 3c. Auditoria fiscal do SAP pelo Ledgra (122, 26/11/2026; módulo próprio desde a 125)

> **27/11/2026 (125):** a tela saiu de Demonstrativos e virou o módulo **Auditoria fiscal** (`/auditoria-fiscal`,
> ferramenta `auditoria_fiscal`; o endereço antigo redireciona). A permissão deixou de ser a de Demonstrativos: ver =
> histórico (RLS de `auditorias_erp`), operar = enviar (`auditoria_erp_pode`). Ninguém herdou o acesso.

```mermaid
sequenceDiagram
    participant Tela as Tela (HUB)
    participant F as Função ledgra-auditoria
    participant L as Ledgra (/api/public/hub/auditoria-erp)
    Tela->>F: arquivo do SAP + empresa + CNPJ + regime (login da pessoa)
    F->>F: auditoria_erp_pode (Auditoria fiscal, operar)
    F->>L: gzip+base64, x-hub-integracao (código do Ledgra no Vault, integracao_token_ler)
    L->>L: confere como o usuário do Ledgra com o mesmo e-mail (Auditor da empresa)
    L-->>F: id, link, contagem por regra, até 1.000 achados
    F->>F: grava auditorias_erp (chave de serviço)
    F-->>Tela: id → abre o resultado
```

- **Quem pode:** enviar exige Auditoria fiscal **operar** (`auditoria_erp_pode`, com o login de quem chamou); ver o
  histórico exige Auditoria fiscal **ver** (RLS de `auditorias_erp`). No Ledgra, a pessoa precisa ter o Ledgra Auditor
  liberado para a empresa **com o mesmo e-mail** do HUB, e a empresa precisa estar cadastrada lá com o CNPJ da filial.
- **Código de integração:** o mesmo do Ledgra (092, Vault `integracao_token_ledgra`); a Função lê por
  `integracao_token_ler` (só `service_role`). Endereço do Ledgra: segredo opcional `LEDGRA_URL` da Função (padrão
  `https://ledgra.com.br`). Ninguém digita código.
- **O que o Ledgra confere:** regras R01–R36 do relatório do ERP, regras próprias, utilizações × CFOP × CST/crédito de
  ICMS × PIS/COFINS por regime e o XML do fornecedor guardado no Ledgra XML (CFOP do fornecedor × CFOP de entrada,
  NCM, valores, ICMS destacado, nota cancelada, emitente). Detalhes no `docs/frentes/auditor.md` do Ledgra.
- **Arquivo:** o `.txt` que o SAP grava ao exportar (UTF-16 com tabulação) ou `.xlsx/.xls/.csv`; até 40 MB. Vai em gzip
  porque o servidor do Ledgra aceita até 4,5 MB por pedido.
- **Regras de validação** (`/auditoria-fiscal/regras`, 125): regras próprias e utilizações do ERP, a MESMA biblioteca do
  Ledgra (`auditor.erp_regras`, `auditor.erp_utilizacoes`). Função `ledgra-regras` (verify_jwt; `auditoria_regras_pode`:
  ver para listar, operar para gravar) → Ledgra `POST /api/public/hub/auditoria-erp-regras` (Ledgra 20261665, porta
  `auditor_erp_hub` como o usuário com o mesmo e-mail; gravar = equipe MDC; "todas as empresas" = Administrador MDC).
  A empresa vai pelo CNPJ; o Ledgra descarta qualquer `empresa_id` vindo do navegador. Regras puras em
  `web/src/dominios/auditoriaFiscal/regras.ts` (com teste).
- Código: tela `web/src/app/(hub)/auditoria-fiscal/page.tsx`, regras puras em
  `web/src/dominios/auditoriaFiscal/auditoriaFiscal.ts` (com teste), Função `supabase/functions/ledgra-auditoria/`.

## 4. Tabelas usadas

| Tabela | Uso no módulo |
| --- | --- |
| `portal_balancetes` | Um registro por cliente e competência (resumo, índices, alertas, conferências, demonstrações, `periodo_inicio`/`periodo_fim`, situação rascunho/publicado) |
| `portal_balancete_linhas` | Contas do balancete importado |
| `portal_mapa_contas` | Regra conta → grupo (padrão da organização ou do cliente) |
| `portal_mapa_dfc` | Regra conta → linha da DFC |
| `portal_pareceres` | Parecer técnico por balancete, com versões |
| `hub_integracoes` | Configuração da pasta do SharePoint (só administrador) |
| `hub_importacoes` | Histórico de importações (arquivo, lote, pasta) |
| `auditorias_erp` | Auditoria fiscal do SAP (122): CNPJ, arquivo, regime, link e id da conferência no Ledgra, linhas, resumo, contagem por regra e até 1.000 achados. Lê quem tem Demonstrativos; grava só a Função `ledgra-auditoria` |
| `org_papel_timbrado` | Telefone, site, e-mail, Instagram e responsável técnico (nome e CRC) que saem no rodapé e na responsabilidade técnica do PDF (052, D-11). Editado em Configurações › Organização e painel › "Papel timbrado dos documentos", só pelo administrador (`org_papel_timbrado_salvar`, auditado); a função `demonstrativo-pdf` lê daqui e, campo vazio, usa o padrão da MDC. Razão social, CNPJ e cidade continuam vindo do cadastro da empresa da Gestão |

Detalhes de colunas e travas no [capítulo 4](../04-banco-de-dados.md); o fluxo até o Portal na [seção 6.1](../06-fluxos.md#61-balancete-do-excel-do-domínio-ao-portal-do-cliente).

## 4b. Conferências que travam a publicação e regras de grupo (18/12/2026)

- `conferir` (`balancete/fragilidades.ts`) ganhou **Contas-mãe = soma das contas abaixo** (`contasMaeQueNaoBatem`, em
  `leitura.ts`). `CONFERENCIAS_QUE_TRAVAM` = balancete fechado, equação do balanço e contas-mãe: com qualquer uma
  reprovada a tela do balancete não publica (antes pedia "Publicar mesmo assim"). O banco também recusa
  (`portal_publicar_balancete`, migração 144, aplicada em 18/12/2026 com aprovação do Edvaldo).
- Causa: Greencore 06/2026 e 11/2026 publicados com R$ 39 mi e R$ 2,35 mi de diferença e três contas-mãe sem as filhas
  (Duplicatas a receber, Mercadorias/Produtos/Insumos, Empréstimos LP); todos os índices e a DFC saíram errados.
- `resumoAnterior` (tela) e o agente (`balancete-agente/agente.ts`) comparam os alertas só com um balancete anterior
  que passou nas conferências que travam.
- Regras de `classificacao.ts`: `ADIANTAMENTO` no ativo → `ac_outros` (antes caía em Clientes pela conta-mãe);
  participação/cota de cooperativa no não circulante → `anc_permanente` (antes "BANCO SICOOB" ia para o caixa);
  qualquer `ac_*` dentro do não circulante vira `anc_rlp` (ou `anc_permanente` se for investimento); `PARC`
  (parcelamento e os juros dele) → `pc_obrigacoes`/`pnc_outros` antes da regra de empréstimos; receitas financeiras
  passam a pegar `JUROS RECEBIDOS/RECIBOS`, `JUROS … ATRASO` e `RENDIMENTOS … APLICAC`.
- Margens dos índices continuam sobre a receita líquida; o texto de cada uma agora diz isso (a DRE mostra % da bruta).

## 4c. Excluir balancete importado (145, 18/12/2026)

- `portal_balancete_excluir(p_balancete, p_motivo)`: quem gere Demonstrativos, só `rascunho` (publicado: despublicar
  antes), motivo com 5+ letras. Grava `excluir_balancete` em `hub_auditoria` (cliente, competência, arquivo, quem e quando
  importou, motivo) e apaga; contas (`portal_balancete_linhas`) e parecer saem pela chave estrangeira em cascata.
- A política `bal_equipe_delete` passou a exigir `status = 'rascunho'`: nem pela API um publicado é apagado.

## 4d. DFC: holdings do grupo e texto do caixa (18/12/2026)

- `linhaDfcAuto` (`calculosDemonstracoes.ts`): descrição de empresa de participações (`PARTICIPAC` ou `PART` seguido de
  `LTDA`, `S/A`, `EIRELI` ou `SERV`) conta como parte relacionada: no ativo vai para `emprestimos_concedidos`
  (investimento), no passivo para `socios` (financiamento). Causa: Greencore 11/2026 com Andromeda Participações
  (R$ 7,9 mi) e Pegasus Part (R$ 1,1 mi) em "Outros adiantamentos" puxando o caixa da operação para −R$ 12,6 mi; com a
  regra fica −R$ 3,6 mi. Cota de cooperativa (`anc_permanente`) não é afetada.
- `ondeFicou(dfc)`: os dois maiores consumos do capital de giro, em palavras. Usado na frase do pilar "Gerar caixa" e
  no cartão "Caixa gerado pela operação" quando o FCO é negativo (antes mostrava "−336,9% do lucro virou caixa").
  Na aba de demonstrações, "Lucro que virou caixa" negativo aparece como "nada".
- `Termometro` (`Graficos.tsx`): o número saiu de cima do eixo (era cortado pelo ponteiro perto de 50) e fica abaixo,
  na cor da faixa, com "/ 100".
- Balancetes já importados só mudam com **Recalcular**.

## 4d-bis. Excluir publicado (21/12/2026)

Pedido do Edvaldo: o botão Excluir aparece também no balancete publicado. A tela despublica
(`portal_publicar_balancete(false)`) e em seguida exclui (`portal_balancete_excluir`, que continua só aceitando
rascunho); os dois passos ficam no histórico.

## 4e. Assinatura da empresa e do contador (146, 19/12/2026)

Regra do Edvaldo: o PDF publicado sai com a assinatura **pela empresa** (quando há certificado) e **sempre pelo contador**
(CC art. 1.184 §2º; Lei 6.404/76 art. 177 §4º). Não há autorização a registrar: a decisão é da MDC.

- **Contador**: e-CPF com o CRC em `hub_certificados_contador` (Vault; `cert_contador_salvar/_obter/_remover`, só
  service_role; Função `certificado` com `tipo=contador`, exige e-CPF e CRC). Sem e-CPF válido, o e-CNPJ do escritório
  (`hub_certificados`, 013) com o CRC do escritório (`hub_certificados.crc`, `cert_crc_definir`, também exigido no envio).
- **Empresa**: o Ledgra escolhe no Cofre: 1º o e-CPF do sócio/responsável (`xml_privado.certificados_pf`, o mesmo do
  WebISS), 2º o e-CNPJ da empresa. A chave nunca vem ao HUB. Sem nenhum, sai só o contador e a tela avisa.
- **Fluxo** (`demonstrativo-pdf/index.ts` › `finalizar`): o HUB CONSULTA o Ledgra (`acao: "consultar"`) para saber quem
  assina e desenhar o quadro; gera o PDF, reserva o campo (`reservarCampo`, `@signpdf/placeholder-plain`, atualização
  incremental) e manda a `POST <LEDGRA_URL>/api/public/hub/assinar-pdf` (código `integracao_token_ler('ledgra')`, PR
  ledgra-mdc #635). Volta assinado → o contador assina em seguida, sem invalidar a primeira (conferido no `pdfsig`).
  Falhou → o PDF é refeito sem a linha da empresa, sai só com o contador e `x-aviso-assinatura` leva o motivo.
  Cabeçalhos `x-assinado-empresa` e `x-assinante-empresa` (ecpf/ecnpj).
- **Só a assinatura do contador** (`so_contador: true`, caixa no `BotaoPdf` com `escolherAssinatura`, só na equipe): para
  quando quem recebe exige o e-CPF do sócio e a MDC não o tem; o sócio assina depois por conta própria.
- Teste: `demonstrativo-pdf/assinatura_test.ts` (duas assinaturas, a segunda sem mexer nos bytes da primeira).

## 5. Limitações conhecidas

- Na tela, o cálculo ainda roda no navegador (o agente da pasta já calcula no servidor, com as mesmas regras); cada
  balancete é gravado numa transação só, mas o lote grava arquivo a arquivo: se a conexão cair no meio, os que já foram
  ficam gravados e o resumo mostra o resto.
- O PDF de trimestre, semestre ou ano não traz parecer técnico nem comentário do contador (os dois são mensais); os
  pontos de atenção são os do último mês do período.
- Período com mês faltando soma só os meses importados (a completude avisa); o balanço é o do último mês importado.
- Prazos médios do período são a média simples dos meses (regra de `periodos.ts`).
- Balancete acumulado que não começa em janeiro é tratado a partir de janeiro do ano da competência.
- Na tela da equipe as abas Balancete, Fragilidades e Parecer continuam sendo do arquivo aberto, não do período.
- O agente lê até 8 arquivos por organização a cada 15 minutos; o resto entra na rodada seguinte.
