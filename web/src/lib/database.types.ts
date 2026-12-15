export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      auditorias_erp: {
        Row: {
          achados: NonNullable<Json>;
          arquivo_nome: string;
          cliente_id: string | null;
          cnpj: string;
          criado_em: string;
          empresa: string | null;
          fora: number;
          id: string;
          ledgra_id: string;
          linhas: number;
          link: string;
          org_id: string;
          por_regra: NonNullable<Json>;
          regime: string;
          resumo: NonNullable<Json>;
          solicitado_por: string;
        };
        ComputedFields: never;
        Insert: {
          achados?: NonNullable<Json>;
          arquivo_nome: string;
          cliente_id?: string | null;
          cnpj: string;
          criado_em?: string;
          empresa?: string | null;
          fora?: number;
          id?: string;
          ledgra_id: string;
          linhas?: number;
          link: string;
          org_id: string;
          por_regra?: NonNullable<Json>;
          regime?: string;
          resumo?: NonNullable<Json>;
          solicitado_por: string;
        };
        Update: {
          achados?: NonNullable<Json>;
          arquivo_nome?: string;
          cliente_id?: string | null;
          cnpj?: string;
          criado_em?: string;
          empresa?: string | null;
          fora?: number;
          id?: string;
          ledgra_id?: string;
          linhas?: number;
          link?: string;
          org_id?: string;
          por_regra?: NonNullable<Json>;
          regime?: string;
          resumo?: NonNullable<Json>;
          solicitado_por?: string;
        };
        Relationships: [
          {
            foreignKeyName: "auditorias_erp_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "auditorias_erp_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_acessos: {
        Row: {
          cliente_id: string;
          decidido_em: string | null;
          decidido_por: string | null;
          id: string;
          motivo: string;
          org_id: string;
          pedido_em: string;
          resposta: string | null;
          situacao: string;
          user_id: string;
          valido_ate: string | null;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          decidido_em?: string | null;
          decidido_por?: string | null;
          id?: string;
          motivo: string;
          org_id: string;
          pedido_em?: string;
          resposta?: string | null;
          situacao?: string;
          user_id: string;
          valido_ate?: string | null;
        };
        Update: {
          cliente_id?: string;
          decidido_em?: string | null;
          decidido_por?: string | null;
          id?: string;
          motivo?: string;
          org_id?: string;
          pedido_em?: string;
          resposta?: string | null;
          situacao?: string;
          user_id?: string;
          valido_ate?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bi_acessos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_acessos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_cfop_regras: {
        Row: {
          cfop: string;
          linha_dre: string;
          observacao: string | null;
        };
        ComputedFields: never;
        Insert: {
          cfop: string;
          linha_dre: string;
          observacao?: string | null;
        };
        Update: {
          cfop?: string;
          linha_dre?: string;
          observacao?: string | null;
        };
        Relationships: [];
      };
      bi_complementar_lotes: {
        Row: {
          arquivo_nome: string | null;
          criado_em: string;
          criado_por: string | null;
          id: string;
          linhas: number;
          org_id: string;
          origem: string;
        };
        ComputedFields: never;
        Insert: {
          arquivo_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          linhas?: number;
          org_id: string;
          origem?: string;
        };
        Update: {
          arquivo_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          linhas?: number;
          org_id?: string;
          origem?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_complementar_lotes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_complementares: {
        Row: {
          cancelado_em: string | null;
          cancelado_por: string | null;
          cliente_id: string;
          competencia: string;
          criado_em: string;
          criado_por: string | null;
          data_caixa: string | null;
          historico: string;
          id: number;
          linha_dfc: string | null;
          linha_dre: string | null;
          lote_id: string | null;
          motivo_cancelamento: string | null;
          org_id: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cancelado_em?: string | null;
          cancelado_por?: string | null;
          cliente_id: string;
          competencia: string;
          criado_em?: string;
          criado_por?: string | null;
          data_caixa?: string | null;
          historico: string;
          id?: never;
          linha_dfc?: string | null;
          linha_dre?: string | null;
          lote_id?: string | null;
          motivo_cancelamento?: string | null;
          org_id: string;
          valor: number;
        };
        Update: {
          cancelado_em?: string | null;
          cancelado_por?: string | null;
          cliente_id?: string;
          competencia?: string;
          criado_em?: string;
          criado_por?: string | null;
          data_caixa?: string | null;
          historico?: string;
          id?: never;
          linha_dfc?: string | null;
          linha_dre?: string | null;
          lote_id?: string | null;
          motivo_cancelamento?: string | null;
          org_id?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "bi_complementares_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_complementares_lote_id_fkey";
            columns: ["lote_id"];
            isOneToOne: false;
            referencedRelation: "bi_complementar_lotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_complementares_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_grupo_empresas: {
        Row: {
          cliente_id: string;
          grupo_id: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          grupo_id: string;
          org_id: string;
        };
        Update: {
          cliente_id?: string;
          grupo_id?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_grupo_empresas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_grupo_empresas_grupo_id_fkey";
            columns: ["grupo_id"];
            isOneToOne: false;
            referencedRelation: "bi_grupos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_grupo_empresas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_grupos: {
        Row: {
          ativo: boolean;
          criado_em: string;
          eliminar_intragrupo: boolean;
          id: string;
          nome: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          criado_em?: string;
          eliminar_intragrupo?: boolean;
          id?: string;
          nome: string;
          org_id: string;
        };
        Update: {
          ativo?: boolean;
          criado_em?: string;
          eliminar_intragrupo?: boolean;
          id?: string;
          nome?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_grupos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_linhas: {
        Row: {
          ativo: boolean;
          codigo: string;
          id: string;
          natureza: string | null;
          nome: string;
          ordem: number;
          org_id: string | null;
          relatorio: string;
          soma: string[] | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          codigo: string;
          id?: string;
          natureza?: string | null;
          nome: string;
          ordem: number;
          org_id?: string | null;
          relatorio: string;
          soma?: string[] | null;
        };
        Update: {
          ativo?: boolean;
          codigo?: string;
          id?: string;
          natureza?: string | null;
          nome?: string;
          ordem?: number;
          org_id?: string | null;
          relatorio?: string;
          soma?: string[] | null;
        };
        Relationships: [
          {
            foreignKeyName: "bi_linhas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_mapa_categorias: {
        Row: {
          atualizado_em: string;
          cliente_id: string | null;
          entra_dfc: boolean;
          entra_dre: boolean;
          id: string;
          linha_dfc: string | null;
          linha_dre: string | null;
          org_id: string;
          prefixo: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id?: string | null;
          entra_dfc?: boolean;
          entra_dre?: boolean;
          id?: string;
          linha_dfc?: string | null;
          linha_dre?: string | null;
          org_id: string;
          prefixo: string;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string | null;
          entra_dfc?: boolean;
          entra_dre?: boolean;
          id?: string;
          linha_dfc?: string | null;
          linha_dre?: string | null;
          org_id?: string;
          prefixo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_mapa_categorias_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_mapa_categorias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_orcamento: {
        Row: {
          atualizado_em: string;
          atualizado_por: string | null;
          cliente_id: string;
          competencia: string;
          id: number;
          linha: string;
          org_id: string;
          relatorio: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id: string;
          competencia: string;
          id?: number;
          linha: string;
          org_id: string;
          relatorio: string;
          valor: number;
        };
        Update: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id?: string;
          competencia?: string;
          id?: number;
          linha?: string;
          org_id?: string;
          relatorio?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "bi_orcamento_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_orcamento_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_plano: {
        Row: {
          ativo: boolean;
          codigo: string;
          dre_por_titulo: boolean;
          id: string;
          linha_dfc: string | null;
          linha_dfc_entrada: string | null;
          linha_dre: string | null;
          nome: string;
          ordem: number;
          org_id: string | null;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          codigo: string;
          dre_por_titulo?: boolean;
          id?: string;
          linha_dfc?: string | null;
          linha_dfc_entrada?: string | null;
          linha_dre?: string | null;
          nome: string;
          ordem: number;
          org_id?: string | null;
          tipo: string;
        };
        Update: {
          ativo?: boolean;
          codigo?: string;
          dre_por_titulo?: boolean;
          id?: string;
          linha_dfc?: string | null;
          linha_dfc_entrada?: string | null;
          linha_dre?: string | null;
          nome?: string;
          ordem?: number;
          org_id?: string | null;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_plano_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_plano_excecoes: {
        Row: {
          a_conferir: boolean;
          alterado_em: string;
          alterado_por: string | null;
          categoria_codigo: string;
          cliente_id: string | null;
          id: string;
          observacao: string | null;
          org_id: string;
          origem: string;
          plano_codigo: string;
        };
        ComputedFields: never;
        Insert: {
          a_conferir?: boolean;
          alterado_em?: string;
          alterado_por?: string | null;
          categoria_codigo: string;
          cliente_id?: string | null;
          id?: string;
          observacao?: string | null;
          org_id: string;
          origem?: string;
          plano_codigo: string;
        };
        Update: {
          a_conferir?: boolean;
          alterado_em?: string;
          alterado_por?: string | null;
          categoria_codigo?: string;
          cliente_id?: string | null;
          id?: string;
          observacao?: string | null;
          org_id?: string;
          origem?: string;
          plano_codigo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bi_plano_excecoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_plano_excecoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_plano_excecoes_hist: {
        Row: {
          acao: string;
          categoria_codigo: string;
          cliente_id: string | null;
          em: string;
          id: number;
          motivo: string | null;
          org_id: string;
          plano_antes: string | null;
          plano_depois: string | null;
          por: string | null;
        };
        ComputedFields: never;
        Insert: {
          acao: string;
          categoria_codigo: string;
          cliente_id?: string | null;
          em?: string;
          id?: never;
          motivo?: string | null;
          org_id: string;
          plano_antes?: string | null;
          plano_depois?: string | null;
          por?: string | null;
        };
        Update: {
          acao?: string;
          categoria_codigo?: string;
          cliente_id?: string | null;
          em?: string;
          id?: never;
          motivo?: string | null;
          org_id?: string;
          plano_antes?: string | null;
          plano_depois?: string | null;
          por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bi_plano_excecoes_hist_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_plano_excecoes_hist_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      bi_projecoes: {
        Row: {
          ano_base: number;
          atualizado_em: string;
          atualizado_por: string | null;
          cliente_id: string;
          criado_em: string;
          criado_por: string | null;
          id: string;
          nome: string;
          org_id: string;
          premissas: NonNullable<Json>;
          provisionado_anos: number[] | null;
          provisionado_em: string | null;
          provisionado_por: string | null;
        };
        ComputedFields: never;
        Insert: {
          ano_base: number;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id: string;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          nome: string;
          org_id: string;
          premissas: NonNullable<Json>;
          provisionado_anos?: number[] | null;
          provisionado_em?: string | null;
          provisionado_por?: string | null;
        };
        Update: {
          ano_base?: number;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id?: string;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          nome?: string;
          org_id?: string;
          premissas?: NonNullable<Json>;
          provisionado_anos?: number[] | null;
          provisionado_em?: string | null;
          provisionado_por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bi_projecoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bi_projecoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      cliente_responsaveis: {
        Row: {
          cliente_id: string;
          org_id: string;
          setor_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          org_id: string;
          setor_id: string;
          user_id: string;
        };
        Update: {
          cliente_id?: string;
          org_id?: string;
          setor_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cliente_responsaveis_org_id_cliente_id_fkey";
            columns: ["org_id", "cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "cliente_responsaveis_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "setores";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "cliente_responsaveis_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_setores";
            referencedColumns: ["org_id", "setor_id"];
          },
          {
            foreignKeyName: "cliente_responsaveis_org_id_user_id_fkey";
            columns: ["org_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "membros";
            referencedColumns: ["org_id", "user_id"];
          },
          {
            foreignKeyName: "cliente_responsaveis_org_id_user_id_fkey";
            columns: ["org_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_responsaveis";
            referencedColumns: ["org_id", "user_id"];
          },
        ];
      };
      clientes: {
        Row: {
          ativo: boolean;
          cidade: string | null;
          cliente_desde: string | null;
          cnpj: string | null;
          codigo_dominio: string | null;
          criado_em: string;
          grupos: string[];
          id: string;
          importado_em: string | null;
          inativo_em: string | null;
          inicio_em: string | null;
          motivo_inativacao: string | null;
          nome_fantasia: string | null;
          org_id: string;
          razao_social: string;
          regime: string | null;
          segmento: string | null;
          situacao_dominio: string | null;
          uf: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cidade?: string | null;
          cliente_desde?: string | null;
          cnpj?: string | null;
          codigo_dominio?: string | null;
          criado_em?: string;
          grupos?: string[];
          id?: string;
          importado_em?: string | null;
          inativo_em?: string | null;
          inicio_em?: string | null;
          motivo_inativacao?: string | null;
          nome_fantasia?: string | null;
          org_id: string;
          razao_social: string;
          regime?: string | null;
          segmento?: string | null;
          situacao_dominio?: string | null;
          uf?: string | null;
        };
        Update: {
          ativo?: boolean;
          cidade?: string | null;
          cliente_desde?: string | null;
          cnpj?: string | null;
          codigo_dominio?: string | null;
          criado_em?: string;
          grupos?: string[];
          id?: string;
          importado_em?: string | null;
          inativo_em?: string | null;
          inicio_em?: string | null;
          motivo_inativacao?: string | null;
          nome_fantasia?: string | null;
          org_id?: string;
          razao_social?: string;
          regime?: string | null;
          segmento?: string | null;
          situacao_dominio?: string | null;
          uf?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clientes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      cnae_restricoes: {
        Row: {
          codigo: string;
          descricao: string;
          fundamento: string;
          nivel: string;
          regime: string;
        };
        ComputedFields: never;
        Insert: {
          codigo: string;
          descricao: string;
          fundamento: string;
          nivel: string;
          regime: string;
        };
        Update: {
          codigo?: string;
          descricao?: string;
          fundamento?: string;
          nivel?: string;
          regime?: string;
        };
        Relationships: [];
      };
      comentarios: {
        Row: {
          autor_id: string;
          criado_em: string;
          id: string;
          org_id: string;
          tarefa_id: string;
          texto: string;
        };
        ComputedFields: never;
        Insert: {
          autor_id?: string;
          criado_em?: string;
          id?: string;
          org_id: string;
          tarefa_id: string;
          texto: string;
        };
        Update: {
          autor_id?: string;
          criado_em?: string;
          id?: string;
          org_id?: string;
          tarefa_id?: string;
          texto?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comentarios_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comentarios_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "tarefas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comentarios_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_vencimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_atividades: {
        Row: {
          autor_id: string | null;
          concluida: boolean;
          criado_em: string;
          id: string;
          oportunidade_id: string;
          org_id: string;
          quando: string | null;
          texto: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          autor_id?: string | null;
          concluida?: boolean;
          criado_em?: string;
          id?: string;
          oportunidade_id: string;
          org_id: string;
          quando?: string | null;
          texto: string;
          tipo: string;
        };
        Update: {
          autor_id?: string | null;
          concluida?: boolean;
          criado_em?: string;
          id?: string;
          oportunidade_id?: string;
          org_id?: string;
          quando?: string | null;
          texto?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "crm_atividades_oportunidade_id_fkey";
            columns: ["oportunidade_id"];
            isOneToOne: false;
            referencedRelation: "crm_oportunidades";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "crm_atividades_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_contratos: {
        Row: {
          assinado_em: string | null;
          criado_em: string;
          criado_por: string | null;
          enviado_em: string | null;
          id: string;
          modelo_id: string | null;
          modelo_versao: number | null;
          numero: string | null;
          oportunidade_id: string;
          org_id: string;
          status: string;
          texto: string;
          valores: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          assinado_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          enviado_em?: string | null;
          id?: string;
          modelo_id?: string | null;
          modelo_versao?: number | null;
          numero?: string | null;
          oportunidade_id: string;
          org_id: string;
          status?: string;
          texto: string;
          valores?: NonNullable<Json>;
        };
        Update: {
          assinado_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          enviado_em?: string | null;
          id?: string;
          modelo_id?: string | null;
          modelo_versao?: number | null;
          numero?: string | null;
          oportunidade_id?: string;
          org_id?: string;
          status?: string;
          texto?: string;
          valores?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "crm_contratos_modelo_id_fkey";
            columns: ["modelo_id"];
            isOneToOne: false;
            referencedRelation: "crm_modelos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "crm_contratos_oportunidade_id_fkey";
            columns: ["oportunidade_id"];
            isOneToOne: false;
            referencedRelation: "crm_oportunidades";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "crm_contratos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_modelos: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          atualizado_por: string | null;
          id: string;
          nome: string;
          org_id: string;
          texto: string;
          versao: number;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          id?: string;
          nome: string;
          org_id: string;
          texto: string;
          versao?: number;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          id?: string;
          nome?: string;
          org_id?: string;
          texto?: string;
          versao?: number;
        };
        Relationships: [
          {
            foreignKeyName: "crm_modelos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      crm_propostas: {
        Row: {
          arquivo_id: string
          criado_em: string
          criado_por: string | null
          dados: Json
          id: string
          oportunidade_id: string
          org_id: string
          versao: number
        }
        Insert: {
          arquivo_id: string
          criado_em?: string
          criado_por?: string | null
          dados: Json
          id?: string
          oportunidade_id: string
          org_id: string
          versao: number
        }
        Update: {
          arquivo_id?: string
          criado_em?: string
          criado_por?: string | null
          dados?: Json
          id?: string
          oportunidade_id?: string
          org_id?: string
          versao?: number
        }
        Relationships: []
      }
      crm_oportunidades: {
        Row: {
          arquivado_em: string | null;
          arquivado_por: string | null;
          atividade: string | null;
          atualizado_em: string;
          cidade: string | null;
          cliente_id: string | null;
          cnpj: string | null;
          contato_nome: string | null;
          criado_em: string;
          criado_por: string | null;
          dados_origem: Json | null;
          email: string | null;
          empresa: string;
          etapa: string;
          etapa_desde: string;
          faturamento: number | null;
          id: string;
          motivo_arquivo: string | null;
          motivo_perda: string | null;
          observacoes: string | null;
          org_id: string;
          origem: string;
          origem_ref: string | null;
          proximo_contato: string | null;
          razao_social: string | null;
          regime_atual: string | null;
          responsavel_id: string | null;
          uf: string | null;
          valor_mensal: number | null;
          whatsapp: string | null;
        };
        ComputedFields: never;
        Insert: {
          arquivado_em?: string | null;
          arquivado_por?: string | null;
          atividade?: string | null;
          atualizado_em?: string;
          cidade?: string | null;
          cliente_id?: string | null;
          cnpj?: string | null;
          contato_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          dados_origem?: Json | null;
          email?: string | null;
          empresa: string;
          etapa?: string;
          etapa_desde?: string;
          faturamento?: number | null;
          id?: string;
          motivo_arquivo?: string | null;
          motivo_perda?: string | null;
          observacoes?: string | null;
          org_id: string;
          origem?: string;
          origem_ref?: string | null;
          proximo_contato?: string | null;
          razao_social?: string | null;
          regime_atual?: string | null;
          responsavel_id?: string | null;
          uf?: string | null;
          valor_mensal?: number | null;
          whatsapp?: string | null;
        };
        Update: {
          arquivado_em?: string | null;
          arquivado_por?: string | null;
          atividade?: string | null;
          atualizado_em?: string;
          cidade?: string | null;
          cliente_id?: string | null;
          cnpj?: string | null;
          contato_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          dados_origem?: Json | null;
          email?: string | null;
          empresa?: string;
          etapa?: string;
          etapa_desde?: string;
          faturamento?: number | null;
          id?: string;
          motivo_arquivo?: string | null;
          motivo_perda?: string | null;
          observacoes?: string | null;
          org_id?: string;
          origem?: string;
          origem_ref?: string | null;
          proximo_contato?: string | null;
          razao_social?: string | null;
          regime_atual?: string | null;
          responsavel_id?: string | null;
          uf?: string | null;
          valor_mensal?: number | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "crm_oportunidades_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "crm_oportunidades_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_grupos: {
        Row: {
          ativo: boolean;
          cliente_id: string;
          criado_em: string;
          id: string;
          nome: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cliente_id: string;
          criado_em?: string;
          id?: string;
          nome: string;
          org_id: string;
        };
        Update: {
          ativo?: boolean;
          cliente_id?: string;
          criado_em?: string;
          id?: string;
          nome?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "est_grupos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_grupos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_itens: {
        Row: {
          ativo: boolean;
          atualizado_em: string | null;
          categoria_despesa_id: string | null;
          categoria_receita_id: string | null;
          cliente_id: string;
          codigo: string | null;
          codigo_barras: string | null;
          controla_estoque: boolean;
          criado_em: string;
          custo: number | null;
          custo_medio: number | null;
          estoque_minimo: number;
          fator_compra: number;
          foto_caminho: string | null;
          grupo_id: string | null;
          id: string;
          marca: string | null;
          markup: number | null;
          ncm: string | null;
          nome: string;
          observacao: string | null;
          org_id: string;
          preco_venda: number | null;
          servico_codigo: string | null;
          tipo: string;
          unidade: string;
          unidade_compra: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string | null;
          categoria_despesa_id?: string | null;
          categoria_receita_id?: string | null;
          cliente_id: string;
          codigo?: string | null;
          codigo_barras?: string | null;
          controla_estoque?: boolean;
          criado_em?: string;
          custo?: number | null;
          custo_medio?: number | null;
          estoque_minimo?: number;
          fator_compra?: number;
          foto_caminho?: string | null;
          grupo_id?: string | null;
          id?: string;
          marca?: string | null;
          markup?: number | null;
          ncm?: string | null;
          nome: string;
          observacao?: string | null;
          org_id: string;
          preco_venda?: number | null;
          servico_codigo?: string | null;
          tipo?: string;
          unidade?: string;
          unidade_compra?: string | null;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string | null;
          categoria_despesa_id?: string | null;
          categoria_receita_id?: string | null;
          cliente_id?: string;
          codigo?: string | null;
          codigo_barras?: string | null;
          controla_estoque?: boolean;
          criado_em?: string;
          custo?: number | null;
          custo_medio?: number | null;
          estoque_minimo?: number;
          fator_compra?: number;
          foto_caminho?: string | null;
          grupo_id?: string | null;
          id?: string;
          marca?: string | null;
          markup?: number | null;
          ncm?: string | null;
          nome?: string;
          observacao?: string | null;
          org_id?: string;
          preco_venda?: number | null;
          servico_codigo?: string | null;
          tipo?: string;
          unidade?: string;
          unidade_compra?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "est_itens_categoria_despesa_id_fkey";
            columns: ["categoria_despesa_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_itens_categoria_receita_id_fkey";
            columns: ["categoria_receita_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_itens_grupo_id_fkey";
            columns: ["grupo_id"];
            isOneToOne: false;
            referencedRelation: "est_grupos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_locais: {
        Row: {
          ativo: boolean;
          cliente_id: string;
          criado_em: string;
          id: string;
          nome: string;
          org_id: string;
          padrao: boolean;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cliente_id: string;
          criado_em?: string;
          id?: string;
          nome: string;
          org_id: string;
          padrao?: boolean;
        };
        Update: {
          ativo?: boolean;
          cliente_id?: string;
          criado_em?: string;
          id?: string;
          nome?: string;
          org_id?: string;
          padrao?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "est_locais_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_locais_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_movimentos: {
        Row: {
          cliente_id: string;
          custo_medio_apos: number | null;
          custo_unitario: number | null;
          data: string;
          em: string;
          estornado: boolean;
          estornado_em: string | null;
          estorno_motivo: string | null;
          grupo: string | null;
          id: number;
          item_id: string;
          local_id: string;
          observacao: string | null;
          org_id: string;
          origem: string;
          origem_id: string | null;
          por: string | null;
          quantidade: number;
          saldo_apos: number | null;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          custo_medio_apos?: number | null;
          custo_unitario?: number | null;
          data: string;
          em?: string;
          estornado?: boolean;
          estornado_em?: string | null;
          estorno_motivo?: string | null;
          grupo?: string | null;
          id?: never;
          item_id: string;
          local_id: string;
          observacao?: string | null;
          org_id: string;
          origem?: string;
          origem_id?: string | null;
          por?: string | null;
          quantidade: number;
          saldo_apos?: number | null;
          tipo: string;
        };
        Update: {
          cliente_id?: string;
          custo_medio_apos?: number | null;
          custo_unitario?: number | null;
          data?: string;
          em?: string;
          estornado?: boolean;
          estornado_em?: string | null;
          estorno_motivo?: string | null;
          grupo?: string | null;
          id?: never;
          item_id?: string;
          local_id?: string;
          observacao?: string | null;
          org_id?: string;
          origem?: string;
          origem_id?: string | null;
          por?: string | null;
          quantidade?: number;
          saldo_apos?: number | null;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "est_movimentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_movimentos_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "est_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_movimentos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "est_locais";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_movimentos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_parametros: {
        Row: {
          atualizado_em: string;
          cliente_id: string;
          org_id: string;
          permite_negativo: boolean;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id: string;
          org_id: string;
          permite_negativo?: boolean;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string;
          org_id?: string;
          permite_negativo?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "est_parametros_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: true;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_parametros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      est_pedido_itens: {
        Row: {
          cliente_id: string;
          custo_unitario: number | null;
          desconto: number;
          descricao: string;
          fator: number;
          id: number;
          item_id: string;
          movimento_id: number | null;
          ordem: number;
          org_id: string;
          pedido_id: string;
          preco_unitario: number;
          quantidade: number;
          removido: boolean;
          total: number;
          unidade: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          custo_unitario?: number | null;
          desconto?: number;
          descricao: string;
          fator?: number;
          id?: never;
          item_id: string;
          movimento_id?: number | null;
          ordem: number;
          org_id: string;
          pedido_id: string;
          preco_unitario: number;
          quantidade: number;
          removido?: boolean;
          total: number;
          unidade: string;
        };
        Update: {
          cliente_id?: string;
          custo_unitario?: number | null;
          desconto?: number;
          descricao?: string;
          fator?: number;
          id?: never;
          item_id?: string;
          movimento_id?: number | null;
          ordem?: number;
          org_id?: string;
          pedido_id?: string;
          preco_unitario?: number;
          quantidade?: number;
          removido?: boolean;
          total?: number;
          unidade?: string;
        };
        Relationships: [
          {
            foreignKeyName: "est_pedido_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_itens_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "est_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_itens_movimento_id_fkey";
            columns: ["movimento_id"];
            isOneToOne: false;
            referencedRelation: "est_movimentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_itens_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "est_pedidos";
            referencedColumns: ["id"];
          },
        ];
      };
      est_pedido_titulos: {
        Row: {
          cliente_id: string;
          org_id: string;
          pedido_id: string;
          titulo_id: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          org_id: string;
          pedido_id: string;
          titulo_id: string;
        };
        Update: {
          cliente_id?: string;
          org_id?: string;
          pedido_id?: string;
          titulo_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "est_pedido_titulos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_titulos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_titulos_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "est_pedidos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedido_titulos_titulo_id_fkey";
            columns: ["titulo_id"];
            isOneToOne: true;
            referencedRelation: "fin_titulos";
            referencedColumns: ["id"];
          },
        ];
      };
      est_pedidos: {
        Row: {
          atualizado_em: string | null;
          cancelado_em: string | null;
          cancelado_motivo: string | null;
          categoria_id: string | null;
          centro_id: string | null;
          cliente_id: string;
          condicao: string | null;
          criado_em: string;
          criado_por: string | null;
          data: string;
          desconto: number;
          documento: string | null;
          forma_pagamento: string | null;
          frete: number;
          id: string;
          lancado_em: string | null;
          lancado_por: string | null;
          local_id: string | null;
          numero: number;
          observacao: string | null;
          org_id: string;
          parcelas: NonNullable<Json>;
          pessoa_id: string | null;
          previsao: string | null;
          situacao: string;
          tipo: string;
          total: number;
          total_itens: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string | null;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          categoria_id?: string | null;
          centro_id?: string | null;
          cliente_id: string;
          condicao?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          data: string;
          desconto?: number;
          documento?: string | null;
          forma_pagamento?: string | null;
          frete?: number;
          id?: string;
          lancado_em?: string | null;
          lancado_por?: string | null;
          local_id?: string | null;
          numero: number;
          observacao?: string | null;
          org_id: string;
          parcelas?: NonNullable<Json>;
          pessoa_id?: string | null;
          previsao?: string | null;
          situacao?: string;
          tipo: string;
          total?: number;
          total_itens?: number;
        };
        Update: {
          atualizado_em?: string | null;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          categoria_id?: string | null;
          centro_id?: string | null;
          cliente_id?: string;
          condicao?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          data?: string;
          desconto?: number;
          documento?: string | null;
          forma_pagamento?: string | null;
          frete?: number;
          id?: string;
          lancado_em?: string | null;
          lancado_por?: string | null;
          local_id?: string | null;
          numero?: number;
          observacao?: string | null;
          org_id?: string;
          parcelas?: NonNullable<Json>;
          pessoa_id?: string | null;
          previsao?: string | null;
          situacao?: string;
          tipo?: string;
          total?: number;
          total_itens?: number;
        };
        Relationships: [
          {
            foreignKeyName: "est_pedidos_categoria_id_fkey";
            columns: ["categoria_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedidos_centro_id_fkey";
            columns: ["centro_id"];
            isOneToOne: false;
            referencedRelation: "fin_centros_custo";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedidos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedidos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "est_locais";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedidos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_pedidos_pessoa_id_fkey";
            columns: ["pessoa_id"];
            isOneToOne: false;
            referencedRelation: "fin_pessoas";
            referencedColumns: ["id"];
          },
        ];
      };
      feriados: {
        Row: {
          ativo: boolean;
          data: string;
          descricao: string;
          id: string;
          inativado_em: string | null;
          inativado_motivo: string | null;
          inativado_por: string | null;
          org_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          data: string;
          descricao: string;
          id?: string;
          inativado_em?: string | null;
          inativado_motivo?: string | null;
          inativado_por?: string | null;
          org_id?: string | null;
        };
        Update: {
          ativo?: boolean;
          data?: string;
          descricao?: string;
          id?: string;
          inativado_em?: string | null;
          inativado_motivo?: string | null;
          inativado_por?: string | null;
          org_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "feriados_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_baixas: {
        Row: {
          cliente_id: string;
          conta_id: string;
          data: string;
          desconto: number;
          em: string;
          estornada: boolean;
          estornada_em: string | null;
          estorno_motivo: string | null;
          extrato_linha_id: number | null;
          forma: string | null;
          id: number;
          juros: number;
          multa: number;
          observacao: string | null;
          org_id: string;
          por: string | null;
          titulo_id: string;
          total: number | null;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          conta_id: string;
          data: string;
          desconto?: number;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          extrato_linha_id?: number | null;
          forma?: string | null;
          id?: never;
          juros?: number;
          multa?: number;
          observacao?: string | null;
          org_id: string;
          por?: string | null;
          titulo_id: string;
          total?: never;
          valor: number;
        };
        Update: {
          cliente_id?: string;
          conta_id?: string;
          data?: string;
          desconto?: number;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          extrato_linha_id?: number | null;
          forma?: string | null;
          id?: never;
          juros?: number;
          multa?: number;
          observacao?: string | null;
          org_id?: string;
          por?: string | null;
          titulo_id?: string;
          total?: never;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_baixas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_baixas_conta_id_fkey";
            columns: ["conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_baixas_extrato_linha_id_fkey";
            columns: ["extrato_linha_id"];
            isOneToOne: false;
            referencedRelation: "fin_extrato_linhas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_baixas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_baixas_titulo_id_fkey";
            columns: ["titulo_id"];
            isOneToOne: false;
            referencedRelation: "fin_titulos";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_categorias: {
        Row: {
          ativo: boolean;
          cliente_id: string;
          conta_contabil_id: string;
          criado_em: string;
          grupo: string | null;
          id: string;
          nome: string;
          org_id: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cliente_id: string;
          conta_contabil_id: string;
          criado_em?: string;
          grupo?: string | null;
          id?: string;
          nome: string;
          org_id: string;
          tipo: string;
        };
        Update: {
          ativo?: boolean;
          cliente_id?: string;
          conta_contabil_id?: string;
          criado_em?: string;
          grupo?: string | null;
          id?: string;
          nome?: string;
          org_id?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_categorias_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_categorias_conta_contabil_id_fkey";
            columns: ["conta_contabil_id"];
            isOneToOne: false;
            referencedRelation: "fin_plano_contas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_categorias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_centros_custo: {
        Row: {
          ativo: boolean;
          cliente_id: string;
          codigo: string | null;
          criado_em: string;
          id: string;
          nome: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cliente_id: string;
          codigo?: string | null;
          criado_em?: string;
          id?: string;
          nome: string;
          org_id: string;
        };
        Update: {
          ativo?: boolean;
          cliente_id?: string;
          codigo?: string | null;
          criado_em?: string;
          id?: string;
          nome?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_centros_custo_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_centros_custo_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_conciliacao_itens: {
        Row: {
          baixa_id: number | null;
          cliente_id: string;
          conciliacao_id: number;
          conta_id: string;
          criado_aqui: boolean;
          id: number;
          org_id: string;
          transferencia_id: number | null;
          valendo: boolean;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          baixa_id?: number | null;
          cliente_id: string;
          conciliacao_id: number;
          conta_id: string;
          criado_aqui?: boolean;
          id?: never;
          org_id: string;
          transferencia_id?: number | null;
          valendo?: boolean;
          valor: number;
        };
        Update: {
          baixa_id?: number | null;
          cliente_id?: string;
          conciliacao_id?: number;
          conta_id?: string;
          criado_aqui?: boolean;
          id?: never;
          org_id?: string;
          transferencia_id?: number | null;
          valendo?: boolean;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_conciliacao_itens_baixa_id_fkey";
            columns: ["baixa_id"];
            isOneToOne: false;
            referencedRelation: "fin_baixas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacao_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacao_itens_conciliacao_id_fkey";
            columns: ["conciliacao_id"];
            isOneToOne: false;
            referencedRelation: "fin_conciliacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacao_itens_conta_id_fkey";
            columns: ["conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacao_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacao_itens_transferencia_id_fkey";
            columns: ["transferencia_id"];
            isOneToOne: false;
            referencedRelation: "fin_transferencias";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_conciliacoes: {
        Row: {
          cliente_id: string;
          conta_id: string;
          desfeita: boolean;
          desfeita_em: string | null;
          desfeita_motivo: string | null;
          desfeita_por: string | null;
          em: string;
          id: number;
          linha_id: number;
          observacao: string | null;
          org_id: string;
          por: string | null;
          tipo: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          conta_id: string;
          desfeita?: boolean;
          desfeita_em?: string | null;
          desfeita_motivo?: string | null;
          desfeita_por?: string | null;
          em?: string;
          id?: never;
          linha_id: number;
          observacao?: string | null;
          org_id: string;
          por?: string | null;
          tipo: string;
          valor: number;
        };
        Update: {
          cliente_id?: string;
          conta_id?: string;
          desfeita?: boolean;
          desfeita_em?: string | null;
          desfeita_motivo?: string | null;
          desfeita_por?: string | null;
          em?: string;
          id?: never;
          linha_id?: number;
          observacao?: string | null;
          org_id?: string;
          por?: string | null;
          tipo?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_conciliacoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacoes_conta_id_fkey";
            columns: ["conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacoes_linha_id_fkey";
            columns: ["linha_id"];
            isOneToOne: false;
            referencedRelation: "fin_extrato_linhas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_conciliacoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_contas_bancarias: {
        Row: {
          agencia: string | null;
          ativo: boolean;
          banco: string | null;
          cliente_id: string;
          conta_contabil_id: string | null;
          criado_em: string;
          id: string;
          nome: string;
          numero: string | null;
          org_id: string;
          saldo_inicial: number;
          saldo_inicial_em: string | null;
        };
        ComputedFields: never;
        Insert: {
          agencia?: string | null;
          ativo?: boolean;
          banco?: string | null;
          cliente_id: string;
          conta_contabil_id?: string | null;
          criado_em?: string;
          id?: string;
          nome: string;
          numero?: string | null;
          org_id: string;
          saldo_inicial?: number;
          saldo_inicial_em?: string | null;
        };
        Update: {
          agencia?: string | null;
          ativo?: boolean;
          banco?: string | null;
          cliente_id?: string;
          conta_contabil_id?: string | null;
          criado_em?: string;
          id?: string;
          nome?: string;
          numero?: string | null;
          org_id?: string;
          saldo_inicial?: number;
          saldo_inicial_em?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_contas_bancarias_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_contas_bancarias_conta_contabil_id_fkey";
            columns: ["conta_contabil_id"];
            isOneToOne: false;
            referencedRelation: "fin_plano_contas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_contas_bancarias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_envio_canais: {
        Row: {
          canal: string;
          configurado: boolean;
          detalhe: string | null;
          remetente: string | null;
          verificado_em: string;
        };
        ComputedFields: never;
        Insert: {
          canal: string;
          configurado?: boolean;
          detalhe?: string | null;
          remetente?: string | null;
          verificado_em?: string;
        };
        Update: {
          canal?: string;
          configurado?: boolean;
          detalhe?: string | null;
          remetente?: string | null;
          verificado_em?: string;
        };
        Relationships: [];
      };
      fin_envios: {
        Row: {
          atualizado_em: string;
          canal: string;
          cliente_id: string;
          conteudo: string[];
          criado_em: string;
          destino: string;
          em_envio_ate: string | null;
          enviado_em: string | null;
          etapa: string;
          falhas: number;
          fatura_id: string;
          id: number;
          mensagem_id: string | null;
          org_id: string;
          proxima_tentativa_em: string | null;
          reenvios: number;
          situacao: string;
          tentativas: number;
          ultimo_erro: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          canal: string;
          cliente_id: string;
          conteudo: string[];
          criado_em?: string;
          destino: string;
          em_envio_ate?: string | null;
          enviado_em?: string | null;
          etapa?: string;
          falhas?: number;
          fatura_id: string;
          id?: never;
          mensagem_id?: string | null;
          org_id: string;
          proxima_tentativa_em?: string | null;
          reenvios?: number;
          situacao: string;
          tentativas?: number;
          ultimo_erro?: string | null;
        };
        Update: {
          atualizado_em?: string;
          canal?: string;
          cliente_id?: string;
          conteudo?: string[];
          criado_em?: string;
          destino?: string;
          em_envio_ate?: string | null;
          enviado_em?: string | null;
          etapa?: string;
          falhas?: number;
          fatura_id?: string;
          id?: never;
          mensagem_id?: string | null;
          org_id?: string;
          proxima_tentativa_em?: string | null;
          reenvios?: number;
          situacao?: string;
          tentativas?: number;
          ultimo_erro?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_envios_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_envios_fatura_id_fkey";
            columns: ["fatura_id"];
            isOneToOne: false;
            referencedRelation: "fin_faturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_envios_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_extrato_linhas: {
        Row: {
          chave: string;
          cliente_id: string;
          conta_id: string;
          criado_em: string;
          data: string;
          descricao: string;
          documento: string | null;
          fitid: string | null;
          id: number;
          lote_id: string;
          org_id: string;
          situacao: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          chave: string;
          cliente_id: string;
          conta_id: string;
          criado_em?: string;
          data: string;
          descricao: string;
          documento?: string | null;
          fitid?: string | null;
          id?: never;
          lote_id: string;
          org_id: string;
          situacao?: string;
          valor: number;
        };
        Update: {
          chave?: string;
          cliente_id?: string;
          conta_id?: string;
          criado_em?: string;
          data?: string;
          descricao?: string;
          documento?: string | null;
          fitid?: string | null;
          id?: never;
          lote_id?: string;
          org_id?: string;
          situacao?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_extrato_linhas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_extrato_linhas_conta_id_fkey";
            columns: ["conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_extrato_linhas_lote_id_fkey";
            columns: ["lote_id"];
            isOneToOne: false;
            referencedRelation: "fin_extrato_lotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_extrato_linhas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_extrato_lotes: {
        Row: {
          arquivo: string;
          cliente_id: string;
          conta_id: string;
          desfeito_em: string | null;
          desfeito_motivo: string | null;
          desfeito_por: string | null;
          em: string;
          fim: string | null;
          formato: string;
          id: string;
          inicio: string | null;
          novas: number;
          org_id: string;
          por: string | null;
          recebidas: number;
          repetidas: number;
          saldo_final: number | null;
        };
        ComputedFields: never;
        Insert: {
          arquivo: string;
          cliente_id: string;
          conta_id: string;
          desfeito_em?: string | null;
          desfeito_motivo?: string | null;
          desfeito_por?: string | null;
          em?: string;
          fim?: string | null;
          formato: string;
          id?: string;
          inicio?: string | null;
          novas?: number;
          org_id: string;
          por?: string | null;
          recebidas?: number;
          repetidas?: number;
          saldo_final?: number | null;
        };
        Update: {
          arquivo?: string;
          cliente_id?: string;
          conta_id?: string;
          desfeito_em?: string | null;
          desfeito_motivo?: string | null;
          desfeito_por?: string | null;
          em?: string;
          fim?: string | null;
          formato?: string;
          id?: string;
          inicio?: string | null;
          novas?: number;
          org_id?: string;
          por?: string | null;
          recebidas?: number;
          repetidas?: number;
          saldo_final?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_extrato_lotes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_extrato_lotes_conta_id_fkey";
            columns: ["conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_extrato_lotes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_fatura_boletos: {
        Row: {
          atualizado_em: string;
          banco: string;
          cliente_id: string;
          cobranca_link_id: string;
          emitido_em: string;
          emitido_por: string | null;
          fatura_id: string;
          id: string;
          linha_digitavel: string | null;
          nosso_numero: string | null;
          org_id: string;
          pix_copia_cola: string | null;
          situacao: string;
          tentativa: number;
          tipo: string;
          valor: number;
          vencimento: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          banco: string;
          cliente_id: string;
          cobranca_link_id: string;
          emitido_em?: string;
          emitido_por?: string | null;
          fatura_id: string;
          id?: string;
          linha_digitavel?: string | null;
          nosso_numero?: string | null;
          org_id: string;
          pix_copia_cola?: string | null;
          situacao?: string;
          tentativa?: number;
          tipo: string;
          valor: number;
          vencimento: string;
        };
        Update: {
          atualizado_em?: string;
          banco?: string;
          cliente_id?: string;
          cobranca_link_id?: string;
          emitido_em?: string;
          emitido_por?: string | null;
          fatura_id?: string;
          id?: string;
          linha_digitavel?: string | null;
          nosso_numero?: string | null;
          org_id?: string;
          pix_copia_cola?: string | null;
          situacao?: string;
          tentativa?: number;
          tipo?: string;
          valor?: number;
          vencimento?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_fatura_boletos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_fatura_boletos_fatura_id_fkey";
            columns: ["fatura_id"];
            isOneToOne: false;
            referencedRelation: "fin_faturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_fatura_boletos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_faturas: {
        Row: {
          ano: number;
          atualizado_em: string;
          boleto_situacao: string;
          cancelada_em: string | null;
          cancelada_por: string | null;
          cancelamento_motivo: string | null;
          cliente_carteira_id: string | null;
          cliente_id: string;
          competencia: string;
          criado_em: string;
          descricao: string;
          documento: string;
          emissao: string;
          envio: string;
          id: string;
          iss_aliquota: number | null;
          motivo_manual: string | null;
          nfse_numero: string | null;
          nfse_situacao: string;
          numero: string;
          org_id: string;
          origem: string;
          pessoa_id: string;
          por: string | null;
          recorrente_id: string;
          sequencia: number;
          servico_codigo: string | null;
          situacao: string;
          titulo_id: string;
          valor: number;
          vencimento: string;
        };
        ComputedFields: never;
        Insert: {
          ano: number;
          atualizado_em?: string;
          boleto_situacao: string;
          cancelada_em?: string | null;
          cancelada_por?: string | null;
          cancelamento_motivo?: string | null;
          cliente_carteira_id?: string | null;
          cliente_id: string;
          competencia: string;
          criado_em?: string;
          descricao: string;
          documento: string;
          emissao: string;
          envio: string;
          id?: string;
          iss_aliquota?: number | null;
          motivo_manual?: string | null;
          nfse_numero?: string | null;
          nfse_situacao: string;
          numero: string;
          org_id: string;
          origem?: string;
          pessoa_id: string;
          por?: string | null;
          recorrente_id: string;
          sequencia: number;
          servico_codigo?: string | null;
          situacao: string;
          titulo_id: string;
          valor: number;
          vencimento: string;
        };
        Update: {
          ano?: number;
          atualizado_em?: string;
          boleto_situacao?: string;
          cancelada_em?: string | null;
          cancelada_por?: string | null;
          cancelamento_motivo?: string | null;
          cliente_carteira_id?: string | null;
          cliente_id?: string;
          competencia?: string;
          criado_em?: string;
          descricao?: string;
          documento?: string;
          emissao?: string;
          envio?: string;
          id?: string;
          iss_aliquota?: number | null;
          motivo_manual?: string | null;
          nfse_numero?: string | null;
          nfse_situacao?: string;
          numero?: string;
          org_id?: string;
          origem?: string;
          pessoa_id?: string;
          por?: string | null;
          recorrente_id?: string;
          sequencia?: number;
          servico_codigo?: string | null;
          situacao?: string;
          titulo_id?: string;
          valor?: number;
          vencimento?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_faturas_cliente_carteira_id_fkey";
            columns: ["cliente_carteira_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_faturas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_faturas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_faturas_pessoa_id_fkey";
            columns: ["pessoa_id"];
            isOneToOne: false;
            referencedRelation: "fin_pessoas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_faturas_recorrente_id_fkey";
            columns: ["recorrente_id"];
            isOneToOne: false;
            referencedRelation: "fin_recorrentes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_faturas_titulo_id_fkey";
            columns: ["titulo_id"];
            isOneToOne: true;
            referencedRelation: "fin_titulos";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_indices: {
        Row: {
          atualizado_em: string;
          fonte: string;
          indice: string;
          mes: string;
          percentual: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          fonte?: string;
          indice: string;
          mes: string;
          percentual: number;
        };
        Update: {
          atualizado_em?: string;
          fonte?: string;
          indice?: string;
          mes?: string;
          percentual?: number;
        };
        Relationships: [];
      };
      fin_pessoas: {
        Row: {
          ativo: boolean;
          cidade: string | null;
          cliente_id: string;
          criado_em: string;
          documento: string | null;
          email: string | null;
          id: string;
          nome: string;
          observacao: string | null;
          org_id: string;
          telefone: string | null;
          tipo: string;
          uf: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cidade?: string | null;
          cliente_id: string;
          criado_em?: string;
          documento?: string | null;
          email?: string | null;
          id?: string;
          nome: string;
          observacao?: string | null;
          org_id: string;
          telefone?: string | null;
          tipo: string;
          uf?: string | null;
        };
        Update: {
          ativo?: boolean;
          cidade?: string | null;
          cliente_id?: string;
          criado_em?: string;
          documento?: string | null;
          email?: string | null;
          id?: string;
          nome?: string;
          observacao?: string | null;
          org_id?: string;
          telefone?: string | null;
          tipo?: string;
          uf?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_pessoas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_pessoas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_plano_contas: {
        Row: {
          analitica: boolean;
          ativo: boolean;
          atualizado_em: string;
          classificacao: string;
          cliente_id: string;
          codigo: string | null;
          descricao: string;
          id: string;
          nivel: number;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          analitica?: boolean;
          ativo?: boolean;
          atualizado_em?: string;
          classificacao: string;
          cliente_id: string;
          codigo?: string | null;
          descricao: string;
          id?: string;
          nivel?: number;
          org_id: string;
        };
        Update: {
          analitica?: boolean;
          ativo?: boolean;
          atualizado_em?: string;
          classificacao?: string;
          cliente_id?: string;
          codigo?: string | null;
          descricao?: string;
          id?: string;
          nivel?: number;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_plano_contas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_plano_contas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_plano_importacoes: {
        Row: {
          arquivo: string;
          cliente_id: string;
          em: string;
          id: number;
          inativadas: number;
          novas: number;
          org_id: string;
          por: string | null;
          total: number;
        };
        ComputedFields: never;
        Insert: {
          arquivo: string;
          cliente_id: string;
          em?: string;
          id?: never;
          inativadas: number;
          novas: number;
          org_id: string;
          por?: string | null;
          total: number;
        };
        Update: {
          arquivo?: string;
          cliente_id?: string;
          em?: string;
          id?: never;
          inativadas?: number;
          novas?: number;
          org_id?: string;
          por?: string | null;
          total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_plano_importacoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_plano_importacoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_recorrente_eventos: {
        Row: {
          cliente_id: string;
          dados: Json | null;
          em: string;
          id: number;
          org_id: string;
          por: string | null;
          recorrente_id: string;
          texto: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          dados?: Json | null;
          em?: string;
          id?: never;
          org_id: string;
          por?: string | null;
          recorrente_id: string;
          texto: string;
          tipo: string;
        };
        Update: {
          cliente_id?: string;
          dados?: Json | null;
          em?: string;
          id?: never;
          org_id?: string;
          por?: string | null;
          recorrente_id?: string;
          texto?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_recorrente_eventos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrente_eventos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrente_eventos_recorrente_id_fkey";
            columns: ["recorrente_id"];
            isOneToOne: false;
            referencedRelation: "fin_recorrentes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_recorrente_reajustes: {
        Row: {
          cliente_id: string;
          em: string;
          id: number;
          indice: string | null;
          observacao: string | null;
          org_id: string;
          origem: string;
          percentual: number | null;
          percentual_proposto: number | null;
          por: string | null;
          recorrente_id: string;
          referencia: string | null;
          titulos_atualizados: number;
          valor_antes: number;
          valor_depois: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          em?: string;
          id?: never;
          indice?: string | null;
          observacao?: string | null;
          org_id: string;
          origem: string;
          percentual?: number | null;
          percentual_proposto?: number | null;
          por?: string | null;
          recorrente_id: string;
          referencia?: string | null;
          titulos_atualizados?: number;
          valor_antes: number;
          valor_depois: number;
        };
        Update: {
          cliente_id?: string;
          em?: string;
          id?: never;
          indice?: string | null;
          observacao?: string | null;
          org_id?: string;
          origem?: string;
          percentual?: number | null;
          percentual_proposto?: number | null;
          por?: string | null;
          recorrente_id?: string;
          referencia?: string | null;
          titulos_atualizados?: number;
          valor_antes?: number;
          valor_depois?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_recorrente_reajustes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrente_reajustes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrente_reajustes_recorrente_id_fkey";
            columns: ["recorrente_id"];
            isOneToOne: false;
            referencedRelation: "fin_recorrentes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_recorrentes: {
        Row: {
          atualizado_em: string;
          aviso_dias: number;
          aviso_fim_enviado: string | null;
          boleto_banco: string | null;
          canais: string[];
          categoria_id: string;
          centro_id: string | null;
          cliente_carteira_id: string | null;
          cliente_id: string;
          conta_prevista_id: string | null;
          criado_em: string;
          descricao: string;
          dia_geracao: number;
          dia_vencimento: number;
          documento: string;
          email_envio: string | null;
          encerrado_em: string | null;
          envio: string;
          fim: string | null;
          gera_contas: boolean;
          gerar_desde: string;
          id: string;
          indice: string;
          inicio: string;
          iss_aliquota: number | null;
          mes_cadastro: string;
          mes_reajuste: number | null;
          numero: string | null;
          objeto: string | null;
          observacao: string | null;
          org_id: string;
          percentual_fixo: number | null;
          pessoa_id: string;
          por: string | null;
          reajuste_avisado: string | null;
          reajuste_avisado_em: string | null;
          renovacao_automatica: boolean;
          renovacao_meses: number;
          servico_codigo: string | null;
          servico_descricao: string | null;
          sistema_id: string | null;
          situacao: string;
          situacao_em: string | null;
          situacao_motivo: string | null;
          situacao_por: string | null;
          tipo: string;
          ultima_competencia: string | null;
          valor: number;
          vigencia_fim: string | null;
          vigencia_fim_base: string | null;
          vigencia_inicio: string;
          whatsapp_envio: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          aviso_dias?: number;
          aviso_fim_enviado?: string | null;
          boleto_banco?: string | null;
          canais?: string[];
          categoria_id: string;
          centro_id?: string | null;
          cliente_carteira_id?: string | null;
          cliente_id: string;
          conta_prevista_id?: string | null;
          criado_em?: string;
          descricao: string;
          dia_geracao?: number;
          dia_vencimento: number;
          documento?: string;
          email_envio?: string | null;
          encerrado_em?: string | null;
          envio?: string;
          fim?: string | null;
          gera_contas?: boolean;
          gerar_desde: string;
          id?: string;
          indice?: string;
          inicio: string;
          iss_aliquota?: number | null;
          mes_cadastro: string;
          mes_reajuste?: number | null;
          numero?: string | null;
          objeto?: string | null;
          observacao?: string | null;
          org_id: string;
          percentual_fixo?: number | null;
          pessoa_id: string;
          por?: string | null;
          reajuste_avisado?: string | null;
          reajuste_avisado_em?: string | null;
          renovacao_automatica?: boolean;
          renovacao_meses?: number;
          servico_codigo?: string | null;
          servico_descricao?: string | null;
          sistema_id?: string | null;
          situacao?: string;
          situacao_em?: string | null;
          situacao_motivo?: string | null;
          situacao_por?: string | null;
          tipo: string;
          ultima_competencia?: string | null;
          valor: number;
          vigencia_fim?: string | null;
          vigencia_fim_base?: string | null;
          vigencia_inicio: string;
          whatsapp_envio?: string | null;
        };
        Update: {
          atualizado_em?: string;
          aviso_dias?: number;
          aviso_fim_enviado?: string | null;
          boleto_banco?: string | null;
          canais?: string[];
          categoria_id?: string;
          centro_id?: string | null;
          cliente_carteira_id?: string | null;
          cliente_id?: string;
          conta_prevista_id?: string | null;
          criado_em?: string;
          descricao?: string;
          dia_geracao?: number;
          dia_vencimento?: number;
          documento?: string;
          email_envio?: string | null;
          encerrado_em?: string | null;
          envio?: string;
          fim?: string | null;
          gera_contas?: boolean;
          gerar_desde?: string;
          id?: string;
          indice?: string;
          inicio?: string;
          iss_aliquota?: number | null;
          mes_cadastro?: string;
          mes_reajuste?: number | null;
          numero?: string | null;
          objeto?: string | null;
          observacao?: string | null;
          org_id?: string;
          percentual_fixo?: number | null;
          pessoa_id?: string;
          por?: string | null;
          reajuste_avisado?: string | null;
          reajuste_avisado_em?: string | null;
          renovacao_automatica?: boolean;
          renovacao_meses?: number;
          servico_codigo?: string | null;
          servico_descricao?: string | null;
          sistema_id?: string | null;
          situacao?: string;
          situacao_em?: string | null;
          situacao_motivo?: string | null;
          situacao_por?: string | null;
          tipo?: string;
          ultima_competencia?: string | null;
          valor?: number;
          vigencia_fim?: string | null;
          vigencia_fim_base?: string | null;
          vigencia_inicio?: string;
          whatsapp_envio?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_recorrentes_categoria_id_fkey";
            columns: ["categoria_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_centro_id_fkey";
            columns: ["centro_id"];
            isOneToOne: false;
            referencedRelation: "fin_centros_custo";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_cliente_carteira_id_fkey";
            columns: ["cliente_carteira_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_conta_prevista_id_fkey";
            columns: ["conta_prevista_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_pessoa_id_fkey";
            columns: ["pessoa_id"];
            isOneToOne: false;
            referencedRelation: "fin_pessoas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_recorrentes_sistema_id_fkey";
            columns: ["sistema_id"];
            isOneToOne: false;
            referencedRelation: "fin_sistemas";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_sistemas: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          cliente_id: string;
          criado_em: string;
          descricao: string | null;
          id: string;
          nome: string;
          ordem: number;
          org_id: string;
          por: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          cliente_id: string;
          criado_em?: string;
          descricao?: string | null;
          id?: string;
          nome: string;
          ordem?: number;
          org_id: string;
          por?: string | null;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          cliente_id?: string;
          criado_em?: string;
          descricao?: string | null;
          id?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
          por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fin_sistemas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_sistemas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_titulos: {
        Row: {
          cancelado_motivo: string | null;
          categoria_id: string;
          centro_id: string | null;
          cliente_id: string;
          competencia: string | null;
          conta_prevista_id: string | null;
          criado_em: string;
          descricao: string;
          documento: string | null;
          emissao: string | null;
          grupo: string | null;
          id: string;
          nota_id: string | null;
          observacao: string | null;
          org_id: string;
          parcela: number;
          parcelas: number;
          pessoa_id: string | null;
          por: string | null;
          quitado_em: string | null;
          recorrente_id: string | null;
          situacao: string;
          tipo: string;
          valor: number;
          valor_pago: number;
          vencimento: string;
        };
        ComputedFields: never;
        Insert: {
          cancelado_motivo?: string | null;
          categoria_id: string;
          centro_id?: string | null;
          cliente_id: string;
          competencia?: string | null;
          conta_prevista_id?: string | null;
          criado_em?: string;
          descricao: string;
          documento?: string | null;
          emissao?: string | null;
          grupo?: string | null;
          id?: string;
          nota_id?: string | null;
          observacao?: string | null;
          org_id: string;
          parcela?: number;
          parcelas?: number;
          pessoa_id?: string | null;
          por?: string | null;
          quitado_em?: string | null;
          recorrente_id?: string | null;
          situacao?: string;
          tipo: string;
          valor: number;
          valor_pago?: number;
          vencimento: string;
        };
        Update: {
          cancelado_motivo?: string | null;
          categoria_id?: string;
          centro_id?: string | null;
          cliente_id?: string;
          competencia?: string | null;
          conta_prevista_id?: string | null;
          criado_em?: string;
          descricao?: string;
          documento?: string | null;
          emissao?: string | null;
          grupo?: string | null;
          id?: string;
          nota_id?: string | null;
          observacao?: string | null;
          org_id?: string;
          parcela?: number;
          parcelas?: number;
          pessoa_id?: string | null;
          por?: string | null;
          quitado_em?: string | null;
          recorrente_id?: string | null;
          situacao?: string;
          tipo?: string;
          valor?: number;
          valor_pago?: number;
          vencimento?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fin_titulos_categoria_id_fkey";
            columns: ["categoria_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_centro_id_fkey";
            columns: ["centro_id"];
            isOneToOne: false;
            referencedRelation: "fin_centros_custo";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_conta_prevista_id_fkey";
            columns: ["conta_prevista_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_nota_id_fkey";
            columns: ["nota_id"];
            isOneToOne: false;
            referencedRelation: "fis_notas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_pessoa_id_fkey";
            columns: ["pessoa_id"];
            isOneToOne: false;
            referencedRelation: "fin_pessoas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_titulos_recorrente_id_fkey";
            columns: ["recorrente_id"];
            isOneToOne: false;
            referencedRelation: "fin_recorrentes";
            referencedColumns: ["id"];
          },
        ];
      };
      fin_transferencias: {
        Row: {
          cliente_id: string;
          data: string;
          destino_id: string;
          em: string;
          estornada: boolean;
          estornada_em: string | null;
          estorno_motivo: string | null;
          id: number;
          observacao: string | null;
          org_id: string;
          origem_id: string;
          por: string | null;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          data: string;
          destino_id: string;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          id?: never;
          observacao?: string | null;
          org_id: string;
          origem_id: string;
          por?: string | null;
          valor: number;
        };
        Update: {
          cliente_id?: string;
          data?: string;
          destino_id?: string;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          id?: never;
          observacao?: string | null;
          org_id?: string;
          origem_id?: string;
          por?: string | null;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fin_transferencias_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_transferencias_destino_id_fkey";
            columns: ["destino_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_transferencias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fin_transferencias_origem_id_fkey";
            columns: ["origem_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_certificados: {
        Row: {
          cliente_id: string;
          cnpj: string;
          emissor: string | null;
          enviado_em: string;
          enviado_por: string | null;
          icp_brasil: boolean;
          org_id: string;
          pfx_secret: string;
          senha_secret: string;
          titular: string;
          valido_ate: string;
          valido_de: string | null;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          cnpj: string;
          emissor?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          icp_brasil?: boolean;
          org_id: string;
          pfx_secret: string;
          senha_secret: string;
          titular: string;
          valido_ate: string;
          valido_de?: string | null;
        };
        Update: {
          cliente_id?: string;
          cnpj?: string;
          emissor?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          icp_brasil?: boolean;
          org_id?: string;
          pfx_secret?: string;
          senha_secret?: string;
          titular?: string;
          valido_ate?: string;
          valido_de?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fis_certificados_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: true;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_certificados_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_depara_itens: {
        Row: {
          atualizado_em: string;
          cliente_id: string;
          codigo_fornecedor: string;
          fator: number;
          fornecedor_doc: string;
          id: string;
          item_id: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id: string;
          codigo_fornecedor: string;
          fator?: number;
          fornecedor_doc: string;
          id?: string;
          item_id: string;
          org_id: string;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string;
          codigo_fornecedor?: string;
          fator?: number;
          fornecedor_doc?: string;
          id?: string;
          item_id?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fis_depara_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_depara_itens_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "est_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_depara_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_dfe_controle: {
        Row: {
          bloqueado_ate: string | null;
          cliente_id: string;
          documentos_recebidos: number;
          em_execucao_ate: string | null;
          fonte: string;
          max_nsu: number | null;
          org_id: string;
          proxima_consulta_em: string | null;
          ult_nsu: number;
          ultima_consulta_em: string | null;
          ultimo_cstat: string | null;
          ultimo_erro: string | null;
        };
        ComputedFields: never;
        Insert: {
          bloqueado_ate?: string | null;
          cliente_id: string;
          documentos_recebidos?: number;
          em_execucao_ate?: string | null;
          fonte: string;
          max_nsu?: number | null;
          org_id: string;
          proxima_consulta_em?: string | null;
          ult_nsu?: number;
          ultima_consulta_em?: string | null;
          ultimo_cstat?: string | null;
          ultimo_erro?: string | null;
        };
        Update: {
          bloqueado_ate?: string | null;
          cliente_id?: string;
          documentos_recebidos?: number;
          em_execucao_ate?: string | null;
          fonte?: string;
          max_nsu?: number | null;
          org_id?: string;
          proxima_consulta_em?: string | null;
          ult_nsu?: number;
          ultima_consulta_em?: string | null;
          ultimo_cstat?: string | null;
          ultimo_erro?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fis_dfe_controle_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_dfe_controle_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_eventos: {
        Row: {
          chave: string;
          cliente_id: string;
          cstat: string | null;
          descricao: string | null;
          em: string;
          id: number;
          justificativa: string | null;
          motivo: string | null;
          nota_id: string | null;
          org_id: string;
          origem: string;
          por: string | null;
          protocolo: string | null;
          registrado_em: string | null;
          sequencia: number;
          tp_evento: string;
          xml: string | null;
        };
        ComputedFields: never;
        Insert: {
          chave: string;
          cliente_id: string;
          cstat?: string | null;
          descricao?: string | null;
          em?: string;
          id?: never;
          justificativa?: string | null;
          motivo?: string | null;
          nota_id?: string | null;
          org_id: string;
          origem: string;
          por?: string | null;
          protocolo?: string | null;
          registrado_em?: string | null;
          sequencia?: number;
          tp_evento: string;
          xml?: string | null;
        };
        Update: {
          chave?: string;
          cliente_id?: string;
          cstat?: string | null;
          descricao?: string | null;
          em?: string;
          id?: never;
          justificativa?: string | null;
          motivo?: string | null;
          nota_id?: string | null;
          org_id?: string;
          origem?: string;
          por?: string | null;
          protocolo?: string | null;
          registrado_em?: string | null;
          sequencia?: number;
          tp_evento?: string;
          xml?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fis_eventos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_eventos_nota_id_fkey";
            columns: ["nota_id"];
            isOneToOne: false;
            referencedRelation: "fis_notas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_eventos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_lc116_nbs: {
        Row: {
          ativ_sn: string | null;
          ativ_sn_descricao: string | null;
          indop: string | null;
          item: string;
          item_descricao: string | null;
          nbs: string;
          nbs_descricao: string | null;
          versao: string;
        };
        ComputedFields: never;
        Insert: {
          ativ_sn?: string | null;
          ativ_sn_descricao?: string | null;
          indop?: string | null;
          item: string;
          item_descricao?: string | null;
          nbs: string;
          nbs_descricao?: string | null;
          versao: string;
        };
        Update: {
          ativ_sn?: string | null;
          ativ_sn_descricao?: string | null;
          indop?: string | null;
          item?: string;
          item_descricao?: string | null;
          nbs?: string;
          nbs_descricao?: string | null;
          versao?: string;
        };
        Relationships: [];
      };
      fis_nota_itens: {
        Row: {
          cbs_valor: number;
          cest: string | null;
          cfop: string | null;
          cliente_id: string;
          codigo: string | null;
          cofins_cst: string | null;
          cofins_valor: number;
          desconto: number;
          descricao: string;
          fator: number;
          frete: number;
          gtin: string | null;
          ibs_valor: number;
          icms_aliquota: number;
          icms_base: number;
          icms_cst: string | null;
          icms_st_valor: number;
          icms_valor: number;
          id: number;
          ipi_valor: number;
          item_id: string | null;
          ncm: string | null;
          nota_id: string;
          numero: number;
          org_id: string;
          outros: number;
          pis_cst: string | null;
          pis_valor: number;
          quantidade: number;
          seguro: number;
          unidade: string | null;
          valor_total: number;
          valor_unitario: number;
        };
        ComputedFields: never;
        Insert: {
          cbs_valor?: number;
          cest?: string | null;
          cfop?: string | null;
          cliente_id: string;
          codigo?: string | null;
          cofins_cst?: string | null;
          cofins_valor?: number;
          desconto?: number;
          descricao: string;
          fator?: number;
          frete?: number;
          gtin?: string | null;
          ibs_valor?: number;
          icms_aliquota?: number;
          icms_base?: number;
          icms_cst?: string | null;
          icms_st_valor?: number;
          icms_valor?: number;
          id?: never;
          ipi_valor?: number;
          item_id?: string | null;
          ncm?: string | null;
          nota_id: string;
          numero: number;
          org_id: string;
          outros?: number;
          pis_cst?: string | null;
          pis_valor?: number;
          quantidade?: number;
          seguro?: number;
          unidade?: string | null;
          valor_total?: number;
          valor_unitario?: number;
        };
        Update: {
          cbs_valor?: number;
          cest?: string | null;
          cfop?: string | null;
          cliente_id?: string;
          codigo?: string | null;
          cofins_cst?: string | null;
          cofins_valor?: number;
          desconto?: number;
          descricao?: string;
          fator?: number;
          frete?: number;
          gtin?: string | null;
          ibs_valor?: number;
          icms_aliquota?: number;
          icms_base?: number;
          icms_cst?: string | null;
          icms_st_valor?: number;
          icms_valor?: number;
          id?: never;
          ipi_valor?: number;
          item_id?: string | null;
          ncm?: string | null;
          nota_id?: string;
          numero?: number;
          org_id?: string;
          outros?: number;
          pis_cst?: string | null;
          pis_valor?: number;
          quantidade?: number;
          seguro?: number;
          unidade?: string | null;
          valor_total?: number;
          valor_unitario?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fis_nota_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_nota_itens_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "est_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_nota_itens_nota_id_fkey";
            columns: ["nota_id"];
            isOneToOne: false;
            referencedRelation: "fis_notas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_nota_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_notas: {
        Row: {
          atualizado_em: string;
          autorizacao: string | null;
          cbs_valor: number;
          cfop_principal: string | null;
          chave: string;
          cliente_id: string;
          cofins_valor: number;
          conteudo: string;
          criado_em: string;
          data_entrada: string | null;
          destinatario_doc: string | null;
          destinatario_nome: string | null;
          direcao: string;
          duplicatas: NonNullable<Json>;
          emissao: string | null;
          emitente_doc: string | null;
          emitente_ie: string | null;
          emitente_nome: string | null;
          emitente_uf: string | null;
          estoque_grupo: string | null;
          ibs_valor: number;
          icms_base: number;
          icms_st_base: number;
          icms_st_valor: number;
          icms_valor: number;
          id: string;
          ipi_valor: number;
          iss_retido: boolean;
          iss_valor: number;
          manifestacao: string | null;
          manifestacao_em: string | null;
          manifestacao_protocolo: string | null;
          modelo: string;
          natureza: string | null;
          nsu: number | null;
          numero: string | null;
          org_id: string;
          origem: string;
          pedido_id: string | null;
          pessoa_id: string | null;
          pis_valor: number;
          processada: boolean;
          processada_em: string | null;
          processada_por: string | null;
          protocolo: string | null;
          retencoes: number;
          serie: string | null;
          situacao: string;
          tipo_entrada: string | null;
          tipo_nf: string | null;
          titulos: string[];
          valor_desconto: number;
          valor_frete: number;
          valor_outros: number;
          valor_produtos: number;
          valor_seguro: number;
          valor_total: number;
          xml_caminho: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          autorizacao?: string | null;
          cbs_valor?: number;
          cfop_principal?: string | null;
          chave: string;
          cliente_id: string;
          cofins_valor?: number;
          conteudo?: string;
          criado_em?: string;
          data_entrada?: string | null;
          destinatario_doc?: string | null;
          destinatario_nome?: string | null;
          direcao: string;
          duplicatas?: NonNullable<Json>;
          emissao?: string | null;
          emitente_doc?: string | null;
          emitente_ie?: string | null;
          emitente_nome?: string | null;
          emitente_uf?: string | null;
          estoque_grupo?: string | null;
          ibs_valor?: number;
          icms_base?: number;
          icms_st_base?: number;
          icms_st_valor?: number;
          icms_valor?: number;
          id?: string;
          ipi_valor?: number;
          iss_retido?: boolean;
          iss_valor?: number;
          manifestacao?: string | null;
          manifestacao_em?: string | null;
          manifestacao_protocolo?: string | null;
          modelo: string;
          natureza?: string | null;
          nsu?: number | null;
          numero?: string | null;
          org_id: string;
          origem: string;
          pedido_id?: string | null;
          pessoa_id?: string | null;
          pis_valor?: number;
          processada?: boolean;
          processada_em?: string | null;
          processada_por?: string | null;
          protocolo?: string | null;
          retencoes?: number;
          serie?: string | null;
          situacao?: string;
          tipo_entrada?: string | null;
          tipo_nf?: string | null;
          titulos?: string[];
          valor_desconto?: number;
          valor_frete?: number;
          valor_outros?: number;
          valor_produtos?: number;
          valor_seguro?: number;
          valor_total?: number;
          xml_caminho?: string | null;
        };
        Update: {
          atualizado_em?: string;
          autorizacao?: string | null;
          cbs_valor?: number;
          cfop_principal?: string | null;
          chave?: string;
          cliente_id?: string;
          cofins_valor?: number;
          conteudo?: string;
          criado_em?: string;
          data_entrada?: string | null;
          destinatario_doc?: string | null;
          destinatario_nome?: string | null;
          direcao?: string;
          duplicatas?: NonNullable<Json>;
          emissao?: string | null;
          emitente_doc?: string | null;
          emitente_ie?: string | null;
          emitente_nome?: string | null;
          emitente_uf?: string | null;
          estoque_grupo?: string | null;
          ibs_valor?: number;
          icms_base?: number;
          icms_st_base?: number;
          icms_st_valor?: number;
          icms_valor?: number;
          id?: string;
          ipi_valor?: number;
          iss_retido?: boolean;
          iss_valor?: number;
          manifestacao?: string | null;
          manifestacao_em?: string | null;
          manifestacao_protocolo?: string | null;
          modelo?: string;
          natureza?: string | null;
          nsu?: number | null;
          numero?: string | null;
          org_id?: string;
          origem?: string;
          pedido_id?: string | null;
          pessoa_id?: string | null;
          pis_valor?: number;
          processada?: boolean;
          processada_em?: string | null;
          processada_por?: string | null;
          protocolo?: string | null;
          retencoes?: number;
          serie?: string | null;
          situacao?: string;
          tipo_entrada?: string | null;
          tipo_nf?: string | null;
          titulos?: string[];
          valor_desconto?: number;
          valor_frete?: number;
          valor_outros?: number;
          valor_produtos?: number;
          valor_seguro?: number;
          valor_total?: number;
          xml_caminho?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fis_notas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_notas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_notas_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "est_pedidos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_notas_pessoa_id_fkey";
            columns: ["pessoa_id"];
            isOneToOne: false;
            referencedRelation: "fin_pessoas";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_parametros: {
        Row: {
          ambiente: string;
          atualizado_em: string;
          atualizado_por: string | null;
          captura_ativa: boolean;
          ciencia_automatica: boolean;
          cliente_id: string;
          contribuinte_icms: boolean;
          contribuinte_ipi: boolean;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ambiente?: string;
          atualizado_em?: string;
          atualizado_por?: string | null;
          captura_ativa?: boolean;
          ciencia_automatica?: boolean;
          cliente_id: string;
          contribuinte_icms?: boolean;
          contribuinte_ipi?: boolean;
          org_id: string;
        };
        Update: {
          ambiente?: string;
          atualizado_em?: string;
          atualizado_por?: string | null;
          captura_ativa?: boolean;
          ciencia_automatica?: boolean;
          cliente_id?: string;
          contribuinte_icms?: boolean;
          contribuinte_ipi?: boolean;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fis_parametros_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: true;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_parametros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_regras_credito: {
        Row: {
          aliquota: number | null;
          base: string | null;
          condicao: string | null;
          criado_em: string;
          cst_sem_credito: string[] | null;
          explicacao: string;
          fonte_legal: string;
          forma: string;
          id: number;
          org_id: string | null;
          regime: string;
          tipos_entrada: string[] | null;
          tributo: string;
          vigencia_fim: string | null;
          vigencia_inicio: string;
        };
        ComputedFields: never;
        Insert: {
          aliquota?: number | null;
          base?: string | null;
          condicao?: string | null;
          criado_em?: string;
          cst_sem_credito?: string[] | null;
          explicacao: string;
          fonte_legal: string;
          forma: string;
          id?: never;
          org_id?: string | null;
          regime: string;
          tipos_entrada?: string[] | null;
          tributo: string;
          vigencia_fim?: string | null;
          vigencia_inicio: string;
        };
        Update: {
          aliquota?: number | null;
          base?: string | null;
          condicao?: string | null;
          criado_em?: string;
          cst_sem_credito?: string[] | null;
          explicacao?: string;
          fonte_legal?: string;
          forma?: string;
          id?: never;
          org_id?: string | null;
          regime?: string;
          tipos_entrada?: string[] | null;
          tributo?: string;
          vigencia_fim?: string | null;
          vigencia_inicio?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fis_regras_credito_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_regras_servico: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          atualizado_por: string | null;
          cclasstrib: string | null;
          cindop: string | null;
          cliente_id: string;
          descricao_nota: string | null;
          id: string;
          inativo_motivo: string | null;
          iss_aliquota: number | null;
          iss_retencao: string;
          iss_retencao_municipios: string[];
          nbs: string | null;
          nome: string;
          org_id: string;
          servico_codigo: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cclasstrib?: string | null;
          cindop?: string | null;
          cliente_id: string;
          descricao_nota?: string | null;
          id?: string;
          inativo_motivo?: string | null;
          iss_aliquota?: number | null;
          iss_retencao?: string;
          iss_retencao_municipios?: string[];
          nbs?: string | null;
          nome: string;
          org_id: string;
          servico_codigo: string;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cclasstrib?: string | null;
          cindop?: string | null;
          cliente_id?: string;
          descricao_nota?: string | null;
          id?: string;
          inativo_motivo?: string | null;
          iss_aliquota?: number | null;
          iss_retencao?: string;
          iss_retencao_municipios?: string[];
          nbs?: string | null;
          nome?: string;
          org_id?: string;
          servico_codigo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fis_regras_servico_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_regras_servico_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      fis_tabelas: {
        Row: {
          carregada_em: string;
          conferida_em: string | null;
          fonte: string | null;
          publicada_em: string | null;
          tabela: string;
          ultima_mensagem: string | null;
          versao: string;
        };
        ComputedFields: never;
        Insert: {
          carregada_em?: string;
          conferida_em?: string | null;
          fonte?: string | null;
          publicada_em?: string | null;
          tabela: string;
          ultima_mensagem?: string | null;
          versao: string;
        };
        Update: {
          carregada_em?: string;
          conferida_em?: string | null;
          fonte?: string | null;
          publicada_em?: string | null;
          tabela?: string;
          ultima_mensagem?: string | null;
          versao?: string;
        };
        Relationships: [];
      };
      fis_tipos_entrada: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          categoria_id: string | null;
          cliente_id: string | null;
          codigo: string;
          explicacao: string | null;
          gera_pagar: boolean;
          id: string;
          movimenta_estoque: boolean;
          nome: string;
          org_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          categoria_id?: string | null;
          cliente_id?: string | null;
          codigo: string;
          explicacao?: string | null;
          gera_pagar: boolean;
          id?: string;
          movimenta_estoque: boolean;
          nome: string;
          org_id?: string | null;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          categoria_id?: string | null;
          cliente_id?: string | null;
          codigo?: string;
          explicacao?: string | null;
          gera_pagar?: boolean;
          id?: string;
          movimenta_estoque?: boolean;
          nome?: string;
          org_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fis_tipos_entrada_categoria_id_fkey";
            columns: ["categoria_id"];
            isOneToOne: false;
            referencedRelation: "fin_categorias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_tipos_entrada_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fis_tipos_entrada_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      historico: {
        Row: {
          acao: string;
          detalhe: Json | null;
          em: string;
          id: number;
          org_id: string;
          tarefa_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          acao: string;
          detalhe?: Json | null;
          em?: string;
          id?: number;
          org_id: string;
          tarefa_id: string;
          user_id?: string | null;
        };
        Update: {
          acao?: string;
          detalhe?: Json | null;
          em?: string;
          id?: number;
          org_id?: string;
          tarefa_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "historico_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "historico_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "tarefas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "historico_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_vencimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_acessos: {
        Row: {
          app: string;
          expira_em: string | null;
          liberado_em: string;
          liberado_por: string | null;
          org_id: string;
          papel: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          app: string;
          expira_em?: string | null;
          liberado_em?: string;
          liberado_por?: string | null;
          org_id: string;
          papel: string;
          user_id: string;
        };
        Update: {
          app?: string;
          expira_em?: string | null;
          liberado_em?: string;
          liberado_por?: string | null;
          org_id?: string;
          papel?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hub_acessos_app_fkey";
            columns: ["app"];
            isOneToOne: false;
            referencedRelation: "hub_apps";
            referencedColumns: ["slug"];
          },
          {
            foreignKeyName: "hub_acessos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_apps: {
        Row: {
          descricao: string;
          externo: boolean;
          icone: string;
          nome: string;
          ordem: number;
          rota: string;
          slug: string;
          status: string;
          tipos_org: string[] | null;
        };
        ComputedFields: never;
        Insert: {
          descricao?: string;
          externo?: boolean;
          icone?: string;
          nome: string;
          ordem?: number;
          rota: string;
          slug: string;
          status?: string;
          tipos_org?: string[] | null;
        };
        Update: {
          descricao?: string;
          externo?: boolean;
          icone?: string;
          nome?: string;
          ordem?: number;
          rota?: string;
          slug?: string;
          status?: string;
          tipos_org?: string[] | null;
        };
        Relationships: [];
      };
      hub_arquivos: {
        Row: {
          app: string;
          caminho: string;
          cliente_id: string | null;
          enviado_em: string;
          enviado_por: string | null;
          id: string;
          nome: string;
          org_id: string;
          ref_id: string | null;
          retirado_em: string | null;
          retirado_motivo: string | null;
          retirado_por: string | null;
          tamanho: number | null;
          tipo: string | null;
          visivel_cliente: boolean;
        };
        ComputedFields: never;
        Insert: {
          app: string;
          caminho: string;
          cliente_id?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          id?: string;
          nome: string;
          org_id: string;
          ref_id?: string | null;
          retirado_em?: string | null;
          retirado_motivo?: string | null;
          retirado_por?: string | null;
          tamanho?: number | null;
          tipo?: string | null;
          visivel_cliente?: boolean;
        };
        Update: {
          app?: string;
          caminho?: string;
          cliente_id?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          id?: string;
          nome?: string;
          org_id?: string;
          ref_id?: string | null;
          retirado_em?: string | null;
          retirado_motivo?: string | null;
          retirado_por?: string | null;
          tamanho?: number | null;
          tipo?: string | null;
          visivel_cliente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "hub_arquivos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hub_arquivos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_auditoria: {
        Row: {
          acao: string;
          alvo: string | null;
          antes: Json | null;
          app: string | null;
          depois: Json | null;
          em: string;
          id: number;
          org_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          acao: string;
          alvo?: string | null;
          antes?: Json | null;
          app?: string | null;
          depois?: Json | null;
          em?: string;
          id?: never;
          org_id: string;
          user_id?: string | null;
        };
        Update: {
          acao?: string;
          alvo?: string | null;
          antes?: Json | null;
          app?: string | null;
          depois?: Json | null;
          em?: string;
          id?: never;
          org_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "hub_auditoria_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_certificados: {
        Row: {
          documento_final: string | null;
          emissor: string | null;
          enviado_em: string;
          enviado_por: string | null;
          icp_brasil: boolean;
          org_id: string;
          pfx_secret: string;
          senha_secret: string;
          titular: string;
          valido_ate: string | null;
          valido_de: string | null;
        };
        ComputedFields: never;
        Insert: {
          documento_final?: string | null;
          emissor?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          icp_brasil?: boolean;
          org_id: string;
          pfx_secret: string;
          senha_secret: string;
          titular: string;
          valido_ate?: string | null;
          valido_de?: string | null;
        };
        Update: {
          documento_final?: string | null;
          emissor?: string | null;
          enviado_em?: string;
          enviado_por?: string | null;
          icp_brasil?: boolean;
          org_id?: string;
          pfx_secret?: string;
          senha_secret?: string;
          titular?: string;
          valido_ate?: string | null;
          valido_de?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "hub_certificados_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_importacoes: {
        Row: {
          arquivo: string;
          balancete_id: string | null;
          cliente_id: string | null;
          competencia: string | null;
          em: string;
          id: number;
          motivo: string | null;
          org_id: string;
          origem: string;
          por: string | null;
          resultado: string;
        };
        ComputedFields: never;
        Insert: {
          arquivo: string;
          balancete_id?: string | null;
          cliente_id?: string | null;
          competencia?: string | null;
          em?: string;
          id?: never;
          motivo?: string | null;
          org_id: string;
          origem: string;
          por?: string | null;
          resultado: string;
        };
        Update: {
          arquivo?: string;
          balancete_id?: string | null;
          cliente_id?: string | null;
          competencia?: string | null;
          em?: string;
          id?: never;
          motivo?: string | null;
          org_id?: string;
          origem?: string;
          por?: string | null;
          resultado?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hub_importacoes_balancete_id_fkey";
            columns: ["balancete_id"];
            isOneToOne: false;
            referencedRelation: "portal_balancetes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hub_importacoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hub_importacoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_integracoes: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          atualizado_por: string | null;
          config: NonNullable<Json>;
          org_id: string;
          tipo: string;
          ultima_execucao: string | null;
          ultimo_resultado: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          config?: NonNullable<Json>;
          org_id: string;
          tipo: string;
          ultima_execucao?: string | null;
          ultimo_resultado?: string | null;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          config?: NonNullable<Json>;
          org_id?: string;
          tipo?: string;
          ultima_execucao?: string | null;
          ultimo_resultado?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "hub_integracoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_ledgra_acessos: {
        Row: {
          liberado_em: string;
          liberado_por: string | null;
          modulo: string;
          org_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          liberado_em?: string;
          liberado_por?: string | null;
          modulo: string;
          org_id: string;
          user_id: string;
        };
        Update: {
          liberado_em?: string;
          liberado_por?: string | null;
          modulo?: string;
          org_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hub_ledgra_acessos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_notificacoes: {
        Row: {
          app: string | null;
          criado_em: string;
          id: string;
          lida_em: string | null;
          link: string | null;
          org_id: string;
          texto: string | null;
          titulo: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          app?: string | null;
          criado_em?: string;
          id?: string;
          lida_em?: string | null;
          link?: string | null;
          org_id: string;
          texto?: string | null;
          titulo: string;
          user_id: string;
        };
        Update: {
          app?: string | null;
          criado_em?: string;
          id?: string;
          lida_em?: string | null;
          link?: string | null;
          org_id?: string;
          texto?: string | null;
          titulo?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hub_notificacoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      hub_perfis: {
        Row: {
          apps: NonNullable<Json>;
          ativo: boolean;
          id: string;
          inativado_em: string | null;
          inativado_motivo: string | null;
          inativado_por: string | null;
          nome: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          apps?: NonNullable<Json>;
          ativo?: boolean;
          id?: string;
          inativado_em?: string | null;
          inativado_motivo?: string | null;
          inativado_por?: string | null;
          nome: string;
          org_id: string;
        };
        Update: {
          apps?: NonNullable<Json>;
          ativo?: boolean;
          id?: string;
          inativado_em?: string | null;
          inativado_motivo?: string | null;
          inativado_por?: string | null;
          nome?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hub_perfis_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_baixas: {
        Row: {
          cliente_id: string;
          cobranca_id: string;
          data: string;
          desconto: number;
          em: string;
          estornada: boolean;
          estornada_em: string | null;
          estorno_motivo: string | null;
          forma: string | null;
          id: number;
          juros: number;
          observacao: string | null;
          org_id: string;
          por: string | null;
          total: number | null;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          cobranca_id: string;
          data: string;
          desconto?: number;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          forma?: string | null;
          id?: never;
          juros?: number;
          observacao?: string | null;
          org_id: string;
          por?: string | null;
          total?: never;
          valor: number;
        };
        Update: {
          cliente_id?: string;
          cobranca_id?: string;
          data?: string;
          desconto?: number;
          em?: string;
          estornada?: boolean;
          estornada_em?: string | null;
          estorno_motivo?: string | null;
          forma?: string | null;
          id?: never;
          juros?: number;
          observacao?: string | null;
          org_id?: string;
          por?: string | null;
          total?: never;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_baixas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_baixas_cobranca_id_fkey";
            columns: ["cobranca_id"];
            isOneToOne: false;
            referencedRelation: "lic_cobrancas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_baixas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_bloqueios: {
        Row: {
          bloqueado_em: string;
          bloqueado_por: string | null;
          cliente_id: string;
          desbloqueado_em: string | null;
          desbloqueado_por: string | null;
          id: number;
          motivo: string;
          motivo_desbloqueio: string | null;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          bloqueado_em?: string;
          bloqueado_por?: string | null;
          cliente_id: string;
          desbloqueado_em?: string | null;
          desbloqueado_por?: string | null;
          id?: never;
          motivo: string;
          motivo_desbloqueio?: string | null;
          org_id: string;
        };
        Update: {
          bloqueado_em?: string;
          bloqueado_por?: string | null;
          cliente_id?: string;
          desbloqueado_em?: string | null;
          desbloqueado_por?: string | null;
          id?: never;
          motivo?: string;
          motivo_desbloqueio?: string | null;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_bloqueios_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_bloqueios_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_cobrancas: {
        Row: {
          aviso_bloqueio_em: string | null;
          cancelada_em: string | null;
          cancelado_motivo: string | null;
          cliente_id: string;
          competencia: string;
          contrato_id: string;
          criado_em: string;
          descricao: string;
          id: string;
          observacao: string | null;
          org_id: string;
          pago_em: string | null;
          por: string | null;
          situacao: string;
          usuarios_adicionais: number;
          valor: number;
          valor_adicionais: number;
          valor_pago: number | null;
          vencimento: string;
        };
        ComputedFields: never;
        Insert: {
          aviso_bloqueio_em?: string | null;
          cancelada_em?: string | null;
          cancelado_motivo?: string | null;
          cliente_id: string;
          competencia: string;
          contrato_id: string;
          criado_em?: string;
          descricao: string;
          id?: string;
          observacao?: string | null;
          org_id: string;
          pago_em?: string | null;
          por?: string | null;
          situacao?: string;
          usuarios_adicionais?: number;
          valor: number;
          valor_adicionais?: number;
          valor_pago?: number | null;
          vencimento: string;
        };
        Update: {
          aviso_bloqueio_em?: string | null;
          cancelada_em?: string | null;
          cancelado_motivo?: string | null;
          cliente_id?: string;
          competencia?: string;
          contrato_id?: string;
          criado_em?: string;
          descricao?: string;
          id?: string;
          observacao?: string | null;
          org_id?: string;
          pago_em?: string | null;
          por?: string | null;
          situacao?: string;
          usuarios_adicionais?: number;
          valor?: number;
          valor_adicionais?: number;
          valor_pago?: number | null;
          vencimento?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_cobrancas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_cobrancas_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_cobrancas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_documentos: {
        Row: {
          arquivo_id: string | null;
          assinado_em: string | null;
          assinatura: Json | null;
          cancelado_em: string | null;
          cancelado_motivo: string | null;
          cancelado_por: string | null;
          contrato_id: string;
          emitido_em: string;
          emitido_por: string | null;
          hash: string;
          id: string;
          link_expira_em: string | null;
          link_hash: string | null;
          link_tentativas: number;
          modelo_versao: number;
          modo: string;
          numero: string;
          org_id: string;
          signatario: NonNullable<Json>;
          situacao: string;
          texto: string;
        };
        ComputedFields: never;
        Insert: {
          arquivo_id?: string | null;
          assinado_em?: string | null;
          assinatura?: Json | null;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          contrato_id: string;
          emitido_em?: string;
          emitido_por?: string | null;
          hash: string;
          id?: string;
          link_expira_em?: string | null;
          link_hash?: string | null;
          link_tentativas?: number;
          modelo_versao?: number;
          modo: string;
          numero: string;
          org_id: string;
          signatario: NonNullable<Json>;
          situacao?: string;
          texto: string;
        };
        Update: {
          arquivo_id?: string | null;
          assinado_em?: string | null;
          assinatura?: Json | null;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          contrato_id?: string;
          emitido_em?: string;
          emitido_por?: string | null;
          hash?: string;
          id?: string;
          link_expira_em?: string | null;
          link_hash?: string | null;
          link_tentativas?: number;
          modelo_versao?: number;
          modo?: string;
          numero?: string;
          org_id?: string;
          signatario?: NonNullable<Json>;
          situacao?: string;
          texto?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_documentos_arquivo_id_fkey";
            columns: ["arquivo_id"];
            isOneToOne: false;
            referencedRelation: "hub_arquivos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_documentos_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_documentos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_empresa_modulos: {
        Row: {
          alterado_em: string;
          cliente_id: string;
          contrato_id: string;
          modulos: string[];
          org_id: string;
          por: string | null;
        };
        ComputedFields: never;
        Insert: {
          alterado_em?: string;
          cliente_id: string;
          contrato_id: string;
          modulos: string[];
          org_id: string;
          por?: string | null;
        };
        Update: {
          alterado_em?: string;
          cliente_id?: string;
          contrato_id?: string;
          modulos?: string[];
          org_id?: string;
          por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_empresa_modulos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_empresa_modulos_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_empresa_modulos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_empresas: {
        Row: {
          cliente_id: string;
          contrato_id: string;
          criado_em: string;
          org_id: string;
          por: string | null;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          contrato_id: string;
          criado_em?: string;
          org_id: string;
          por?: string | null;
        };
        Update: {
          cliente_id?: string;
          contrato_id?: string;
          criado_em?: string;
          org_id?: string;
          por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_empresas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_empresas_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_empresas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_modelo: {
        Row: {
          atualizado_em: string;
          atualizado_por: string | null;
          org_id: string;
          texto: string;
          versao: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          org_id: string;
          texto: string;
          versao?: number;
        };
        Update: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          org_id?: string;
          texto?: string;
          versao?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_modelo_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_modelo_versoes: {
        Row: {
          em: string;
          org_id: string;
          por: string | null;
          texto: string;
          versao: number;
        };
        ComputedFields: never;
        Insert: {
          em?: string;
          org_id: string;
          por?: string | null;
          texto: string;
          versao: number;
        };
        Update: {
          em?: string;
          org_id?: string;
          por?: string | null;
          texto?: string;
          versao?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_modelo_versoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contrato_produtos: {
        Row: {
          contrato_id: string;
          org_id: string;
          produto_id: string;
        };
        ComputedFields: never;
        Insert: {
          contrato_id: string;
          org_id: string;
          produto_id: string;
        };
        Update: {
          contrato_id?: string;
          org_id?: string;
          produto_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contrato_produtos_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_produtos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contrato_produtos_produto_id_fkey";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "lic_produtos";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_contratos: {
        Row: {
          cliente_id: string;
          criado_em: string;
          dia_vencimento: number;
          encerrado_em: string | null;
          encerrado_motivo: string | null;
          excedente: string;
          fim: string | null;
          id: string;
          inicio: string;
          modalidade: string;
          observacao: string | null;
          org_id: string;
          plano_id: string | null;
          por: string | null;
          proporcional: boolean;
          reajuste_indice: string;
          reajuste_mes: number | null;
          recorrente_id: string | null;
          sistema: string;
          situacao: string;
          ultimo_reajuste: string | null;
          usuarios_incluidos: number | null;
          valor_mensal: number;
          valor_tabela: number;
          valor_usuario_adicional: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          criado_em?: string;
          dia_vencimento: number;
          encerrado_em?: string | null;
          encerrado_motivo?: string | null;
          excedente?: string;
          fim?: string | null;
          id?: string;
          inicio: string;
          modalidade?: string;
          observacao?: string | null;
          org_id: string;
          plano_id?: string | null;
          por?: string | null;
          proporcional?: boolean;
          reajuste_indice?: string;
          reajuste_mes?: number | null;
          recorrente_id?: string | null;
          sistema: string;
          situacao?: string;
          ultimo_reajuste?: string | null;
          usuarios_incluidos?: number | null;
          valor_mensal: number;
          valor_tabela?: number;
          valor_usuario_adicional?: number;
        };
        Update: {
          cliente_id?: string;
          criado_em?: string;
          dia_vencimento?: number;
          encerrado_em?: string | null;
          encerrado_motivo?: string | null;
          excedente?: string;
          fim?: string | null;
          id?: string;
          inicio?: string;
          modalidade?: string;
          observacao?: string | null;
          org_id?: string;
          plano_id?: string | null;
          por?: string | null;
          proporcional?: boolean;
          reajuste_indice?: string;
          reajuste_mes?: number | null;
          recorrente_id?: string | null;
          sistema?: string;
          situacao?: string;
          ultimo_reajuste?: string | null;
          usuarios_incluidos?: number | null;
          valor_mensal?: number;
          valor_tabela?: number;
          valor_usuario_adicional?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_contratos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contratos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contratos_plano_id_fkey";
            columns: ["plano_id"];
            isOneToOne: false;
            referencedRelation: "lic_planos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contratos_recorrente_id_fkey";
            columns: ["recorrente_id"];
            isOneToOne: false;
            referencedRelation: "fin_recorrentes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_contratos_sistema_fk";
            columns: ["org_id", "sistema"];
            isOneToOne: false;
            referencedRelation: "lic_sistemas";
            referencedColumns: ["org_id", "slug"];
          },
        ];
      };
      lic_ledgra_chaves: {
        Row: {
          chave_hash: string;
          cliente_id: string;
          criada_em: string;
          criada_por: string | null;
          id: string;
          org_id: string;
          prefixo: string;
          revogada_em: string | null;
          revogada_motivo: string | null;
          revogada_por: string | null;
          sistema: string;
          ultimo_uso_em: string | null;
          ultimo_uso_situacao: string | null;
        };
        ComputedFields: never;
        Insert: {
          chave_hash: string;
          cliente_id: string;
          criada_em?: string;
          criada_por?: string | null;
          id?: string;
          org_id: string;
          prefixo: string;
          revogada_em?: string | null;
          revogada_motivo?: string | null;
          revogada_por?: string | null;
          sistema?: string;
          ultimo_uso_em?: string | null;
          ultimo_uso_situacao?: string | null;
        };
        Update: {
          chave_hash?: string;
          cliente_id?: string;
          criada_em?: string;
          criada_por?: string | null;
          id?: string;
          org_id?: string;
          prefixo?: string;
          revogada_em?: string | null;
          revogada_motivo?: string | null;
          revogada_por?: string | null;
          sistema?: string;
          ultimo_uso_em?: string | null;
          ultimo_uso_situacao?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lic_ledgra_chaves_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_ledgra_chaves_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_ledgra_chaves_sistema_fk";
            columns: ["org_id", "sistema"];
            isOneToOne: false;
            referencedRelation: "lic_sistemas";
            referencedColumns: ["org_id", "slug"];
          },
        ];
      };
      lic_parametros: {
        Row: {
          atualizado_em: string;
          dias_sugerir_bloqueio: number;
          org_id: string;
          ultimo_aviso: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          dias_sugerir_bloqueio?: number;
          org_id: string;
          ultimo_aviso?: string | null;
        };
        Update: {
          atualizado_em?: string;
          dias_sugerir_bloqueio?: number;
          org_id?: string;
          ultimo_aviso?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lic_parametros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_plano_produtos: {
        Row: {
          org_id: string;
          plano_id: string;
          produto_id: string;
        };
        ComputedFields: never;
        Insert: {
          org_id: string;
          plano_id: string;
          produto_id: string;
        };
        Update: {
          org_id?: string;
          plano_id?: string;
          produto_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_plano_produtos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_plano_produtos_plano_id_fkey";
            columns: ["plano_id"];
            isOneToOne: false;
            referencedRelation: "lic_planos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_plano_produtos_produto_id_fkey";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "lic_produtos";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_planos: {
        Row: {
          ativo: boolean;
          criado_em: string;
          descricao: string;
          excedente: string;
          id: string;
          nome: string;
          org_id: string;
          preco: number;
          sistema: string;
          usuarios_incluidos: number | null;
          valor_usuario_adicional: number;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          criado_em?: string;
          descricao?: string;
          excedente?: string;
          id?: string;
          nome: string;
          org_id: string;
          preco?: number;
          sistema: string;
          usuarios_incluidos?: number | null;
          valor_usuario_adicional?: number;
        };
        Update: {
          ativo?: boolean;
          criado_em?: string;
          descricao?: string;
          excedente?: string;
          id?: string;
          nome?: string;
          org_id?: string;
          preco?: number;
          sistema?: string;
          usuarios_incluidos?: number | null;
          valor_usuario_adicional?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_planos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_planos_sistema_fk";
            columns: ["org_id", "sistema"];
            isOneToOne: false;
            referencedRelation: "lic_sistemas";
            referencedColumns: ["org_id", "slug"];
          },
        ];
      };
      lic_produtos: {
        Row: {
          ativo: boolean;
          criado_em: string;
          descricao: string;
          id: string;
          nome: string;
          ordem: number;
          org_id: string;
          preco: number;
          sistema: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          criado_em?: string;
          descricao?: string;
          id?: string;
          nome: string;
          ordem?: number;
          org_id: string;
          preco?: number;
          sistema?: string;
          slug: string;
        };
        Update: {
          ativo?: boolean;
          criado_em?: string;
          descricao?: string;
          id?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
          preco?: number;
          sistema?: string;
          slug?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_produtos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_produtos_sistema_fk";
            columns: ["org_id", "sistema"];
            isOneToOne: false;
            referencedRelation: "lic_sistemas";
            referencedColumns: ["org_id", "slug"];
          },
        ];
      };
      lic_reajustes: {
        Row: {
          cliente_id: string;
          contrato_id: string;
          data: string;
          em: string;
          id: number;
          indice: string;
          observacao: string | null;
          org_id: string;
          percentual: number;
          por: string | null;
          valor_antes: number;
          valor_depois: number;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          contrato_id: string;
          data: string;
          em?: string;
          id?: never;
          indice: string;
          observacao?: string | null;
          org_id: string;
          percentual: number;
          por?: string | null;
          valor_antes: number;
          valor_depois: number;
        };
        Update: {
          cliente_id?: string;
          contrato_id?: string;
          data?: string;
          em?: string;
          id?: never;
          indice?: string;
          observacao?: string | null;
          org_id?: string;
          percentual?: number;
          por?: string | null;
          valor_antes?: number;
          valor_depois?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lic_reajustes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_reajustes_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_reajustes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_sistemas: {
        Row: {
          criado_em: string;
          descricao: string;
          id: string;
          nome: string;
          ordem: number;
          org_id: string;
          prefixo: string;
          situacao: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          descricao?: string;
          id?: string;
          nome: string;
          ordem?: number;
          org_id: string;
          prefixo: string;
          situacao?: string;
          slug: string;
        };
        Update: {
          criado_em?: string;
          descricao?: string;
          id?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
          prefixo?: string;
          situacao?: string;
          slug?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lic_sistemas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      lic_usos: {
        Row: {
          a_conferir: boolean;
          cliente_id: string;
          competencia: string;
          conferido_ate: number | null;
          conferido_em: string | null;
          conferido_motivo: string | null;
          conferido_por: string | null;
          contrato_id: string;
          id: number;
          informado_em: string;
          org_id: string;
          sistema: string;
          usuarios: number;
          usuarios_informados: number | null;
        };
        ComputedFields: never;
        Insert: {
          a_conferir?: boolean;
          cliente_id: string;
          competencia: string;
          conferido_ate?: number | null;
          conferido_em?: string | null;
          conferido_motivo?: string | null;
          conferido_por?: string | null;
          contrato_id: string;
          id?: number;
          informado_em?: string;
          org_id: string;
          sistema: string;
          usuarios: number;
          usuarios_informados?: number | null;
        };
        Update: {
          a_conferir?: boolean;
          cliente_id?: string;
          competencia?: string;
          conferido_ate?: number | null;
          conferido_em?: string | null;
          conferido_motivo?: string | null;
          conferido_por?: string | null;
          contrato_id?: string;
          id?: number;
          informado_em?: string;
          org_id?: string;
          sistema?: string;
          usuarios?: number;
          usuarios_informados?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "lic_usos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_usos_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "lic_contratos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lic_usos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      link_cobrancas: {
        Row: {
          atualizado_em: string;
          cobranca_link_id: string;
          emitida_em: string;
          emitida_por: string | null;
          lic_cobranca_id: string;
          linha_digitavel: string | null;
          nosso_numero: string | null;
          org_id: string;
          pix_copia_cola: string | null;
          situacao: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cobranca_link_id: string;
          emitida_em?: string;
          emitida_por?: string | null;
          lic_cobranca_id: string;
          linha_digitavel?: string | null;
          nosso_numero?: string | null;
          org_id: string;
          pix_copia_cola?: string | null;
          situacao?: string;
          tipo: string;
        };
        Update: {
          atualizado_em?: string;
          cobranca_link_id?: string;
          emitida_em?: string;
          emitida_por?: string | null;
          lic_cobranca_id?: string;
          linha_digitavel?: string | null;
          nosso_numero?: string | null;
          org_id?: string;
          pix_copia_cola?: string | null;
          situacao?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "link_cobrancas_lic_cobranca_id_fkey";
            columns: ["lic_cobranca_id"];
            isOneToOne: true;
            referencedRelation: "lic_cobrancas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "link_cobrancas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      link_config: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          atualizado_por: string | null;
          conta_link_id: string | null;
          dias_apos_vencimento: number;
          juros_mensal_percentual: number;
          multa_percentual: number;
          org_id: string;
          tipo_padrao: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          conta_link_id?: string | null;
          dias_apos_vencimento?: number;
          juros_mensal_percentual?: number;
          multa_percentual?: number;
          org_id: string;
          tipo_padrao?: string;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          conta_link_id?: string | null;
          dias_apos_vencimento?: number;
          juros_mensal_percentual?: number;
          multa_percentual?: number;
          org_id?: string;
          tipo_padrao?: string;
        };
        Relationships: [
          {
            foreignKeyName: "link_config_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      link_contas_banco: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          atualizado_por: string | null;
          banco: string;
          cliente_id: string;
          codigo_compe: string;
          conta_link_id: string;
          fin_conta_id: string;
          org_id: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          banco: string;
          cliente_id: string;
          codigo_compe: string;
          conta_link_id: string;
          fin_conta_id: string;
          org_id: string;
          tipo?: string;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          atualizado_por?: string | null;
          banco?: string;
          cliente_id?: string;
          codigo_compe?: string;
          conta_link_id?: string;
          fin_conta_id?: string;
          org_id?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "link_contas_banco_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "link_contas_banco_fin_conta_id_fkey";
            columns: ["fin_conta_id"];
            isOneToOne: false;
            referencedRelation: "fin_contas_bancarias";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "link_contas_banco_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      link_eventos: {
        Row: {
          detalhe: Json | null;
          id_evento: string;
          org_id: string | null;
          recebido_em: string;
          resultado: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          detalhe?: Json | null;
          id_evento: string;
          org_id?: string | null;
          recebido_em?: string;
          resultado?: string;
          tipo: string;
        };
        Update: {
          detalhe?: Json | null;
          id_evento?: string;
          org_id?: string | null;
          recebido_em?: string;
          resultado?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "link_eventos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      membros: {
        Row: {
          ativo: boolean;
          criado_em: string;
          email: string | null;
          nome: string;
          org_id: string;
          papel: Database["public"]["Enums"]["papel_membro"];
          perfil_id: string | null;
          setor_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          criado_em?: string;
          email?: string | null;
          nome: string;
          org_id: string;
          papel?: Database["public"]["Enums"]["papel_membro"];
          perfil_id?: string | null;
          setor_id?: string | null;
          user_id: string;
        };
        Update: {
          ativo?: boolean;
          criado_em?: string;
          email?: string | null;
          nome?: string;
          org_id?: string;
          papel?: Database["public"]["Enums"]["papel_membro"];
          perfil_id?: string | null;
          setor_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "membros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "membros_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "setores";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "membros_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_setores";
            referencedColumns: ["org_id", "setor_id"];
          },
          {
            foreignKeyName: "membros_perfil_id_fkey";
            columns: ["perfil_id"];
            isOneToOne: false;
            referencedRelation: "hub_perfis";
            referencedColumns: ["id"];
          },
        ];
      };
      modelos_recorrentes: {
        Row: {
          ajuste: Database["public"]["Enums"]["ajuste_vencimento"];
          ativo: boolean;
          criado_em: string;
          descricao: string | null;
          dia_vencimento: number;
          grupos: string[] | null;
          id: string;
          meses: number[] | null;
          meses_apos_competencia: number;
          org_id: string;
          por_cliente: boolean;
          prioridade: Database["public"]["Enums"]["prioridade"];
          regimes: string[] | null;
          segmentos: string[] | null;
          setor_id: string | null;
          titulo: string;
          visivel_cliente: boolean;
        };
        ComputedFields: never;
        Insert: {
          ajuste?: Database["public"]["Enums"]["ajuste_vencimento"];
          ativo?: boolean;
          criado_em?: string;
          descricao?: string | null;
          dia_vencimento: number;
          grupos?: string[] | null;
          id?: string;
          meses?: number[] | null;
          meses_apos_competencia?: number;
          org_id: string;
          por_cliente?: boolean;
          prioridade?: Database["public"]["Enums"]["prioridade"];
          regimes?: string[] | null;
          segmentos?: string[] | null;
          setor_id?: string | null;
          titulo: string;
          visivel_cliente?: boolean;
        };
        Update: {
          ajuste?: Database["public"]["Enums"]["ajuste_vencimento"];
          ativo?: boolean;
          criado_em?: string;
          descricao?: string | null;
          dia_vencimento?: number;
          grupos?: string[] | null;
          id?: string;
          meses?: number[] | null;
          meses_apos_competencia?: number;
          org_id?: string;
          por_cliente?: boolean;
          prioridade?: Database["public"]["Enums"]["prioridade"];
          regimes?: string[] | null;
          segmentos?: string[] | null;
          setor_id?: string | null;
          titulo?: string;
          visivel_cliente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "modelos_recorrentes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "modelos_recorrentes_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "setores";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "modelos_recorrentes_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_setores";
            referencedColumns: ["org_id", "setor_id"];
          },
        ];
      };
      nfse_auto_tentativas: {
        Row: {
          ambiente: string;
          cliente_id: string;
          criado_em: string;
          dia: string;
          fatura_id: string;
          mensagem: string | null;
          org_id: string;
          resultado: string;
        };
        ComputedFields: never;
        Insert: {
          ambiente: string;
          cliente_id: string;
          criado_em?: string;
          dia: string;
          fatura_id: string;
          mensagem?: string | null;
          org_id: string;
          resultado: string;
        };
        Update: {
          ambiente?: string;
          cliente_id?: string;
          criado_em?: string;
          dia?: string;
          fatura_id?: string;
          mensagem?: string | null;
          org_id?: string;
          resultado?: string;
        };
        Relationships: [
          {
            foreignKeyName: "nfse_auto_tentativas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_auto_tentativas_fatura_id_fkey";
            columns: ["fatura_id"];
            isOneToOne: false;
            referencedRelation: "fin_faturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_auto_tentativas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      nfse_emissoes: {
        Row: {
          ambiente: string;
          atualizado_em: string;
          chave_acesso: string | null;
          cliente_id: string;
          criado_em: string;
          dps_caminho: string | null;
          enviado_em: string;
          fatura_id: string;
          id: string;
          id_dps: string;
          mensagem: string | null;
          mensagens: NonNullable<Json>;
          ndps: number;
          numero_nfse: string | null;
          org_id: string;
          por: string | null;
          respondido_em: string | null;
          serie: string;
          situacao: string;
          tentativas: number;
          xml_caminho: string | null;
        };
        ComputedFields: never;
        Insert: {
          ambiente: string;
          atualizado_em?: string;
          chave_acesso?: string | null;
          cliente_id: string;
          criado_em?: string;
          dps_caminho?: string | null;
          enviado_em?: string;
          fatura_id: string;
          id?: string;
          id_dps: string;
          mensagem?: string | null;
          mensagens?: NonNullable<Json>;
          ndps: number;
          numero_nfse?: string | null;
          org_id: string;
          por?: string | null;
          respondido_em?: string | null;
          serie: string;
          situacao: string;
          tentativas?: number;
          xml_caminho?: string | null;
        };
        Update: {
          ambiente?: string;
          atualizado_em?: string;
          chave_acesso?: string | null;
          cliente_id?: string;
          criado_em?: string;
          dps_caminho?: string | null;
          enviado_em?: string;
          fatura_id?: string;
          id?: string;
          id_dps?: string;
          mensagem?: string | null;
          mensagens?: NonNullable<Json>;
          ndps?: number;
          numero_nfse?: string | null;
          org_id?: string;
          por?: string | null;
          respondido_em?: string | null;
          serie?: string;
          situacao?: string;
          tentativas?: number;
          xml_caminho?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "nfse_emissoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_emissoes_fatura_id_fkey";
            columns: ["fatura_id"];
            isOneToOne: false;
            referencedRelation: "fin_faturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_emissoes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      nfse_notas: {
        Row: {
          atualizado_em: string | null;
          atualizado_por: string | null;
          cliente_id: string;
          criado_em: string;
          descricao: string | null;
          fatura_id: string;
          id: string;
          nbs: string | null;
          org_id: string;
          p_tot_trib_sn: number | null;
          servico_codigo: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string | null;
          atualizado_por?: string | null;
          cliente_id: string;
          criado_em?: string;
          descricao?: string | null;
          fatura_id: string;
          id?: string;
          nbs?: string | null;
          org_id: string;
          p_tot_trib_sn?: number | null;
          servico_codigo?: string | null;
        };
        Update: {
          atualizado_em?: string | null;
          atualizado_por?: string | null;
          cliente_id?: string;
          criado_em?: string;
          descricao?: string | null;
          fatura_id?: string;
          id?: string;
          nbs?: string | null;
          org_id?: string;
          p_tot_trib_sn?: number | null;
          servico_codigo?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "nfse_notas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_notas_fatura_id_fkey";
            columns: ["fatura_id"];
            isOneToOne: true;
            referencedRelation: "fin_faturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_notas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      nfse_numeracao: {
        Row: {
          ambiente: string;
          atualizado_em: string;
          cliente_id: string;
          org_id: string;
          proximo: number;
          serie: string;
        };
        ComputedFields: never;
        Insert: {
          ambiente: string;
          atualizado_em?: string;
          cliente_id: string;
          org_id: string;
          proximo?: number;
          serie: string;
        };
        Update: {
          ambiente?: string;
          atualizado_em?: string;
          cliente_id?: string;
          org_id?: string;
          proximo?: number;
          serie?: string;
        };
        Relationships: [
          {
            foreignKeyName: "nfse_numeracao_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_numeracao_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      nfse_parametros: {
        Row: {
          ambiente: string;
          atualizado_em: string;
          atualizado_por: string | null;
          cliente_id: string;
          codigo_municipio: string;
          inscricao_municipal: string | null;
          modo: string;
          nbs_padrao: string | null;
          op_simples: string;
          org_id: string;
          p_tot_trib_sn: number | null;
          reg_ap_trib_sn: string | null;
          reg_esp_trib: string;
          serie: string;
        };
        ComputedFields: never;
        Insert: {
          ambiente?: string;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id: string;
          codigo_municipio?: string;
          inscricao_municipal?: string | null;
          modo?: string;
          nbs_padrao?: string | null;
          op_simples?: string;
          org_id: string;
          p_tot_trib_sn?: number | null;
          reg_ap_trib_sn?: string | null;
          reg_esp_trib?: string;
          serie?: string;
        };
        Update: {
          ambiente?: string;
          atualizado_em?: string;
          atualizado_por?: string | null;
          cliente_id?: string;
          codigo_municipio?: string;
          inscricao_municipal?: string | null;
          modo?: string;
          nbs_padrao?: string | null;
          op_simples?: string;
          org_id?: string;
          p_tot_trib_sn?: number | null;
          reg_ap_trib_sn?: string | null;
          reg_esp_trib?: string;
          serie?: string;
        };
        Relationships: [
          {
            foreignKeyName: "nfse_parametros_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: true;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nfse_parametros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_categorias: {
        Row: {
          atualizado_em: string;
          categoria_superior: string | null;
          cliente_id: string;
          codigo: string;
          conta_despesa: boolean | null;
          conta_receita: boolean | null;
          dados: NonNullable<Json>;
          descricao: string | null;
          inativa: boolean | null;
          org_id: string;
          totalizadora: boolean | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          categoria_superior?: string | null;
          cliente_id: string;
          codigo: string;
          conta_despesa?: boolean | null;
          conta_receita?: boolean | null;
          dados?: NonNullable<Json>;
          descricao?: string | null;
          inativa?: boolean | null;
          org_id: string;
          totalizadora?: boolean | null;
        };
        Update: {
          atualizado_em?: string;
          categoria_superior?: string | null;
          cliente_id?: string;
          codigo?: string;
          conta_despesa?: boolean | null;
          conta_receita?: boolean | null;
          dados?: NonNullable<Json>;
          descricao?: string | null;
          inativa?: boolean | null;
          org_id?: string;
          totalizadora?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "omie_categorias_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_departamentos: {
        Row: {
          atualizado_em: string;
          cliente_id: string;
          codigo: string;
          dados: NonNullable<Json>;
          descricao: string | null;
          estrutura: string | null;
          inativo: boolean;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id: string;
          codigo: string;
          dados?: NonNullable<Json>;
          descricao?: string | null;
          estrutura?: string | null;
          inativo?: boolean;
          org_id: string;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string;
          codigo?: string;
          dados?: NonNullable<Json>;
          descricao?: string | null;
          estrutura?: string | null;
          inativo?: boolean;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "omie_departamentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_empresas: {
        Row: {
          ativo: boolean;
          carga_ate: string | null;
          carga_completa_feita: boolean;
          cliente_id: string;
          credencial: string;
          criado_em: string;
          org_id: string;
          pedido_em: string | null;
          sincronizar_desde: string;
          ultima_sync: string | null;
          ultimo_ok: string | null;
          ultimo_resultado: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          carga_ate?: string | null;
          carga_completa_feita?: boolean;
          cliente_id: string;
          credencial: string;
          criado_em?: string;
          org_id: string;
          pedido_em?: string | null;
          sincronizar_desde?: string;
          ultima_sync?: string | null;
          ultimo_ok?: string | null;
          ultimo_resultado?: string | null;
        };
        Update: {
          ativo?: boolean;
          carga_ate?: string | null;
          carga_completa_feita?: boolean;
          cliente_id?: string;
          credencial?: string;
          criado_em?: string;
          org_id?: string;
          pedido_em?: string | null;
          sincronizar_desde?: string;
          ultima_sync?: string | null;
          ultimo_ok?: string | null;
          ultimo_resultado?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "omie_empresas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: true;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "omie_empresas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_execucoes: {
        Row: {
          cliente_id: string;
          contagem: NonNullable<Json>;
          erro: string | null;
          fim: string | null;
          id: number;
          inicio: string;
          janela_ate: string | null;
          janela_de: string | null;
          org_id: string;
          situacao: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          contagem?: NonNullable<Json>;
          erro?: string | null;
          fim?: string | null;
          id?: never;
          inicio?: string;
          janela_ate?: string | null;
          janela_de?: string | null;
          org_id: string;
          situacao?: string;
        };
        Update: {
          cliente_id?: string;
          contagem?: NonNullable<Json>;
          erro?: string | null;
          fim?: string | null;
          id?: never;
          inicio?: string;
          janela_ate?: string | null;
          janela_de?: string | null;
          org_id?: string;
          situacao?: string;
        };
        Relationships: [
          {
            foreignKeyName: "omie_execucoes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_extrato: {
        Row: {
          atualizado_em: string;
          categoria_codigo: string | null;
          cliente_id: string;
          codigo_titulo: string | null;
          conta_corrente: string;
          dados: NonNullable<Json>;
          data: string | null;
          documento: string | null;
          lancamento: string;
          mes: string;
          natureza: string | null;
          org_id: string;
          origem: string | null;
          pessoa: string | null;
          valor: number | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          categoria_codigo?: string | null;
          cliente_id: string;
          codigo_titulo?: string | null;
          conta_corrente: string;
          dados: NonNullable<Json>;
          data?: string | null;
          documento?: string | null;
          lancamento: string;
          mes: string;
          natureza?: string | null;
          org_id: string;
          origem?: string | null;
          pessoa?: string | null;
          valor?: number | null;
        };
        Update: {
          atualizado_em?: string;
          categoria_codigo?: string | null;
          cliente_id?: string;
          codigo_titulo?: string | null;
          conta_corrente?: string;
          dados?: NonNullable<Json>;
          data?: string | null;
          documento?: string | null;
          lancamento?: string;
          mes?: string;
          natureza?: string | null;
          org_id?: string;
          origem?: string | null;
          pessoa?: string | null;
          valor?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "omie_extrato_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_movimentos: {
        Row: {
          atualizado_em: string;
          categoria_codigo: string | null;
          chave: string;
          cliente_id: string;
          cnpj_cpf: string | null;
          codigo_titulo: string;
          conta_corrente: string | null;
          dados: NonNullable<Json>;
          departamentos: NonNullable<Json>;
          documento: string | null;
          emissao: string | null;
          natureza: string;
          nome: string | null;
          org_id: string;
          pagamento: string | null;
          registro: string | null;
          status: string | null;
          valor_documento: number;
          valor_pago: number;
          vencimento: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          categoria_codigo?: string | null;
          chave: string;
          cliente_id: string;
          cnpj_cpf?: string | null;
          codigo_titulo: string;
          conta_corrente?: string | null;
          dados?: NonNullable<Json>;
          departamentos?: NonNullable<Json>;
          documento?: string | null;
          emissao?: string | null;
          natureza: string;
          nome?: string | null;
          org_id: string;
          pagamento?: string | null;
          registro?: string | null;
          status?: string | null;
          valor_documento?: number;
          valor_pago?: number;
          vencimento?: string | null;
        };
        Update: {
          atualizado_em?: string;
          categoria_codigo?: string | null;
          chave?: string;
          cliente_id?: string;
          cnpj_cpf?: string | null;
          codigo_titulo?: string;
          conta_corrente?: string | null;
          dados?: NonNullable<Json>;
          departamentos?: NonNullable<Json>;
          documento?: string | null;
          emissao?: string | null;
          natureza?: string;
          nome?: string | null;
          org_id?: string;
          pagamento?: string | null;
          registro?: string | null;
          status?: string | null;
          valor_documento?: number;
          valor_pago?: number;
          vencimento?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "omie_movimentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_nota_cfops: {
        Row: {
          cfop: string;
          cliente_id: string;
          id_omie: string;
          modelo: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          cfop: string;
          cliente_id: string;
          id_omie: string;
          modelo: string;
          valor?: number;
        };
        Update: {
          cfop?: string;
          cliente_id?: string;
          id_omie?: string;
          modelo?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "omie_nota_cfops_cliente_id_modelo_id_omie_fkey";
            columns: ["cliente_id", "modelo", "id_omie"];
            isOneToOne: false;
            referencedRelation: "omie_notas";
            referencedColumns: ["cliente_id", "modelo", "id_omie"];
          },
        ];
      };
      omie_notas: {
        Row: {
          atualizado_em: string;
          chave: string | null;
          cliente_id: string;
          cnpj_cpf_dest: string | null;
          cofins: number;
          dados: NonNullable<Json>;
          emissao: string | null;
          icms: number;
          icms_st: number;
          id_omie: string;
          ipi: number;
          iss: number;
          modelo: string;
          nome_dest: string | null;
          numero: string | null;
          org_id: string;
          pis: number;
          serie: string | null;
          situacao: string;
          tipo: string | null;
          valor_desconto: number;
          valor_produtos: number;
          valor_servicos: number;
          valor_total: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          chave?: string | null;
          cliente_id: string;
          cnpj_cpf_dest?: string | null;
          cofins?: number;
          dados?: NonNullable<Json>;
          emissao?: string | null;
          icms?: number;
          icms_st?: number;
          id_omie: string;
          ipi?: number;
          iss?: number;
          modelo: string;
          nome_dest?: string | null;
          numero?: string | null;
          org_id: string;
          pis?: number;
          serie?: string | null;
          situacao?: string;
          tipo?: string | null;
          valor_desconto?: number;
          valor_produtos?: number;
          valor_servicos?: number;
          valor_total?: number;
        };
        Update: {
          atualizado_em?: string;
          chave?: string | null;
          cliente_id?: string;
          cnpj_cpf_dest?: string | null;
          cofins?: number;
          dados?: NonNullable<Json>;
          emissao?: string | null;
          icms?: number;
          icms_st?: number;
          id_omie?: string;
          ipi?: number;
          iss?: number;
          modelo?: string;
          nome_dest?: string | null;
          numero?: string | null;
          org_id?: string;
          pis?: number;
          serie?: string | null;
          situacao?: string;
          tipo?: string | null;
          valor_desconto?: number;
          valor_produtos?: number;
          valor_servicos?: number;
          valor_total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "omie_notas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_pedidos: {
        Row: {
          atualizado_em: string;
          cancelado: boolean;
          cliente_doc: string | null;
          cliente_id: string;
          cliente_nome: string | null;
          codigo_cliente: string | null;
          codigo_pedido: string;
          dados: NonNullable<Json>;
          encerrado: boolean;
          etapa: string | null;
          etapa_nome: string | null;
          faturado: boolean;
          faturamento: string | null;
          inclusao: string | null;
          itens: number;
          numero: string | null;
          numero_cliente: string | null;
          org_id: string;
          previsao: string | null;
          quantidade: number;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cancelado?: boolean;
          cliente_doc?: string | null;
          cliente_id: string;
          cliente_nome?: string | null;
          codigo_cliente?: string | null;
          codigo_pedido: string;
          dados?: NonNullable<Json>;
          encerrado?: boolean;
          etapa?: string | null;
          etapa_nome?: string | null;
          faturado?: boolean;
          faturamento?: string | null;
          inclusao?: string | null;
          itens?: number;
          numero?: string | null;
          numero_cliente?: string | null;
          org_id: string;
          previsao?: string | null;
          quantidade?: number;
          valor?: number;
        };
        Update: {
          atualizado_em?: string;
          cancelado?: boolean;
          cliente_doc?: string | null;
          cliente_id?: string;
          cliente_nome?: string | null;
          codigo_cliente?: string | null;
          codigo_pedido?: string;
          dados?: NonNullable<Json>;
          encerrado?: boolean;
          etapa?: string | null;
          etapa_nome?: string | null;
          faturado?: boolean;
          faturamento?: string | null;
          inclusao?: string | null;
          itens?: number;
          numero?: string | null;
          numero_cliente?: string | null;
          org_id?: string;
          previsao?: string | null;
          quantidade?: number;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "omie_pedidos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_pessoas: {
        Row: {
          atualizado_em: string;
          cliente_id: string;
          doc: string;
          nome: string;
          origem: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id: string;
          doc: string;
          nome: string;
          origem: string;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string;
          doc?: string;
          nome?: string;
          origem?: string;
        };
        Relationships: [
          {
            foreignKeyName: "omie_pessoas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      omie_saldos: {
        Row: {
          atualizado_em: string;
          cliente_id: string;
          conta_corrente: string;
          dados: Json | null;
          descricao: string | null;
          mes: string;
          org_id: string;
          saldo_anterior: number;
          saldo_final: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id: string;
          conta_corrente: string;
          dados?: Json | null;
          descricao?: string | null;
          mes: string;
          org_id: string;
          saldo_anterior: number;
          saldo_final: number;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string;
          conta_corrente?: string;
          dados?: Json | null;
          descricao?: string | null;
          mes?: string;
          org_id?: string;
          saldo_anterior?: number;
          saldo_final?: number;
        };
        Relationships: [
          {
            foreignKeyName: "omie_saldos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      org_papel_timbrado: {
        Row: {
          atualizado_em: string;
          atualizado_por: string | null;
          crc: string | null;
          email: string | null;
          instagram: string | null;
          org_id: string;
          responsavel: string | null;
          site: string | null;
          telefone: string | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          crc?: string | null;
          email?: string | null;
          instagram?: string | null;
          org_id: string;
          responsavel?: string | null;
          site?: string | null;
          telefone?: string | null;
        };
        Update: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          crc?: string | null;
          email?: string | null;
          instagram?: string | null;
          org_id?: string;
          responsavel?: string | null;
          site?: string | null;
          telefone?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "org_papel_timbrado_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      organizacoes: {
        Row: {
          ativo: boolean;
          cnpj: string | null;
          cor_destaque: string;
          cor_primaria: string;
          criado_em: string;
          criado_por: string | null;
          exige_pin: boolean;
          fuso: string;
          gestao_cliente_id: string | null;
          id: string;
          logo_url: string | null;
          nome: string;
          plano: string;
          slug: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cnpj?: string | null;
          cor_destaque?: string;
          cor_primaria?: string;
          criado_em?: string;
          criado_por?: string | null;
          exige_pin?: boolean;
          fuso?: string;
          gestao_cliente_id?: string | null;
          id?: string;
          logo_url?: string | null;
          nome: string;
          plano?: string;
          slug: string;
          tipo?: string;
        };
        Update: {
          ativo?: boolean;
          cnpj?: string | null;
          cor_destaque?: string;
          cor_primaria?: string;
          criado_em?: string;
          criado_por?: string | null;
          exige_pin?: boolean;
          fuso?: string;
          gestao_cliente_id?: string | null;
          id?: string;
          logo_url?: string | null;
          nome?: string;
          plano?: string;
          slug?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organizacoes_gestao_cliente_id_fkey";
            columns: ["gestao_cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      pessoal_contatos_empresa: {
        Row: {
          autorizado_em: string;
          cnpj: string;
          dados_receita: NonNullable<Json>;
          email: string;
          id: string;
          nome: string;
          oportunidade_id: string | null;
          org_id: string;
          razao_social: string;
          retirado_em: string | null;
          situacao: string;
          telefone: string | null;
          termo_texto: string;
          termo_versao: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          autorizado_em?: string;
          cnpj: string;
          dados_receita?: NonNullable<Json>;
          email: string;
          id?: string;
          nome: string;
          oportunidade_id?: string | null;
          org_id: string;
          razao_social: string;
          retirado_em?: string | null;
          situacao: string;
          telefone?: string | null;
          termo_texto: string;
          termo_versao: number;
          user_id: string;
        };
        Update: {
          autorizado_em?: string;
          cnpj?: string;
          dados_receita?: NonNullable<Json>;
          email?: string;
          id?: string;
          nome?: string;
          oportunidade_id?: string | null;
          org_id?: string;
          razao_social?: string;
          retirado_em?: string | null;
          situacao?: string;
          telefone?: string | null;
          termo_texto?: string;
          termo_versao?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pessoal_contatos_empresa_oportunidade_id_fkey";
            columns: ["oportunidade_id"];
            isOneToOne: false;
            referencedRelation: "crm_oportunidades";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pessoal_contatos_empresa_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      pessoal_convites: {
        Row: {
          cancelado_em: string | null;
          codigo_hash: string;
          criado_em: string;
          criado_por: string | null;
          expira_em: string;
          id: string;
          nome: string;
          org_id: string;
          permissao: string;
          usado_em: string | null;
          usado_por: string | null;
        };
        ComputedFields: never;
        Insert: {
          cancelado_em?: string | null;
          codigo_hash: string;
          criado_em?: string;
          criado_por?: string | null;
          expira_em?: string;
          id?: string;
          nome: string;
          org_id: string;
          permissao: string;
          usado_em?: string | null;
          usado_por?: string | null;
        };
        Update: {
          cancelado_em?: string | null;
          codigo_hash?: string;
          criado_em?: string;
          criado_por?: string | null;
          expira_em?: string;
          id?: string;
          nome?: string;
          org_id?: string;
          permissao?: string;
          usado_em?: string | null;
          usado_por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "pessoal_convites_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      pessoal_push_inscricoes: {
        Row: {
          aparelho: string | null;
          auth: string;
          criado_em: string;
          endpoint: string;
          falhas: number;
          id: string;
          p256dh: string;
          ultimo_envio: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          aparelho?: string | null;
          auth: string;
          criado_em?: string;
          endpoint: string;
          falhas?: number;
          id?: string;
          p256dh: string;
          ultimo_envio?: string | null;
          user_id: string;
        };
        Update: {
          aparelho?: string | null;
          auth?: string;
          criado_em?: string;
          endpoint?: string;
          falhas?: number;
          id?: string;
          p256dh?: string;
          ultimo_envio?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      pessoal_resumo_preferencias: {
        Row: {
          atualizado_em: string;
          celular: boolean;
          hora: number;
          ligado: boolean;
          org_id: string;
          ultimo_dia: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          celular?: boolean;
          hora?: number;
          ligado?: boolean;
          org_id: string;
          ultimo_dia?: string | null;
          user_id: string;
        };
        Update: {
          atualizado_em?: string;
          celular?: boolean;
          hora?: number;
          ligado?: boolean;
          org_id?: string;
          ultimo_dia?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pessoal_resumo_preferencias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_balancete_linhas: {
        Row: {
          analitica: boolean;
          balancete_id: string;
          classificacao: string;
          codigo: string | null;
          creditos: number;
          debitos: number;
          descricao: string;
          grupo: string | null;
          id: number;
          nivel: number;
          org_id: string;
          saldo_anterior: number;
          saldo_atual: number;
        };
        ComputedFields: never;
        Insert: {
          analitica?: boolean;
          balancete_id: string;
          classificacao: string;
          codigo?: string | null;
          creditos?: number;
          debitos?: number;
          descricao: string;
          grupo?: string | null;
          id?: never;
          nivel?: number;
          org_id: string;
          saldo_anterior?: number;
          saldo_atual?: number;
        };
        Update: {
          analitica?: boolean;
          balancete_id?: string;
          classificacao?: string;
          codigo?: string | null;
          creditos?: number;
          debitos?: number;
          descricao?: string;
          grupo?: string | null;
          id?: never;
          nivel?: number;
          org_id?: string;
          saldo_anterior?: number;
          saldo_atual?: number;
        };
        Relationships: [
          {
            foreignKeyName: "portal_balancete_linhas_balancete_id_fkey";
            columns: ["balancete_id"];
            isOneToOne: false;
            referencedRelation: "portal_balancetes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_balancetes: {
        Row: {
          alertas: NonNullable<Json>;
          arquivo_nome: string | null;
          cliente_id: string;
          comentario: string | null;
          competencia: string;
          conferencias: NonNullable<Json>;
          demonstracoes: Json | null;
          id: string;
          importado_em: string;
          importado_por: string | null;
          indices: NonNullable<Json>;
          org_id: string;
          periodo_fim: string | null;
          periodo_inicio: string | null;
          publicado_em: string | null;
          publicado_por: string | null;
          resumo: NonNullable<Json>;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          alertas?: NonNullable<Json>;
          arquivo_nome?: string | null;
          cliente_id: string;
          comentario?: string | null;
          competencia: string;
          conferencias?: NonNullable<Json>;
          demonstracoes?: Json | null;
          id?: string;
          importado_em?: string;
          importado_por?: string | null;
          indices?: NonNullable<Json>;
          org_id: string;
          periodo_fim?: string | null;
          periodo_inicio?: string | null;
          publicado_em?: string | null;
          publicado_por?: string | null;
          resumo?: NonNullable<Json>;
          status?: string;
        };
        Update: {
          alertas?: NonNullable<Json>;
          arquivo_nome?: string | null;
          cliente_id?: string;
          comentario?: string | null;
          competencia?: string;
          conferencias?: NonNullable<Json>;
          demonstracoes?: Json | null;
          id?: string;
          importado_em?: string;
          importado_por?: string | null;
          indices?: NonNullable<Json>;
          org_id?: string;
          periodo_fim?: string | null;
          periodo_inicio?: string | null;
          publicado_em?: string | null;
          publicado_por?: string | null;
          resumo?: NonNullable<Json>;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_balancetes_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_balancetes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_conversas: {
        Row: {
          aberto_por: string | null;
          assunto: string;
          atualizado_em: string;
          avaliacao: number | null;
          cliente_id: string;
          criado_em: string;
          id: string;
          org_id: string;
          prazo_resposta: string | null;
          processo_id: string | null;
          resolvida_em: string | null;
          respondida_em: string | null;
          responsavel_id: string | null;
          setor_id: string | null;
          status: string;
          tarefa_id: string | null;
          titulo: string;
        };
        ComputedFields: never;
        Insert: {
          aberto_por?: string | null;
          assunto: string;
          atualizado_em?: string;
          avaliacao?: number | null;
          cliente_id: string;
          criado_em?: string;
          id?: string;
          org_id: string;
          prazo_resposta?: string | null;
          processo_id?: string | null;
          resolvida_em?: string | null;
          respondida_em?: string | null;
          responsavel_id?: string | null;
          setor_id?: string | null;
          status?: string;
          tarefa_id?: string | null;
          titulo: string;
        };
        Update: {
          aberto_por?: string | null;
          assunto?: string;
          atualizado_em?: string;
          avaliacao?: number | null;
          cliente_id?: string;
          criado_em?: string;
          id?: string;
          org_id?: string;
          prazo_resposta?: string | null;
          processo_id?: string | null;
          resolvida_em?: string | null;
          respondida_em?: string | null;
          responsavel_id?: string | null;
          setor_id?: string | null;
          status?: string;
          tarefa_id?: string | null;
          titulo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_conversas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_conversas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_conversas_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_conversas_setor_id_fkey";
            columns: ["setor_id"];
            isOneToOne: false;
            referencedRelation: "setores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_conversas_setor_id_fkey";
            columns: ["setor_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_setores";
            referencedColumns: ["setor_id"];
          },
          {
            foreignKeyName: "portal_conversas_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "tarefas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_conversas_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_vencimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_convites: {
        Row: {
          cancelado_em: string | null;
          cancelado_motivo: string | null;
          cancelado_por: string | null;
          cliente_id: string;
          criado_em: string;
          email: string;
          nome: string | null;
          org_id: string;
          permissoes: string[];
        };
        ComputedFields: never;
        Insert: {
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          cliente_id: string;
          criado_em?: string;
          email: string;
          nome?: string | null;
          org_id: string;
          permissoes?: string[];
        };
        Update: {
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          cliente_id?: string;
          criado_em?: string;
          email?: string;
          nome?: string | null;
          org_id?: string;
          permissoes?: string[];
        };
        Relationships: [
          {
            foreignKeyName: "portal_convites_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_convites_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_mapa_contas: {
        Row: {
          classificacao: string;
          cliente_id: string | null;
          grupo: string;
          id: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          classificacao: string;
          cliente_id?: string | null;
          grupo: string;
          id?: string;
          org_id: string;
        };
        Update: {
          classificacao?: string;
          cliente_id?: string | null;
          grupo?: string;
          id?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_mapa_contas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_mapa_contas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_mapa_dfc: {
        Row: {
          classificacao: string;
          cliente_id: string | null;
          criado_em: string;
          criado_por: string | null;
          id: number;
          linha: string;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          classificacao: string;
          cliente_id?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: never;
          linha: string;
          org_id: string;
        };
        Update: {
          classificacao?: string;
          cliente_id?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: never;
          linha?: string;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_mapa_dfc_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_mapa_dfc_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_mensagens: {
        Row: {
          anexo_id: string | null;
          autor_id: string | null;
          autor_nome: string | null;
          autor_tipo: string;
          conversa_id: string;
          criado_em: string;
          id: string;
          interna: boolean;
          org_id: string;
          texto: string;
        };
        ComputedFields: never;
        Insert: {
          anexo_id?: string | null;
          autor_id?: string | null;
          autor_nome?: string | null;
          autor_tipo?: string;
          conversa_id: string;
          criado_em?: string;
          id?: string;
          interna?: boolean;
          org_id: string;
          texto?: string;
        };
        Update: {
          anexo_id?: string | null;
          autor_id?: string | null;
          autor_nome?: string | null;
          autor_tipo?: string;
          conversa_id?: string;
          criado_em?: string;
          id?: string;
          interna?: boolean;
          org_id?: string;
          texto?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_mensagens_anexo_id_fkey";
            columns: ["anexo_id"];
            isOneToOne: false;
            referencedRelation: "hub_arquivos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_mensagens_conversa_id_fkey";
            columns: ["conversa_id"];
            isOneToOne: false;
            referencedRelation: "portal_conversas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_mensagens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_pareceres: {
        Row: {
          balancete_id: string;
          cliente_id: string;
          contador_crc: string | null;
          contador_nome: string | null;
          criado_em: string;
          criado_por: string | null;
          id: string;
          org_id: string;
          publicado_em: string | null;
          status: string;
          texto: string;
          versao: number;
        };
        ComputedFields: never;
        Insert: {
          balancete_id: string;
          cliente_id: string;
          contador_crc?: string | null;
          contador_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          org_id: string;
          publicado_em?: string | null;
          status?: string;
          texto: string;
          versao?: number;
        };
        Update: {
          balancete_id?: string;
          cliente_id?: string;
          contador_crc?: string | null;
          contador_nome?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          id?: string;
          org_id?: string;
          publicado_em?: string | null;
          status?: string;
          texto?: string;
          versao?: number;
        };
        Relationships: [
          {
            foreignKeyName: "portal_pareceres_balancete_id_fkey";
            columns: ["balancete_id"];
            isOneToOne: false;
            referencedRelation: "portal_balancetes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_pareceres_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_pareceres_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      portal_usuarios: {
        Row: {
          ativo: boolean;
          cliente_id: string;
          criado_em: string;
          email: string;
          nome: string;
          org_id: string;
          permissoes: string[];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cliente_id: string;
          criado_em?: string;
          email: string;
          nome: string;
          org_id: string;
          permissoes?: string[];
          user_id: string;
        };
        Update: {
          ativo?: boolean;
          cliente_id?: string;
          criado_em?: string;
          email?: string;
          nome?: string;
          org_id?: string;
          permissoes?: string[];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portal_usuarios_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "portal_usuarios_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      setores: {
        Row: {
          ativo: boolean;
          cor: string;
          id: string;
          nome: string;
          ordem: number;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cor?: string;
          id?: string;
          nome: string;
          ordem?: number;
          org_id: string;
        };
        Update: {
          ativo?: boolean;
          cor?: string;
          id?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "setores_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_abertura_documentos: {
        Row: {
          arquivo_id: string;
          org_id: string;
          processo_id: string;
          socio_id: string | null;
          tipado_em: string;
          tipado_por: string | null;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          arquivo_id: string;
          org_id: string;
          processo_id: string;
          socio_id?: string | null;
          tipado_em?: string;
          tipado_por?: string | null;
          tipo: string;
        };
        Update: {
          arquivo_id?: string;
          org_id?: string;
          processo_id?: string;
          socio_id?: string | null;
          tipado_em?: string;
          tipado_por?: string | null;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soc_abertura_documentos_arquivo_id_fkey";
            columns: ["arquivo_id"];
            isOneToOne: true;
            referencedRelation: "hub_arquivos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_abertura_documentos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_abertura_documentos_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_abertura_documentos_socio_id_fkey";
            columns: ["socio_id"];
            isOneToOne: false;
            referencedRelation: "soc_abertura_socios";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_abertura_socios: {
        Row: {
          administrador: boolean;
          atualizado_em: string;
          bairro: string | null;
          celular: string | null;
          cep: string | null;
          complemento: string | null;
          criado_em: string;
          data_nascimento: string | null;
          documento: string | null;
          domiciliado_exterior: boolean;
          email: string | null;
          estado_civil: string | null;
          id: string;
          logradouro: string | null;
          municipio: string | null;
          nacionalidade: string | null;
          nome: string;
          numero: string | null;
          ordem: number;
          org_id: string;
          outras_empresas: string | null;
          percentual: number;
          processo_id: string;
          profissao: string | null;
          regime_bens: string | null;
          rg: string | null;
          rg_orgao: string | null;
          tipo: string;
          uf: string | null;
        };
        ComputedFields: never;
        Insert: {
          administrador?: boolean;
          atualizado_em?: string;
          bairro?: string | null;
          celular?: string | null;
          cep?: string | null;
          complemento?: string | null;
          criado_em?: string;
          data_nascimento?: string | null;
          documento?: string | null;
          domiciliado_exterior?: boolean;
          email?: string | null;
          estado_civil?: string | null;
          id?: string;
          logradouro?: string | null;
          municipio?: string | null;
          nacionalidade?: string | null;
          nome: string;
          numero?: string | null;
          ordem?: number;
          org_id: string;
          outras_empresas?: string | null;
          percentual?: number;
          processo_id: string;
          profissao?: string | null;
          regime_bens?: string | null;
          rg?: string | null;
          rg_orgao?: string | null;
          tipo?: string;
          uf?: string | null;
        };
        Update: {
          administrador?: boolean;
          atualizado_em?: string;
          bairro?: string | null;
          celular?: string | null;
          cep?: string | null;
          complemento?: string | null;
          criado_em?: string;
          data_nascimento?: string | null;
          documento?: string | null;
          domiciliado_exterior?: boolean;
          email?: string | null;
          estado_civil?: string | null;
          id?: string;
          logradouro?: string | null;
          municipio?: string | null;
          nacionalidade?: string | null;
          nome?: string;
          numero?: string | null;
          ordem?: number;
          org_id?: string;
          outras_empresas?: string | null;
          percentual?: number;
          processo_id?: string;
          profissao?: string | null;
          regime_bens?: string | null;
          rg?: string | null;
          rg_orgao?: string | null;
          tipo?: string;
          uf?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "soc_abertura_socios_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_abertura_socios_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_aberturas: {
        Row: {
          area_m2: number | null;
          atualizado_em: string;
          atualizado_por: string | null;
          bairro: string | null;
          capital_social: number | null;
          cep: string | null;
          cnae_principal: string | null;
          cnae_principal_descricao: string | null;
          cnaes_secundarios: NonNullable<Json>;
          complemento: string | null;
          contador_crc: string | null;
          contador_nome: string | null;
          email: string | null;
          imovel_situacao: string | null;
          inscricao_imobiliaria: string | null;
          integralizacao: string | null;
          integralizacao_forma: string | null;
          integralizacao_prazo: string | null;
          logradouro: string | null;
          municipio: string | null;
          municipio_ibge: string | null;
          natureza: string | null;
          nome_fantasia: string | null;
          numero: string | null;
          objeto_social: string | null;
          observacoes: string | null;
          org_id: string;
          porte: string | null;
          processo_id: string;
          razao_social: string | null;
          regime: string | null;
          telefone: string | null;
          uf: string | null;
          uso_endereco: string | null;
          valor_quota: number | null;
        };
        ComputedFields: never;
        Insert: {
          area_m2?: number | null;
          atualizado_em?: string;
          atualizado_por?: string | null;
          bairro?: string | null;
          capital_social?: number | null;
          cep?: string | null;
          cnae_principal?: string | null;
          cnae_principal_descricao?: string | null;
          cnaes_secundarios?: NonNullable<Json>;
          complemento?: string | null;
          contador_crc?: string | null;
          contador_nome?: string | null;
          email?: string | null;
          imovel_situacao?: string | null;
          inscricao_imobiliaria?: string | null;
          integralizacao?: string | null;
          integralizacao_forma?: string | null;
          integralizacao_prazo?: string | null;
          logradouro?: string | null;
          municipio?: string | null;
          municipio_ibge?: string | null;
          natureza?: string | null;
          nome_fantasia?: string | null;
          numero?: string | null;
          objeto_social?: string | null;
          observacoes?: string | null;
          org_id: string;
          porte?: string | null;
          processo_id: string;
          razao_social?: string | null;
          regime?: string | null;
          telefone?: string | null;
          uf?: string | null;
          uso_endereco?: string | null;
          valor_quota?: number | null;
        };
        Update: {
          area_m2?: number | null;
          atualizado_em?: string;
          atualizado_por?: string | null;
          bairro?: string | null;
          capital_social?: number | null;
          cep?: string | null;
          cnae_principal?: string | null;
          cnae_principal_descricao?: string | null;
          cnaes_secundarios?: NonNullable<Json>;
          complemento?: string | null;
          contador_crc?: string | null;
          contador_nome?: string | null;
          email?: string | null;
          imovel_situacao?: string | null;
          inscricao_imobiliaria?: string | null;
          integralizacao?: string | null;
          integralizacao_forma?: string | null;
          integralizacao_prazo?: string | null;
          logradouro?: string | null;
          municipio?: string | null;
          municipio_ibge?: string | null;
          natureza?: string | null;
          nome_fantasia?: string | null;
          numero?: string | null;
          objeto_social?: string | null;
          observacoes?: string | null;
          org_id?: string;
          porte?: string | null;
          processo_id?: string;
          razao_social?: string | null;
          regime?: string | null;
          telefone?: string | null;
          uf?: string | null;
          uso_endereco?: string | null;
          valor_quota?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "soc_aberturas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_aberturas_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: true;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_documentos: {
        Row: {
          arquivo_id: string;
          categoria: string;
          cliente_id: string;
          criado_em: string;
          criado_por: string | null;
          data_documento: string | null;
          descricao: string | null;
          id: string;
          org_id: string;
          processo_id: string | null;
          registro: string | null;
          retirado_em: string | null;
          retirado_motivo: string | null;
          retirado_por: string | null;
          substituido_em: string | null;
          substituido_por: string | null;
          vigente: boolean;
        };
        ComputedFields: never;
        Insert: {
          arquivo_id: string;
          categoria: string;
          cliente_id: string;
          criado_em?: string;
          criado_por?: string | null;
          data_documento?: string | null;
          descricao?: string | null;
          id?: string;
          org_id: string;
          processo_id?: string | null;
          registro?: string | null;
          retirado_em?: string | null;
          retirado_motivo?: string | null;
          retirado_por?: string | null;
          substituido_em?: string | null;
          substituido_por?: string | null;
          vigente?: boolean;
        };
        Update: {
          arquivo_id?: string;
          categoria?: string;
          cliente_id?: string;
          criado_em?: string;
          criado_por?: string | null;
          data_documento?: string | null;
          descricao?: string | null;
          id?: string;
          org_id?: string;
          processo_id?: string | null;
          registro?: string | null;
          retirado_em?: string | null;
          retirado_motivo?: string | null;
          retirado_por?: string | null;
          substituido_em?: string | null;
          substituido_por?: string | null;
          vigente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "soc_documentos_arquivo_id_fkey";
            columns: ["arquivo_id"];
            isOneToOne: true;
            referencedRelation: "hub_arquivos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_documentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_documentos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_documentos_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_documentos_substituido_por_fkey";
            columns: ["substituido_por"];
            isOneToOne: false;
            referencedRelation: "soc_documentos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_eventos: {
        Row: {
          em: string;
          id: number;
          org_id: string;
          processo_id: string;
          texto: string;
          tipo: string;
          user_id: string | null;
          visivel_cliente: boolean;
        };
        ComputedFields: never;
        Insert: {
          em?: string;
          id?: never;
          org_id: string;
          processo_id: string;
          texto: string;
          tipo: string;
          user_id?: string | null;
          visivel_cliente?: boolean;
        };
        Update: {
          em?: string;
          id?: never;
          org_id?: string;
          processo_id?: string;
          texto?: string;
          tipo?: string;
          user_id?: string | null;
          visivel_cliente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "soc_eventos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_eventos_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_exigencias: {
        Row: {
          criado_em: string;
          data: string;
          id: string;
          org_id: string;
          orgao: string;
          processo_id: string;
          reprotocolo_em: string | null;
          resposta: string | null;
          texto: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          data?: string;
          id?: string;
          org_id: string;
          orgao: string;
          processo_id: string;
          reprotocolo_em?: string | null;
          resposta?: string | null;
          texto: string;
        };
        Update: {
          criado_em?: string;
          data?: string;
          id?: string;
          org_id?: string;
          orgao?: string;
          processo_id?: string;
          reprotocolo_em?: string | null;
          resposta?: string | null;
          texto?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soc_exigencias_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_exigencias_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_fases: {
        Row: {
          codigo: string;
          fim_em: string | null;
          id: string;
          inicio_em: string | null;
          mudou_em: string;
          nome: string;
          ordem: number;
          org_id: string;
          prazo_dias: number | null;
          prazo_em: string | null;
          processo_id: string;
          responsavel_id: string | null;
          status: string;
          tarefa_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          codigo: string;
          fim_em?: string | null;
          id?: string;
          inicio_em?: string | null;
          mudou_em?: string;
          nome: string;
          ordem: number;
          org_id: string;
          prazo_dias?: number | null;
          prazo_em?: string | null;
          processo_id: string;
          responsavel_id?: string | null;
          status?: string;
          tarefa_id?: string | null;
        };
        Update: {
          codigo?: string;
          fim_em?: string | null;
          id?: string;
          inicio_em?: string | null;
          mudou_em?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
          prazo_dias?: number | null;
          prazo_em?: string | null;
          processo_id?: string;
          responsavel_id?: string | null;
          status?: string;
          tarefa_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "soc_fases_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_fases_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_fases_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "tarefas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_fases_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_vencimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_processos: {
        Row: {
          atualizado_em: string;
          cliente_id: string | null;
          cnpj: string | null;
          concluido_em: string | null;
          criado_em: string;
          criado_por: string | null;
          descricao: string | null;
          exigencias: number;
          fase_atual: number;
          futuro_cliente: string | null;
          id: string;
          numero: number;
          org_id: string;
          pedido_em: string;
          previsao_em: string | null;
          responsavel_id: string | null;
          status: string;
          tipo_id: string;
          uf: string | null;
          visivel_cliente: boolean;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cliente_id?: string | null;
          cnpj?: string | null;
          concluido_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          exigencias?: number;
          fase_atual?: number;
          futuro_cliente?: string | null;
          id?: string;
          numero: number;
          org_id: string;
          pedido_em?: string;
          previsao_em?: string | null;
          responsavel_id?: string | null;
          status?: string;
          tipo_id: string;
          uf?: string | null;
          visivel_cliente?: boolean;
        };
        Update: {
          atualizado_em?: string;
          cliente_id?: string | null;
          cnpj?: string | null;
          concluido_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          exigencias?: number;
          fase_atual?: number;
          futuro_cliente?: string | null;
          id?: string;
          numero?: number;
          org_id?: string;
          pedido_em?: string;
          previsao_em?: string | null;
          responsavel_id?: string | null;
          status?: string;
          tipo_id?: string;
          uf?: string | null;
          visivel_cliente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "soc_processos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_processos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_processos_tipo_id_fkey";
            columns: ["tipo_id"];
            isOneToOne: false;
            referencedRelation: "soc_tipos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_protocolos: {
        Row: {
          criado_em: string;
          data: string;
          id: string;
          link: string | null;
          numero: string;
          org_id: string;
          orgao: string;
          processo_id: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          data?: string;
          id?: string;
          link?: string | null;
          numero: string;
          org_id: string;
          orgao: string;
          processo_id: string;
        };
        Update: {
          criado_em?: string;
          data?: string;
          id?: string;
          link?: string | null;
          numero?: string;
          org_id?: string;
          orgao?: string;
          processo_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soc_protocolos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_protocolos_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_taxas: {
        Row: {
          criado_em: string;
          descricao: string;
          id: string;
          org_id: string;
          pago_em: string | null;
          pago_por: string | null;
          processo_id: string;
          valor: number | null;
          vencimento: string | null;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          descricao: string;
          id?: string;
          org_id: string;
          pago_em?: string | null;
          pago_por?: string | null;
          processo_id: string;
          valor?: number | null;
          vencimento?: string | null;
        };
        Update: {
          criado_em?: string;
          descricao?: string;
          id?: string;
          org_id?: string;
          pago_em?: string | null;
          pago_por?: string | null;
          processo_id?: string;
          valor?: number | null;
          vencimento?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "soc_taxas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "soc_taxas_processo_id_fkey";
            columns: ["processo_id"];
            isOneToOne: false;
            referencedRelation: "soc_processos";
            referencedColumns: ["id"];
          },
        ];
      };
      soc_tipos: {
        Row: {
          ativo: boolean;
          codigo: string;
          fases: NonNullable<Json>;
          id: string;
          nome: string;
          ordem: number;
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          codigo: string;
          fases: NonNullable<Json>;
          id?: string;
          nome: string;
          ordem?: number;
          org_id: string;
        };
        Update: {
          ativo?: boolean;
          codigo?: string;
          fases?: NonNullable<Json>;
          id?: string;
          nome?: string;
          ordem?: number;
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soc_tipos_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      tarefas: {
        Row: {
          atualizado_em: string;
          cancelada_por_inativacao: boolean;
          cancelado_em: string | null;
          cancelado_motivo: string | null;
          cancelado_por: string | null;
          cliente_id: string | null;
          competencia: string | null;
          concluida_em: string | null;
          criado_em: string;
          criado_por: string | null;
          descricao: string | null;
          hora: string | null;
          id: string;
          modelo_id: string | null;
          org_id: string;
          pendencia_cliente: string | null;
          prazo: string | null;
          prioridade: Database["public"]["Enums"]["prioridade"];
          responsavel_id: string | null;
          setor_id: string | null;
          status: Database["public"]["Enums"]["status_tarefa"];
          titulo: string;
          visivel_cliente: boolean | null;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          cancelada_por_inativacao?: boolean;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          cliente_id?: string | null;
          competencia?: string | null;
          concluida_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          hora?: string | null;
          id?: string;
          modelo_id?: string | null;
          org_id: string;
          pendencia_cliente?: string | null;
          prazo?: string | null;
          prioridade?: Database["public"]["Enums"]["prioridade"];
          responsavel_id?: string | null;
          setor_id?: string | null;
          status?: Database["public"]["Enums"]["status_tarefa"];
          titulo: string;
          visivel_cliente?: boolean | null;
        };
        Update: {
          atualizado_em?: string;
          cancelada_por_inativacao?: boolean;
          cancelado_em?: string | null;
          cancelado_motivo?: string | null;
          cancelado_por?: string | null;
          cliente_id?: string | null;
          competencia?: string | null;
          concluida_em?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          hora?: string | null;
          id?: string;
          modelo_id?: string | null;
          org_id?: string;
          pendencia_cliente?: string | null;
          prazo?: string | null;
          prioridade?: Database["public"]["Enums"]["prioridade"];
          responsavel_id?: string | null;
          setor_id?: string | null;
          status?: Database["public"]["Enums"]["status_tarefa"];
          titulo?: string;
          visivel_cliente?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "tarefas_org_id_cliente_id_fkey";
            columns: ["org_id", "cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "tarefas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarefas_org_id_modelo_id_fkey";
            columns: ["org_id", "modelo_id"];
            isOneToOne: false;
            referencedRelation: "modelos_recorrentes";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "tarefas_org_id_responsavel_id_fkey";
            columns: ["org_id", "responsavel_id"];
            isOneToOne: false;
            referencedRelation: "membros";
            referencedColumns: ["org_id", "user_id"];
          },
          {
            foreignKeyName: "tarefas_org_id_responsavel_id_fkey";
            columns: ["org_id", "responsavel_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_responsaveis";
            referencedColumns: ["org_id", "user_id"];
          },
          {
            foreignKeyName: "tarefas_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "setores";
            referencedColumns: ["org_id", "id"];
          },
          {
            foreignKeyName: "tarefas_org_id_setor_id_fkey";
            columns: ["org_id", "setor_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_setores";
            referencedColumns: ["org_id", "setor_id"];
          },
        ];
      };
      venc_itens: {
        Row: {
          avisos: number[];
          cliente_id: string | null;
          criado_em: string;
          criado_por: string | null;
          descricao: string | null;
          encerrado_em: string | null;
          encerrado_motivo: string | null;
          encerrado_por: string | null;
          id: string;
          observacao: string | null;
          org_id: string;
          responsavel_id: string | null;
          status: string;
          substituido_por: string | null;
          tarefa_id: string | null;
          tipo: string;
          vence_em: string;
          visivel_cliente: boolean;
        };
        ComputedFields: never;
        Insert: {
          avisos?: number[];
          cliente_id?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          encerrado_em?: string | null;
          encerrado_motivo?: string | null;
          encerrado_por?: string | null;
          id?: string;
          observacao?: string | null;
          org_id: string;
          responsavel_id?: string | null;
          status?: string;
          substituido_por?: string | null;
          tarefa_id?: string | null;
          tipo: string;
          vence_em: string;
          visivel_cliente?: boolean;
        };
        Update: {
          avisos?: number[];
          cliente_id?: string | null;
          criado_em?: string;
          criado_por?: string | null;
          descricao?: string | null;
          encerrado_em?: string | null;
          encerrado_motivo?: string | null;
          encerrado_por?: string | null;
          id?: string;
          observacao?: string | null;
          org_id?: string;
          responsavel_id?: string | null;
          status?: string;
          substituido_por?: string | null;
          tarefa_id?: string | null;
          tipo?: string;
          vence_em?: string;
          visivel_cliente?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "venc_itens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venc_itens_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venc_itens_substituido_por_fkey";
            columns: ["substituido_por"];
            isOneToOne: false;
            referencedRelation: "venc_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venc_itens_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "tarefas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venc_itens_tarefa_id_fkey";
            columns: ["tarefa_id"];
            isOneToOne: false;
            referencedRelation: "vw_painel_vencimentos";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      est_saldos: {
        Row: {
          cliente_id: string | null;
          item_id: string | null;
          local_id: string | null;
          saldo: number | null;
          ultimo_movimento: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "est_movimentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_movimentos_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "est_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "est_movimentos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "est_locais";
            referencedColumns: ["id"];
          },
        ];
      };
      vw_painel_kpis: {
        Row: {
          abertas: number | null;
          atrasadas: number | null;
          concluidas_hoje: number | null;
          concluidas_mes: number | null;
          em_andamento: number | null;
          org_id: string | null;
          pct_no_prazo_mes: number | null;
          proximos_7_dias: number | null;
          vencem_hoje: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "tarefas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      vw_painel_responsaveis: {
        Row: {
          abertas: number | null;
          atrasadas: number | null;
          concluidas_mes: number | null;
          nome: string | null;
          org_id: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "membros_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      vw_painel_setores: {
        Row: {
          abertas: number | null;
          atrasadas: number | null;
          concluidas_mes: number | null;
          cor: string | null;
          nome: string | null;
          ordem: number | null;
          org_id: string | null;
          setor_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "setores_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
      vw_painel_vencimentos: {
        Row: {
          cliente: string | null;
          cliente_curto: string | null;
          dias: number | null;
          id: string | null;
          org_id: string | null;
          prazo: string | null;
          prioridade: Database["public"]["Enums"]["prioridade"] | null;
          responsavel: string | null;
          setor: string | null;
          setor_cor: string | null;
          status: Database["public"]["Enums"]["status_tarefa"] | null;
          titulo: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "tarefas_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizacoes";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      adicionar_membro: {
        Args: {
          p_email: string;
          p_nome: string;
          p_org: string;
          p_papel?: Database["public"]["Enums"]["papel_membro"];
          p_setor?: string;
        };
        Returns: string;
      };
      agente_token_confere: { Args: { p_token: string }; Returns: boolean };
      auditoria_erp_pode: { Args: { p_org: string }; Returns: boolean };
      auditoria_regras_pode: {
        Args: { p_gravar: boolean; p_org: string };
        Returns: boolean;
      };
      bi_acesso_decidir: {
        Args: {
          p_aprovar: boolean;
          p_dias?: number;
          p_id: string;
          p_resposta?: string;
        };
        Returns: undefined;
      };
      bi_acesso_encerrar: {
        Args: { p_id: string; p_motivo?: string };
        Returns: undefined;
      };
      bi_acesso_pedir: {
        Args: { p_cliente: string; p_motivo: string };
        Returns: string;
      };
      bi_acessos_listar: {
        Args: Record<PropertyKey, never>;
        Returns: {
          cliente_id: string;
          decidido_em: string;
          empresa: string;
          eu: boolean;
          id: string;
          motivo: string;
          pedido_em: string;
          pessoa: string;
          posso_decidir: boolean;
          resposta: string;
          situacao: string;
          valido_ate: string;
        }[];
      };
      bi_carteira: {
        Args: { p_clientes: string[]; p_fim: string; p_inicio: string };
        Returns: {
          cliente_doc: string;
          cliente_id: string;
          cliente_nome: string;
          codigo_pedido: string;
          empresa: string;
          etapa: string;
          etapa_nome: string;
          faturado: boolean;
          faturamento: string;
          inclusao: string;
          itens: number;
          numero: string;
          numero_cliente: string;
          previsao: string;
          quantidade: number;
          valor: number;
        }[];
      };
      bi_centro_custo: {
        Args: {
          p_clientes: string[];
          p_eliminar?: boolean;
          p_fim: string;
          p_inicio: string;
          p_relatorio: string;
        };
        Returns: {
          centro: string;
          centro_nome: string;
          competencia: string;
          linha: string;
          valor: number;
        }[];
      };
      bi_classificacao_listar: {
        Args: { p_clientes: string[]; p_fim: string; p_inicio: string };
        Returns: {
          a_conferir: boolean;
          alterado_em: string;
          categoria_codigo: string;
          cliente_id: string;
          conta: string;
          conta_nome: string;
          descricao: string;
          empresa: string;
          excecao_id: string;
          lancamentos: number;
          observacao: string;
          origem: string;
          valor: number;
        }[];
      };
      bi_complementar_cancelar: {
        Args: { p_id: number; p_motivo: string };
        Returns: undefined;
      };
      bi_complementar_cancelar_lote: {
        Args: { p_lote: string; p_motivo: string };
        Returns: number;
      };
      bi_complementar_importar: {
        Args: { p_arquivo: string; p_linhas: Json; p_origem?: string };
        Returns: Json;
      };
      bi_empresas: {
        Args: Record<PropertyKey, never>;
        Returns: {
          cliente_id: string;
          cnpj: string;
          codigo_dominio: string;
          eliminar_intragrupo: boolean;
          grupo: string;
          grupo_id: string;
          liberado: boolean;
          nome: string;
          pedido_situacao: string;
          pode_aprovar: boolean;
          ultima_sync: string;
          valido_ate: string;
        }[];
      };
      bi_excecao_conferir: {
        Args: { p_clientes: string[]; p_id: string };
        Returns: undefined;
      };
      bi_excecao_excluir: {
        Args: { p_clientes: string[]; p_id: string; p_motivo: string };
        Returns: undefined;
      };
      bi_excecao_salvar: {
        Args: {
          p_categoria: string;
          p_cliente: string;
          p_clientes: string[];
          p_mesmo_nome?: boolean;
          p_observacao?: string;
          p_plano: string;
        };
        Returns: number;
      };
      bi_indicadores: {
        Args: {
          p_clientes: string[];
          p_eliminar?: boolean;
          p_fim: string;
          p_inicio: string;
        };
        Returns: Json;
      };
      bi_intragrupo: {
        Args: { p_clientes: string[]; p_fim: string; p_inicio: string };
        Returns: {
          categoria: string;
          contraparte: string;
          contraparte_id: string;
          data: string;
          documento: string;
          empresa: string;
          empresa_id: string;
          origem: string;
          pessoa: string;
          ref: string;
          tipo: string;
          valor: number;
        }[];
      };
      bi_orcado: {
        Args: {
          p_clientes: string[];
          p_fim: string;
          p_inicio: string;
          p_relatorio: string;
        };
        Returns: {
          codigo: string;
          competencia: string;
          natureza: string;
          nome: string;
          ordem: number;
          subtotal: boolean;
          valor: number;
        }[];
      };
      bi_orcamento_gravar: {
        Args: { p_arquivo?: string; p_linhas: Json };
        Returns: Json;
      };
      bi_origem: {
        Args: {
          p_clientes: string[];
          p_conta?: string;
          p_eliminar: boolean;
          p_fim: string;
          p_inicio: string;
          p_linha: string;
          p_mes?: string;
          p_relatorio: string;
        };
        Returns: {
          categoria: string;
          conta: string;
          data: string;
          doc: string;
          documento: string;
          empresa: string;
          origem: string;
          pessoa: string;
          valor: number;
        }[];
      };
      bi_projecao_excluir: { Args: { p_id: string }; Returns: undefined };
      bi_projecao_provisionar: {
        Args: { p_id: string; p_linhas: Json };
        Returns: Json;
      };
      bi_projecao_salvar: {
        Args: {
          p_ano_base: number;
          p_cliente: string;
          p_id: string;
          p_nome: string;
          p_premissas: Json;
        };
        Returns: string;
      };
      bi_registro_acessos: {
        Args: { p_dias?: number };
        Returns: {
          ate: string;
          consulta: string;
          de: string;
          em: string;
          empresas: string;
          pessoa: string;
        }[];
      };
      bi_relatorio: {
        Args: {
          p_clientes: string[];
          p_eliminar?: boolean;
          p_fim: string;
          p_inicio: string;
          p_relatorio: string;
        };
        Returns: {
          codigo: string;
          competencia: string;
          natureza: string;
          nome: string;
          ordem: number;
          subtotal: boolean;
          valor: number;
        }[];
      };
      bi_relatorio_contas: {
        Args: {
          p_clientes: string[];
          p_eliminar?: boolean;
          p_fim: string;
          p_inicio: string;
          p_relatorio: string;
        };
        Returns: {
          competencia: string;
          conta: string;
          linha: string;
          nome: string;
          ordem: number;
          valor: number;
        }[];
      };
      bi_saldos: {
        Args: { p_clientes: string[]; p_fim: string; p_inicio: string };
        Returns: {
          atualizado_em: string;
          conta_corrente: string;
          descricao: string;
          empresa: string;
          mes: string;
          saldo_anterior: number;
          saldo_final: number;
        }[];
      };
      cancelar_convite: {
        Args: { p_email: string; p_org: string };
        Returns: undefined;
      };
      cert_obter: {
        Args: { p_org: string };
        Returns: {
          emissor: string;
          pfx: string;
          senha: string;
          titular: string;
          valido_ate: string;
        }[];
      };
      cert_painel: {
        Args: { p_org: string };
        Returns: {
          cliente_id: string;
          documento: string;
          emissor: string;
          enviado_em: string;
          icp_brasil: boolean;
          origem: string;
          titular: string;
          valido_ate: string;
          valido_de: string;
        }[];
      };
      cert_remover: {
        Args: { p_org: string; p_user?: string };
        Returns: undefined;
      };
      cert_salvar: {
        Args: {
          p_info: Json;
          p_org: string;
          p_pfx: string;
          p_senha: string;
          p_user: string;
        };
        Returns: undefined;
      };
      convites_pendentes: {
        Args: { p_org: string };
        Returns: {
          criado_em: string;
          email: string;
          nome: string;
          papel: Database["public"]["Enums"]["papel_membro"];
          setor_id: string;
        }[];
      };
      criar_organizacao: {
        Args: { p_nome: string; p_nome_usuario: string; p_slug: string };
        Returns: string;
      };
      crm_arquivar: {
        Args: { p_arquivar?: boolean; p_ids: string[]; p_motivo: string };
        Returns: number;
      };
      crm_converter_cliente: { Args: { p_op: string }; Returns: string };
      crm_excluir: {
        Args: { p_ids: string[]; p_motivo: string };
        Returns: number;
      };
      crm_marcar_contrato: {
        Args: { p_contrato: string; p_converter?: boolean; p_status: string };
        Returns: undefined;
      };
      crm_prisma_registrar: { Args: { p: Json }; Returns: Json };
      crm_raiox_conferir: { Args: { p: Json }; Returns: Json };
      crm_receber_lead: { Args: { p: Json }; Returns: undefined };
      crm_registrar_atividade: {
        Args: {
          p_op: string;
          p_quando?: string;
          p_texto: string;
          p_tipo: string;
        };
        Returns: string;
      };
      crm_salvar_contrato: {
        Args: {
          p_modelo: string;
          p_op: string;
          p_texto: string;
          p_valores: Json;
        };
        Returns: Json;
      };
      est_definir_negativo: {
        Args: { p_cliente: string; p_permite: boolean };
        Returns: undefined;
      };
      est_estornar_movimento: {
        Args: { p_motivo: string; p_mov: number };
        Returns: undefined;
      };
      est_importar_itens: {
        Args: { p_cliente: string; p_itens: Json };
        Returns: Json;
      };
      est_inventario: { Args: { p: Json }; Returns: Json };
      est_movimentar: { Args: { p: Json }; Returns: Json };
      est_pedido_cancelar: {
        Args: { p_motivo: string; p_pedido: string };
        Returns: undefined;
      };
      est_pedido_confirmar: {
        Args: { p?: Json; p_pedido: string };
        Returns: Json;
      };
      est_pedido_faturar: {
        Args: { p_documento: string; p_pedido: string };
        Returns: undefined;
      };
      est_pedido_receber: {
        Args: { p?: Json; p_pedido: string };
        Returns: Json;
      };
      est_pedido_salvar: { Args: { p: Json }; Returns: Json };
      est_salvar_item: { Args: { p: Json }; Returns: string };
      fatura_boleto_preparar: { Args: { p_fatura: string }; Returns: Json };
      fatura_boleto_registrar: {
        Args: { p: Json; p_fatura: string; p_user: string };
        Returns: Json;
      };
      feriado_inativar: {
        Args: { p_feriado: string; p_motivo: string };
        Returns: undefined;
      };
      fin_baixar: {
        Args: {
          p_conta: string;
          p_data: string;
          p_desconto?: number;
          p_forma?: string;
          p_juros?: number;
          p_multa?: number;
          p_obs?: string;
          p_titulo: string;
          p_valor: number;
        };
        Returns: Json;
      };
      fin_cancelar_titulo: {
        Args: { p_motivo: string; p_titulo: string };
        Returns: undefined;
      };
      fin_conciliacao_dados: {
        Args: { p_ate: string; p_conta: string; p_de: string };
        Returns: Json;
      };
      fin_conciliacao_desfazer: {
        Args: { p_linha: number; p_motivo: string };
        Returns: Json;
      };
      fin_conciliar: { Args: { p: Json; p_linha: number }; Returns: Json };
      fin_conciliar_lancar: {
        Args: { p: Json; p_linha: number };
        Returns: Json;
      };
      fin_conciliar_transferir: {
        Args: { p_linha: number; p_obs?: string; p_outra_conta: string };
        Returns: Json;
      };
      fin_desfazer_lote: {
        Args: { p_lote: string; p_motivo: string };
        Returns: Json;
      };
      fin_envio_canal_estado: {
        Args: {
          p_canal: string;
          p_configurado: boolean;
          p_detalhe?: string;
          p_remetente?: string;
        };
        Returns: Json;
      };
      fin_envio_reenviar: {
        Args: { p_envio: number; p_motivo: string };
        Returns: Json;
      };
      fin_envio_reservar: { Args: { p_limite?: number }; Returns: Json };
      fin_envio_resultado: { Args: { p: Json; p_envio: number }; Returns: Json };
      fin_envio_situacao: { Args: { p_org: string }; Returns: Json };
      fin_envio_teste_registrar: {
        Args: { p_canal: string; p_destino: string; p_org: string };
        Returns: Json;
      };
      fin_envio_token_confere: { Args: { p_token: string }; Returns: boolean };
      fin_estornar_baixa: {
        Args: { p_baixa: number; p_motivo: string };
        Returns: Json;
      };
      fin_estornar_transferencia: {
        Args: { p_id: number; p_motivo: string };
        Returns: undefined;
      };
      fin_extrato_ignorar: {
        Args: { p_linha: number; p_motivo: string };
        Returns: Json;
      };
      fin_fatura_cancelar: {
        Args: { p_fatura: string; p_motivo: string };
        Returns: Json;
      };
      fin_fatura_gerar_agora: {
        Args: {
          p_competencia: string;
          p_contrato: string;
          p_motivo: string;
          p_vencimento?: string;
        };
        Returns: Json;
      };
      fin_importar_extrato: {
        Args: {
          p_arquivo: string;
          p_conta: string;
          p_fim: string;
          p_formato: string;
          p_inicio: string;
          p_linhas: Json;
          p_saldo_final: number;
        };
        Returns: Json;
      };
      fin_importar_plano: {
        Args: { p_arquivo: string; p_cliente: string; p_contas: Json };
        Returns: Json;
      };
      fin_indices_atualizar: { Args: { p_cliente: string }; Returns: Json };
      fin_lancar: { Args: { p: Json }; Returns: Json };
      fin_receita_sistemas: {
        Args: { p_cliente: string; p_mes?: string };
        Returns: Json;
      };
      fin_recorrente_anexo: {
        Args: { p_arquivo: string; p_contrato: string };
        Returns: undefined;
      };
      fin_recorrente_encerrar: {
        Args: { p_contrato: string; p_motivo: string };
        Returns: undefined;
      };
      fin_recorrente_opcoes: { Args: { p_cliente: string }; Returns: Json };
      fin_recorrente_proposta: { Args: { p_contrato: string }; Returns: Json };
      fin_recorrente_reajustar: {
        Args: {
          p_atualizar_abertas?: boolean;
          p_contrato: string;
          p_obs?: string;
          p_percentual: number;
        };
        Returns: Json;
      };
      fin_recorrente_reativar: {
        Args: { p_contrato: string; p_motivo: string };
        Returns: Json;
      };
      fin_recorrente_salvar: { Args: { p: Json }; Returns: Json };
      fin_recorrente_suspender: {
        Args: { p_contrato: string; p_motivo: string };
        Returns: undefined;
      };
      fin_sistema_salvar: { Args: { p: Json }; Returns: Json };
      fin_transferir: {
        Args: {
          p_data: string;
          p_destino: string;
          p_obs?: string;
          p_origem: string;
          p_valor: number;
        };
        Returns: number;
      };
      fis_captura_concluir: {
        Args: { p: Json; p_cliente: string; p_fonte: string };
        Returns: undefined;
      };
      fis_captura_reservar: {
        Args: { p_cliente?: string; p_limite?: number };
        Returns: {
          ambiente: string;
          ciencia_automatica: boolean;
          cliente_id: string;
          cnpj: string;
          fonte: string;
          org_id: string;
          uf: string;
          ult_nsu: number;
        }[];
      };
      fis_cert_obter: {
        Args: { p_cliente: string };
        Returns: {
          cnpj: string;
          pfx: string;
          senha: string;
          titular: string;
          valido_ate: string;
        }[];
      };
      fis_cert_remover: {
        Args: { p_cliente: string; p_user: string };
        Returns: undefined;
      };
      fis_cert_salvar: {
        Args: {
          p_cliente: string;
          p_info: Json;
          p_pfx: string;
          p_senha: string;
          p_user: string;
        };
        Returns: undefined;
      };
      fis_desfazer_lancamento: {
        Args: { p_motivo: string; p_nota: string };
        Returns: undefined;
      };
      fis_gravar_documento: { Args: { p: Json }; Returns: Json };
      fis_nbs_do_servico: { Args: { p_servico: string }; Returns: Json };
      fis_pedidos_da_nota: { Args: { p_nota: string }; Returns: Json };
      fis_pode: {
        Args: { p_cliente: string; p_nivel?: string };
        Returns: boolean;
      };
      fis_pode_certificado: { Args: { p_cliente: string }; Returns: boolean };
      fis_processar_nota: { Args: { p: Json }; Returns: Json };
      fis_registrar_evento: {
        Args: {
          p_cliente: string;
          p_evento: Json;
          p_por: string;
          p_xml: string;
        };
        Returns: number;
      };
      fis_registrar_upload: { Args: { p: Json }; Returns: Json };
      fis_regra_servico_salvar: { Args: { p: Json }; Returns: Json };
      fis_salvar_parametros: {
        Args: { p: Json; p_cliente: string };
        Returns: undefined;
      };
      fis_salvar_tipo_entrada: { Args: { p: Json }; Returns: string };
      fis_tabela_carregar: {
        Args: {
          p_fonte: string;
          p_linhas: Json;
          p_publicada: string;
          p_tabela: string;
          p_versao: string;
        };
        Returns: Json;
      };
      fis_tabela_conferida: {
        Args: { p_mensagem: string; p_tabela: string };
        Returns: undefined;
      };
      fis_tabela_versao: { Args: { p_tabela: string }; Returns: string };
      fis_tabelas_token_confere: { Args: { p_token: string }; Returns: boolean };
      fis_token_confere: { Args: { p_token: string }; Returns: boolean };
      gerar_competencia: {
        Args: { p_competencia: string; p_org: string };
        Returns: number;
      };
      hub_aplicar_perfil: {
        Args: { p_org: string; p_perfil: string; p_user: string };
        Returns: number;
      };
      hub_arquivo_retirar: {
        Args: { p_arquivo: string; p_motivo: string };
        Returns: undefined;
      };
      hub_cancelar_convite: {
        Args: { p_email: string; p_org: string };
        Returns: undefined;
      };
      hub_conta_existe: { Args: { p_email: string }; Returns: boolean };
      hub_conta_id: { Args: { p_email: string }; Returns: string };
      hub_convidar: {
        Args: {
          p_apps?: Json;
          p_email: string;
          p_nome: string;
          p_org: string;
          p_papel: Database["public"]["Enums"]["papel_membro"];
          p_perfil: string;
          p_setor: string;
        };
        Returns: string;
      };
      hub_definir_acesso: {
        Args: {
          p_app: string;
          p_expira?: string;
          p_org: string;
          p_papel: string;
          p_user: string;
        };
        Returns: undefined;
      };
      hub_definir_acessos: {
        Args: { p_apps: Json; p_org: string; p_user: string };
        Returns: number;
      };
      hub_definir_perfil: {
        Args: { p_org: string; p_perfil: string; p_user: string };
        Returns: undefined;
      };
      hub_editar_membro: {
        Args: {
          p_apps?: Json;
          p_ativo: boolean;
          p_nome: string;
          p_org: string;
          p_papel: Database["public"]["Enums"]["papel_membro"];
          p_perfil: string;
          p_setor: string;
          p_user: string;
        };
        Returns: undefined;
      };
      hub_inativar_perfil: {
        Args: { p_motivo: string; p_perfil: string };
        Returns: number;
      };
      hub_ledgra_definir: {
        Args: { p_modulos: string[]; p_org: string; p_user: string };
        Returns: number;
      };
      hub_ler_arquivo_temp: { Args: { p_chave: string }; Returns: string };
      hub_meus_apps: {
        Args: { p_org: string };
        Returns: {
          descricao: string;
          externo: boolean;
          icone: string;
          nome: string;
          ordem: number;
          papel: string;
          rota: string;
          slug: string;
          status: string;
        }[];
      };
      hub_pendencias_membro: {
        Args: { p_org: string; p_user: string };
        Returns: Json;
      };
      hub_pode_enviar_convite: { Args: { p_email: string }; Returns: boolean };
      hub_pode_senha_provisoria: { Args: { p_email: string }; Returns: boolean };
      hub_pode_ver_link_convite: { Args: { p_email: string }; Returns: boolean };
      hub_receber_arquivo_temp: {
        Args: { p_chave: string; p_dados: string };
        Returns: boolean;
      };
      hub_senha_provisoria_marcar: {
        Args: { p_user: string };
        Returns: undefined;
      };
      hub_senha_trocada: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      hub_situacao_contas: {
        Args: { p_org: string };
        Returns: {
          confirmado: boolean;
          ultimo_acesso: string;
          user_id: string;
        }[];
      };
      hub_transferir_trabalho: {
        Args: {
          p_carteira?: boolean;
          p_de: string;
          p_org: string;
          p_para: string;
        };
        Returns: Json;
      };
      importar_clientes: {
        Args: { p_atualizar?: boolean; p_linhas: Json; p_org: string };
        Returns: Json;
      };
      inativar_cliente: {
        Args: { p_cliente: string; p_data: string; p_motivo?: string };
        Returns: Json;
      };
      integracao_clientes_buscar: {
        Args: { p_busca: string };
        Returns: {
          cidade: string;
          cliente_desde: string;
          cnpj: string;
          codigo_dominio: string;
          id: string;
          nome_fantasia: string;
          razao_social: string;
          regime: string;
          segmento: string;
          uf: string;
        }[];
      };
      integracao_clientes_carteira: {
        Args: Record<PropertyKey, never>;
        Returns: {
          ativo: boolean;
          cidade: string;
          cnpj: string;
          id: string;
          nome_fantasia: string;
          razao_social: string;
          regime: string;
          segmento: string;
          uf: string;
        }[];
      };
      integracao_registrar: {
        Args: {
          p_acao: string;
          p_detalhe: string;
          p_ok: boolean;
          p_sistema: string;
        };
        Returns: undefined;
      };
      integracao_token_confere: {
        Args: { p_sistema: string; p_token: string };
        Returns: boolean;
      };
      integracao_token_girar: { Args: { p_sistema: string }; Returns: boolean };
      integracao_token_ler: { Args: { p_sistema: string }; Returns: string };
      ledgra_entrada_pode: { Args: { p_org: string }; Returns: boolean } | { Args: { p_modulo: string; p_org: string }; Returns: boolean };
      ledgra_meus_modulos: { Args: { p_org: string }; Returns: string[] };
      lic_assinatura_abrir: { Args: { p_token: string }; Returns: Json };
      lic_assinatura_aceitar: {
        Args: {
          p_concordo: boolean;
          p_cpf: string;
          p_nome: string;
          p_token: string;
        };
        Returns: Json;
      };
      lic_baixar_cobranca: {
        Args: {
          p_cobranca: string;
          p_data: string;
          p_desconto?: number;
          p_forma?: string;
          p_juros?: number;
          p_obs?: string;
        };
        Returns: Json;
      };
      lic_bloquear: {
        Args: { p_cliente: string; p_motivo: string };
        Returns: number;
      };
      lic_cancelar_cobranca: {
        Args: { p_cobranca: string; p_motivo: string };
        Returns: undefined;
      };
      lic_chave_gerar: {
        Args: { p_cliente: string; p_sistema: string };
        Returns: string;
      };
      lic_contrato_empresa_modulos_definir: {
        Args: { p_cliente: string; p_contrato: string; p_modulos: string[] };
        Returns: number;
      };
      lic_contrato_empresas_definir: {
        Args: { p_clientes: string[]; p_contrato: string };
        Returns: number;
      };
      lic_contrato_modelo_salvar: {
        Args: { p_org: string; p_texto: string };
        Returns: number;
      };
      lic_contrato_modulos: { Args: { p_contrato: string }; Returns: Json };
      lic_definir_parametros: {
        Args: { p_dias_sugerir_bloqueio: number; p_org: string };
        Returns: undefined;
      };
      lic_desbloquear: {
        Args: { p_cliente: string; p_motivo: string };
        Returns: undefined;
      };
      lic_desfazer_baixa: {
        Args: { p_cobranca: string; p_motivo: string };
        Returns: undefined;
      };
      lic_documento_anexar: {
        Args: { p_arquivo: string; p_doc: string };
        Returns: undefined;
      };
      lic_documento_assinatura_registrar: {
        Args: {
          p_arquivo?: string;
          p_data: string;
          p_doc: string;
          p_observacao?: string;
        };
        Returns: undefined;
      };
      lic_documento_cancelar: {
        Args: { p_doc: string; p_motivo: string };
        Returns: undefined;
      };
      lic_documento_emitir: {
        Args: {
          p_contrato: string;
          p_modelo_versao: number;
          p_modo: string;
          p_signatario: Json;
          p_texto: string;
        };
        Returns: Json;
      };
      lic_documento_link: { Args: { p_doc: string }; Returns: string };
      lic_empresas: {
        Args: { p_chave: string; p_cnpj: string; p_sistema: string };
        Returns: Json;
      };
      lic_encerrar_contrato: {
        Args: { p_contrato: string; p_data: string; p_motivo: string };
        Returns: number;
      };
      lic_gerar_cobrancas: {
        Args: { p_competencia: string; p_org: string };
        Returns: number;
      };
      lic_ledgra_chave_gerar: { Args: { p_cliente: string }; Returns: string };
      lic_ledgra_chave_revogar: {
        Args: { p_id: string; p_motivo: string };
        Returns: undefined;
      };
      lic_ledgra_conta_preparar: { Args: { p_contrato: string }; Returns: Json };
      lic_ledgra_validar: {
        Args: { p_chave: string; p_cnpj: string };
        Returns: Json;
      };
      lic_ledgra_vincular_cnpj: { Args: { p_cnpj: string }; Returns: Json };
      lic_reajustar_contrato: {
        Args: { p_contrato: string; p_obs?: string; p_percentual: number };
        Returns: number;
      };
      lic_salvar_contrato: { Args: { p: Json }; Returns: string };
      lic_salvar_plano: { Args: { p: Json }; Returns: string };
      lic_salvar_produto: { Args: { p: Json }; Returns: string };
      lic_sistema_salvar: { Args: { p: Json }; Returns: string };
      lic_uso_confirmar: {
        Args: {
          p_aceitar: boolean;
          p_competencia: string;
          p_contrato: string;
          p_motivo: string;
        };
        Returns: Json;
      };
      lic_uso_informar: {
        Args: {
          p_chave: string;
          p_cnpj: string;
          p_sistema: string;
          p_usuarios: number;
        };
        Returns: Json;
      };
      lic_validar: {
        Args: { p_chave: string; p_cnpj: string; p_sistema: string };
        Returns: Json;
      };
      lic_valores: { Args: { p_org: string }; Returns: Json };
      lic_vincular_cnpj: {
        Args: { p_cnpj: string; p_sistema: string };
        Returns: Json;
      };
      link_aplicar_evento: {
        Args: { p_dados: Json; p_evento: string; p_tipo: string };
        Returns: string;
      };
      link_pode_cadastrar: { Args: { p_org: string }; Returns: boolean };
      link_pode_emitir: { Args: { p_cobranca: string }; Returns: boolean };
      link_pode_ver_certificados: { Args: { p_org: string }; Returns: boolean };
      link_registrar_emissao: {
        Args: { p: Json; p_cobranca: string; p_user: string };
        Returns: undefined;
      };
      link_salvar_banco: { Args: { p: Json }; Returns: Json };
      link_salvar_config: {
        Args: { p: Json; p_org: string };
        Returns: undefined;
      };
      nfse_auto_pendentes: { Args: Record<PropertyKey, never>; Returns: Json };
      nfse_auto_registrar: {
        Args: { p_fatura: string; p_mensagem?: string; p_resultado: string };
        Returns: string;
      };
      nfse_nota_salvar: { Args: { p: Json }; Returns: Json };
      nfse_parametros_salvar: { Args: { p: Json }; Returns: Json };
      nfse_preparar: { Args: { p_fatura: string }; Returns: Json };
      nfse_registrar_resultado: {
        Args: { p: Json; p_emissao: string };
        Returns: Json;
      };
      nfse_relay_confere: { Args: { p_token: string }; Returns: boolean };
      nfse_relay_token: { Args: Record<PropertyKey, never>; Returns: string };
      nfse_reservar: {
        Args: { p_fatura: string; p_por?: string };
        Returns: Json;
      };
      nfse_saidas: {
        Args: { p_ate?: string; p_cliente: string; p_de?: string };
        Returns: Json;
      };
      nfse_token_confere: { Args: { p_token: string }; Returns: boolean };
      omie_pedir_sincronizacao: {
        Args: { p_cliente: string };
        Returns: undefined;
      };
      omie_token_confere: { Args: { p_token: string }; Returns: boolean };
      org_definir_empresa_gestao: {
        Args: { p_cliente: string; p_motivo?: string; p_org: string };
        Returns: string;
      };
      org_definir_exige_pin: {
        Args: { p_ligado: boolean; p_org: string };
        Returns: undefined;
      };
      org_papel_timbrado_salvar: {
        Args: { p: Json; p_org: string };
        Returns: Json;
      };
      pessoal_aceitar_convite: { Args: { p_codigo: string }; Returns: string };
      pessoal_aviso_token_confere: {
        Args: { p_token: string };
        Returns: boolean;
      };
      pessoal_cadastro_tentativa: {
        Args: { p_ip_hash: string };
        Returns: boolean;
      };
      pessoal_cancelar_convite: {
        Args: { p_convite: string };
        Returns: undefined;
      };
      pessoal_convidar: {
        Args: { p_nome: string; p_org: string; p_permissao: string };
        Returns: string;
      };
      pessoal_criar_familia: { Args: { p_nome: string }; Returns: string };
      pessoal_definir_permissao: {
        Args: { p_org: string; p_permissao: string; p_user: string };
        Returns: undefined;
      };
      pessoal_email_livre: { Args: { p_email: string }; Returns: boolean };
      pessoal_empresa_adiar: { Args: { p_org: string }; Returns: undefined };
      pessoal_empresa_situacao: { Args: { p_org: string }; Returns: Json };
      pessoal_excluir_conta_preparar: {
        Args: { p_confirmacao: string };
        Returns: Json;
      };
      pessoal_push_aparelhos: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      pessoal_push_inscrever: {
        Args: {
          p_aparelho?: string;
          p_auth: string;
          p_endpoint: string;
          p_p256dh: string;
        };
        Returns: undefined;
      };
      pessoal_push_remover: { Args: { p_endpoint: string }; Returns: undefined };
      pessoal_push_reservar: { Args: Record<PropertyKey, never>; Returns: Json };
      pessoal_push_resultado: {
        Args: { p_id: number; p_mortos?: string[]; p_ok: boolean };
        Returns: undefined;
      };
      pessoal_quero_contato: {
        Args: { p: Json; p_org: string };
        Returns: string;
      };
      pessoal_remover: {
        Args: { p_org: string; p_user: string };
        Returns: undefined;
      };
      pessoal_renomear: {
        Args: { p_nome: string; p_org: string };
        Returns: undefined;
      };
      pessoal_resumo_salvar: {
        Args: {
          p_celular: boolean;
          p_hora: number;
          p_ligado: boolean;
          p_org: string;
        };
        Returns: undefined;
      };
      pessoal_retirar_contato: {
        Args: { p_contato: string };
        Returns: undefined;
      };
      pessoal_vapid: {
        Args: { p_privada?: string; p_publica?: string };
        Returns: Json;
      };
      pessoal_voz_pode: { Args: { p_org: string }; Returns: string };
      pin_conferir: { Args: { p_org: string; p_pin: string }; Returns: Json };
      pin_definir: {
        Args: { p_org: string; p_pin_novo: string };
        Returns: Json;
      };
      pin_situacao: { Args: Record<PropertyKey, never>; Returns: Json };
      pin_trancar: { Args: Record<PropertyKey, never>; Returns: undefined };
      portal_abrir_conversa: {
        Args: {
          p_assunto: string;
          p_cliente: string;
          p_texto: string;
          p_titulo: string;
        };
        Returns: string;
      };
      portal_cancelar_convite: {
        Args: { p_cliente: string; p_email: string; p_motivo: string };
        Returns: undefined;
      };
      portal_conversa_para_tarefa: {
        Args: { p_conversa: string; p_prazo?: string };
        Returns: string;
      };
      portal_convidar: {
        Args: {
          p_cliente: string;
          p_email: string;
          p_nome: string;
          p_permissoes?: string[];
        };
        Returns: string;
      };
      portal_faturas_detalhe: { Args: { p_cliente: string }; Returns: Json };
      portal_gravar_balancete: {
        Args: {
          p_analise: Json;
          p_arquivo: string;
          p_cliente: string;
          p_competencia: string;
          p_linhas: Json;
          p_org: string;
          p_origem?: string;
        };
        Returns: string;
      };
      portal_licenca_situacao: { Args: { p_cliente: string }; Returns: Json };
      portal_minhas_empresas: {
        Args: Record<PropertyKey, never>;
        Returns: {
          cliente_id: string;
          cnpj: string;
          cor_destaque: string;
          cor_primaria: string;
          logo_url: string;
          nome_fantasia: string;
          org_id: string;
          org_nome: string;
          permissoes: string[];
          razao_social: string;
          regime: string;
          uf: string;
        }[];
      };
      portal_minhas_faturas: {
        Args: { p_cliente: string };
        Returns: {
          boleto_situacao: string;
          competencia: string;
          descricao: string;
          documento: string;
          emissao: string;
          id: string;
          nfse_numero: string;
          nfse_situacao: string;
          numero: string;
          situacao: string;
          valor: number;
          vencimento: string;
        }[];
      };
      portal_processos: {
        Args: { p_cliente: string };
        Returns: {
          concluido_em: string;
          descricao: string;
          eventos: Json;
          fase: string;
          fase_status: string;
          numero: number;
          pedido_em: string;
          previsao_em: string;
          processo_id: string;
          status: string;
          tipo: string;
        }[];
      };
      portal_publicar_balancete: {
        Args: { p_balancete: string; p_publicar?: boolean };
        Returns: undefined;
      };
      portal_publicar_parecer: {
        Args: { p_parecer: string };
        Returns: undefined;
      };
      portal_regravar_contas: {
        Args: { p_analise: Json; p_balancete: string; p_linhas: Json };
        Returns: undefined;
      };
      portal_rotinas: {
        Args: { p_cliente: string; p_competencia: string };
        Returns: {
          arquivos: Json;
          concluida_em: string;
          pendencia: string;
          prazo: string;
          setor: string;
          situacao: string;
          tarefa_id: string;
          titulo: string;
        }[];
      };
      prever_rotina: {
        Args: {
          p_grupos: string[];
          p_org: string;
          p_regimes: string[];
          p_segmentos: string[];
        };
        Returns: number;
      };
      reativar_cliente: { Args: { p_cliente: string }; Returns: Json };
      soc_abertura_documento_tipar: {
        Args: { p_arquivo: string; p_socio?: string; p_tipo: string };
        Returns: undefined;
      };
      soc_abertura_salvar: {
        Args: { p: Json; p_proc: string };
        Returns: undefined;
      };
      soc_abertura_socio_excluir: {
        Args: { p_socio: string };
        Returns: undefined;
      };
      soc_abertura_socio_salvar: {
        Args: { p: Json; p_proc: string; p_socio: string };
        Returns: string;
      };
      soc_abrir_processo: {
        Args: {
          p_cliente: string;
          p_cnpj: string;
          p_descricao: string;
          p_dispensar?: string[];
          p_futuro: string;
          p_org: string;
          p_previsao: string;
          p_responsavel: string;
          p_tipo: string;
          p_uf: string;
        };
        Returns: string;
      };
      soc_cancelar_processo: {
        Args: { p_motivo: string; p_proc: string };
        Returns: undefined;
      };
      soc_concluir_processo: { Args: { p_proc: string }; Returns: undefined };
      soc_documento_editar: {
        Args: {
          p_categoria: string;
          p_data: string;
          p_descricao: string;
          p_doc: string;
          p_registro: string;
          p_vigente: boolean;
        };
        Returns: undefined;
      };
      soc_documento_guardar: {
        Args: {
          p_arquivo: string;
          p_categoria: string;
          p_data?: string;
          p_descricao?: string;
          p_processo?: string;
          p_registro?: string;
          p_substitui?: string;
        };
        Returns: string;
      };
      soc_documento_retirar: {
        Args: { p_doc: string; p_motivo: string };
        Returns: undefined;
      };
      soc_mudar_fase: {
        Args: { p_fase: string; p_status: string };
        Returns: undefined;
      };
      soc_processo_editar: {
        Args: { p: Json; p_proc: string };
        Returns: undefined;
      };
      soc_processo_excluir: {
        Args: { p_motivo: string; p_proc: string };
        Returns: undefined;
      };
      soc_registrar_exigencia: {
        Args: { p_orgao: string; p_proc: string; p_texto: string };
        Returns: undefined;
      };
      soc_vincular_cliente: {
        Args: { p_cliente: string; p_proc: string };
        Returns: undefined;
      };
      tarefa_cancelar: {
        Args: { p_motivo: string; p_tarefa: string };
        Returns: undefined;
      };
      venc_encerrar: {
        Args: { p_item: string; p_motivo: string };
        Returns: undefined;
      };
      venc_renovar: {
        Args: { p_item: string; p_nova_data: string; p_obs?: string };
        Returns: string;
      };
    };
    Enums: {
      ajuste_vencimento: "antecipa" | "posterga" | "nenhum";
      papel_membro: "admin" | "gestor" | "analista" | "tv";
      prioridade: "baixa" | "media" | "alta" | "urgente";
      status_tarefa: "a_fazer" | "em_andamento" | "aguardando" | "concluida" | "cancelada";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      ajuste_vencimento: ["antecipa", "posterga", "nenhum"],
      papel_membro: ["admin", "gestor", "analista", "tv"],
      prioridade: ["baixa", "media", "alta", "urgente"],
      status_tarefa: ["a_fazer", "em_andamento", "aguardando", "concluida", "cancelada"],
    },
  },
} as const;
