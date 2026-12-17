# Ledgra Conecta — intranet

Sistema próprio (banco e endereço próprios) para:
- comunicados;
- leitura obrigatória com registro de ciência;
- biblioteca de documentos por **setor e função**.

Pode ser aberto de dentro do HUB-MDC, do EXato e do Ledgra, ou vendido sozinho.
O plano completo está no projeto SISTEMA: `claude/intranet-ledgra-plano.md`.
Autor: Edvaldo Ribeiro de Carvalho / MDC Assessoria.

## Pastas

| Pasta | O que tem |
|---|---|
| `supabase/migrations` | Banco: tabelas, regras de acesso (RLS) e todas as gravações (funções). Migração nova = arquivo novo `NNN_assunto.sql`; nunca edite uma já aplicada. |
| `supabase/testes` | Testes do banco num Postgres embutido (PGlite). Cada regra tem o caso que funciona e o ataque bloqueado. |
| `web/` | Telas (Next.js 16 + React 19 + Tailwind 4). |
| `web/src/dominios` | Regras puras, com teste: tempo de leitura, passe de entrada, pastas da biblioteca, leitura de PDF. |
| `web/src/app/api/entrar` | Entrada pelo passe assinado (HUB, EXato, Ledgra). |
| `web/src/app/api/sharepoint/sincronizar` | Cópia das versões para a pasta "Intranet" do SharePoint (agendada de hora em hora). |

## Comandos

```bash
cd conecta/web
npm run verificar                                    # tipos, lint, testes e build
PGLITE_DIR=$PWD/node_modules npm run teste:banco     # testes do banco
```

## Regras que não mudam

- **Português em tudo**, tela para público leigo e Excel/PDF em toda lista.
- **Gravação só pelas funções do banco** (`security definer`, `search_path` vazio, permissão conferida no início).
  - O navegador não tem `insert`, `update` nem `delete` em nenhuma tabela.
  - Cada conta (empresa) só enxerga o que é dela.
- **Ciência (`ciencias`) e histórico nunca mudam nem são apagados.** Isso vale também para a chave de serviço, que é barrada por gatilho.
- **A ciência só vale pela leitura no visualizador:**
  - todas as páginas passaram pela tela;
  - o tempo mínimo foi cumprido com a tela em uso;
  - o servidor confere de novo o tempo pela hora da abertura (`leitura_abrir`).
- **Tempo mínimo de leitura** = palavras ÷ palavras por minuto, com mínimo de 30 s e de 20 s por página.
  - No banco: `app.tempo_leitura`. Na tela: `dominios/leitura/tempo.ts`.
- **Código do documento:** `SETOR-TIPO-NNN`, dado pelo banco, e nunca muda.
- **Pasta do arquivo:**
  - Armazenamento interno: `<conta>/documentos/NN/TIPO/CÓDIGO/CÓDIGO_vNN_AAAA-MM-DD.pdf`.
  - SharePoint: `NN Setor/TIPO Nome/CÓDIGO Título/…` (`caminhoSharePoint`).
- **Segredos:** nunca no código. O responsável cadastra nos painéis.

## Entrada pelos outros sistemas (passe)

1. **Chave:** em Administração › Sistemas ligados, o administrador clica em **Gerar chave**.
   - A chave **pública** fica guardada no banco.
   - A **privada** aparece uma vez só, para ser colada nos segredos do outro sistema (`CONECTA_CHAVE_PRIVADA`).
2. **Passe:** o outro sistema assina um JWT ES256 com validade de até 5 minutos.
   - Cabeçalho: `iss` = id do sistema, `aud` = `conecta`, `sub` = id da pessoa lá, `jti` = id único.
   - Conteúdo: `conta` (id da empresa lá), `conta_nome`, `nome`, `email`, `setor`, `cargo` e `papel` (leitor, gestor, diretoria ou admin).
3. **Abertura:** o outro sistema abre `https://<intranet>/entrar#passe=<jwt>`.
   - O passe vale uma vez só.
   - A pessoa cai no setor de mesmo nome e na função ligada ao cargo (de-para em Funções e cargos).
4. **HUB:** a Função Edge `conecta-entrar` faz o passo 2. O menu lateral do HUB ganhou o botão **Intranet**.

## Variáveis (painel da Vercel do Conecta)

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY` | Endereço e chave pública do projeto Supabase do Conecta |
| `SUPABASE_SERVICE_ROLE_KEY` | Só servidor: entrada pelo passe e cópia para o SharePoint |
| `CRON_SECRET` | Agendamento da cópia para o SharePoint |
| `CONECTA_MS_TENANT_ID`, `CONECTA_MS_CLIENT_ID`, `CONECTA_MS_CLIENT_SECRET` | Aplicativo do Azure com **Sites.Selected** liberado só para o site "Intranet" |

## Primeiro acesso

O e-mail da tabela `primeiro_acesso` (edvaldo@mdcassessoria.com) cria a conta da empresa e vira administrador.

1. Crie o login em Supabase › Authentication › Add user (a senha é digitada pela própria pessoa).
2. Entre em `/login`.

Depois do primeiro acesso:
1. Cadastre os setores (há um botão que cria os 10 sugeridos).
2. Cadastre as funções e o de-para de cargos.
3. Gere a chave do HUB e ligue a empresa ao código da organização no HUB.
