import type { PythonChallengeSpec } from './types';

// Treinos da trilha 8 (projeto final). Usam o mesmo ficheiro da etapa 1,
// dados/bicicletas_viagens_sujas.csv. As verificações com correr_com(...) trocam o ficheiro
// por uma tabela pequena inventada: só passa quem calcula a partir dos dados.

const LOTE_RELATORIO =
  'pd.DataFrame({"viagem_id": ["V1", "V1", "V2", "V3"], "inicio": ["2025-03-14 08:05", "2025-03-14 08:05", "14/03/2025 09:00", "14-03-2025 9h05"], "fim": ["2025-03-14 08:20", "2025-03-14 08:20", "14/03/2025 09:00", "14-03-2025 9h15"], "estacao_partida": ["Estação Central", "Estação Central", "EST. RIBEIRA", "Estação Farol"], "estacao_chegada": ["Estação Farol", "Estação Farol", "Estação Farol", "estacao farol"], "duracao_min": [15, 15, 0, 10], "tipo_cliente": ["Anual", "Anual", None, "anual"], "valor_eur": ["0.00", "0.00", None, "1,50"]})';

const LOTE_ANALISE =
  'pd.DataFrame({"viagem_id": ["V1", "V2", "V3", "V3", "V4", "V5"], "inicio": ["2025-03-14 08:05", "2025-03-14 08:40", "2025-03-14 17:05", "2025-03-14 17:05", "2025-03-14 17:30", "14/03/2025 17:45"], "fim": ["2025-03-14 08:20", "2025-03-14 09:00", "2025-03-14 17:30", "2025-03-14 17:30", "2025-03-14 17:30", "14/03/2025 18:00"], "estacao_partida": ["Estação Farol", "Estação Farol", "Estação Central", "Estação Central", "Estação Central", "Estação Central"], "estacao_chegada": ["Estação Central", "Estação Central", "Estação Farol", "Estação Farol", "Estação Farol", "Estação Farol"], "duracao_min": [15, 20, 25, 25, 0, 15], "tipo_cliente": ["Anual", "Ocasional", "Anual", "Anual", "Anual", "Anual"], "valor_eur": ["0.00", "2.00", "0.00", "0.00", "0.00", "0.00"]})';

export const projetoPractice: Record<string, PythonChallengeSpec[]> = {
  'pf-01-limpeza-bicicletas': [
    {
      title: 'Relatório de qualidade (em 3 rondas)',
      description:
        'Antes de limpar dados/bicicletas_viagens_sujas.csv, faz a radiografia do estrago em 3 rondas curtas no dicionário relatorio: Ronda 1 (duplicadas por viagem_id e duracao_impossivel <= 0 ou > 1440), Ronda 2 (datas inicio com "/" ou com "h") e Ronda 3 (estacao_variante fora de estacoes_oficiais, tipo_vazio, tipo_variante fora de "Anual"/"Ocasional", valor_vazio e valor_virgula).',
      starterCode: `import pandas as pd

estacoes_oficiais = [
    "Estação Central", "Estação Jardim Botânico", "Estação Ribeira", "Estação Universidade",
    "Estação São Bento", "Estação do Mercado", "Estação Praça Nova", "Estação Farol",
    "Estação Parque Verde", "Estação Hospital", "Estação Avenida da Liberdade", "Estação Cais do Sodré",
]

viagens = pd.read_csv("dados/bicicletas_viagens_sujas.csv")

relatorio = {
    # --- Ronda 1: IDs e Durações ---
    "duplicadas": None,
    "duracao_impossivel": None,

    # --- Ronda 2: Datas Partidas ---
    "data_formato_dd_mm": None,
    "data_formato_h": None,

    # --- Ronda 3: Texto e Euros ---
    "estacao_variante": None,
    "tipo_vazio": None,
    "tipo_variante": None,
    "valor_vazio": None,
    "valor_virgula": None,
}
print(relatorio)`,
      solutionCode: `import pandas as pd

estacoes_oficiais = [
    "Estação Central", "Estação Jardim Botânico", "Estação Ribeira", "Estação Universidade",
    "Estação São Bento", "Estação do Mercado", "Estação Praça Nova", "Estação Farol",
    "Estação Parque Verde", "Estação Hospital", "Estação Avenida da Liberdade", "Estação Cais do Sodré",
]

viagens = pd.read_csv("dados/bicicletas_viagens_sujas.csv")

tipo = viagens["tipo_cliente"]
fora_da_lista = ~viagens["estacao_partida"].isin(estacoes_oficiais) | ~viagens["estacao_chegada"].isin(estacoes_oficiais)

relatorio = {
    "duplicadas": int(viagens["viagem_id"].duplicated().sum()),
    "duracao_impossivel": int(((viagens["duracao_min"] <= 0) | (viagens["duracao_min"] > 1440)).sum()),
    "data_formato_dd_mm": int(viagens["inicio"].str.contains("/").sum()),
    "data_formato_h": int(viagens["inicio"].str.contains("h").sum()),
    "estacao_variante": int(fora_da_lista.sum()),
    "tipo_vazio": int(tipo.isna().sum()),
    "tipo_variante": int((tipo.notna() & ~tipo.isin(["Anual", "Ocasional"])).sum()),
    "valor_vazio": int(viagens["valor_eur"].isna().sum()),
    "valor_virgula": int(viagens["valor_eur"].str.contains(",", na=False).sum()),
}
print(relatorio)`,
      checkpoints: [
        {
          title: 'Ronda 1: IDs e Durações',
          description: 'Mede linhas com viagem_id repetido e durações impossíveis (<= 0 ou > 1440 min).',
          checkIndices: [0],
        },
        {
          title: 'Ronda 2: Datas Partidas',
          description: 'Conta quantas datas de início usam "/" ou "h" fora do padrão ISO.',
          checkIndices: [1],
        },
        {
          title: 'Ronda 3: Texto e Euros',
          description: 'Audita estações fora da lista oficial, variantes/vazios de cliente e vírgulas nos valores.',
          checkIndices: [2, 3, 4],
        },
      ],
      hints: [
        'Em pandas, cada regra de qualidade vira uma série de True/False: chamar .sum() conta exatamente quantas linhas violam a regra.',
        'Ronda 1 usa .duplicated() e (<= 0) | (> 1440); Ronda 2 usa .str.contains(); Ronda 3 combina ~.isin(...), .isna(), .notna() e .str.contains(",", na=False).',
        'Exemplo para variantes sem contar vazios: int((tipo.notna() & ~tipo.isin(["Anual", "Ocasional"])).sum()); para estações: (~partida.isin(estacoes_oficiais) | ~chegada.isin(estacoes_oficiais)).sum().',
      ],
      successInsight:
        'Radiografia completa! Tal como no fecho de caixa da Mercearia, quantificar cada tipo de erro antes de limpar dá-te um recibo de auditoria à prova de perguntas em entrevista.',
      checks: [
        {
          label: 'Conta duplicadas e duracao_impossivel corretamente',
          expr: 'relatorio["duplicadas"] == 300 and relatorio["duracao_impossivel"] == 200',
          actualExpr: '(relatorio["duplicadas"], relatorio["duracao_impossivel"])',
          hint: 'Usa .duplicated().sum() em viagem_id e soma a máscara (duracao_min <= 0) | (duracao_min > 1440).',
        },
        {
          label: 'Conta datas fora do formato ISO ("/" e "h") corretamente',
          expr: 'relatorio["data_formato_dd_mm"] == 1600 and relatorio["data_formato_h"] == 1200',
          actualExpr: '(relatorio["data_formato_dd_mm"], relatorio["data_formato_h"])',
          hint: 'Usa .str.contains("/") e .str.contains("h") na coluna inicio.',
        },
        {
          label: 'Identifica corretamente as linhas com estacao_variante fora da lista oficial',
          expr: 'relatorio["estacao_variante"] == 2000',
          actualExpr: 'relatorio["estacao_variante"]',
          hint: 'Combina com | a negação (~.isin(estacoes_oficiais)) na estação de partida e na de chegada.',
        },
        {
          label: 'Audita corretamente vazios e variantes em tipo_cliente e valor_eur',
          expr: 'relatorio["tipo_vazio"] == 600 and relatorio["tipo_variante"] == 1600 and relatorio["valor_vazio"] == 500 and relatorio["valor_virgula"] == 800',
          actualExpr:
            '(relatorio["tipo_vazio"], relatorio["tipo_variante"], relatorio["valor_vazio"], relatorio["valor_virgula"])',
          hint: 'Usa .isna().sum() nos vazios, .notna() & ~.isin(...) nas variantes de tipo_cliente e .str.contains(",", na=False) em valor_eur.',
        },
        {
          label: 'O relatório funciona com outro lote',
          expr: `(lambda r: {k: int(v) for k, v in r["relatorio"].items()} == {"duplicadas": 1, "duracao_impossivel": 1, "data_formato_dd_mm": 1, "data_formato_h": 1, "estacao_variante": 2, "tipo_vazio": 1, "tipo_variante": 1, "valor_vazio": 1, "valor_virgula": 1})(correr_com(viagens=${LOTE_RELATORIO}))`,
          actualExpr: `correr_com(viagens=${LOTE_RELATORIO}).get("relatorio")`,
          hint: 'Conta tudo a partir de viagens, sem escrever os números à mão.',
        },
      ],
    },
    {
      title: 'Amostra de hora de ponta (Cloze guiado)',
      description:
        'Sem precisar da limpeza completa das estações e dos 3 formatos de data, responde já sobre a amostra limpa em formato ISO: completa o esqueleto para ficar só com viagem_id únicos, inicio ISO válido (errors="coerce"), estacao_partida oficial e duracao_min entre 1 e 1440. Depois calcula hora_de_ponta, viagens_hora_de_ponta e estacao_mais_usada.',
      starterCode: `import pandas as pd

estacoes_oficiais = [
    "Estação Central", "Estação Jardim Botânico", "Estação Ribeira", "Estação Universidade",
    "Estação São Bento", "Estação do Mercado", "Estação Praça Nova", "Estação Farol",
    "Estação Parque Verde", "Estação Hospital", "Estação Avenida da Liberdade", "Estação Cais do Sodré",
]

viagens = pd.read_csv("dados/bicicletas_viagens_sujas.csv")

# Passo 1: remove duplicados por viagem_id e converte inicio no formato "%Y-%m-%d %H:%M" (errors="coerce")
df = viagens.drop_duplicates(subset="viagem_id").copy()
df["inicio_dt"] = None  # completa com pd.to_datetime(...)

# Passo 2: filtra inicio_dt válido, estacao_partida oficial e duracao_min entre 1 e 1440
amostra = df

# Passo 3: conta partidas por hora (.dt.hour) e descobre hora de ponta + estação líder
hora_de_ponta = None
viagens_hora_de_ponta = None
estacao_mais_usada = None
print(hora_de_ponta, viagens_hora_de_ponta, estacao_mais_usada)`,
      solutionCode: `import pandas as pd

estacoes_oficiais = [
    "Estação Central", "Estação Jardim Botânico", "Estação Ribeira", "Estação Universidade",
    "Estação São Bento", "Estação do Mercado", "Estação Praça Nova", "Estação Farol",
    "Estação Parque Verde", "Estação Hospital", "Estação Avenida da Liberdade", "Estação Cais do Sodré",
]

viagens = pd.read_csv("dados/bicicletas_viagens_sujas.csv")

df = viagens.drop_duplicates(subset="viagem_id").copy()
df["inicio_dt"] = pd.to_datetime(df["inicio"], format="%Y-%m-%d %H:%M", errors="coerce")
amostra = df[
    df["inicio_dt"].notna()
    & df["estacao_partida"].isin(estacoes_oficiais)
    & (df["duracao_min"] > 0)
    & (df["duracao_min"] <= 1440)
]

por_hora = amostra["inicio_dt"].dt.hour.value_counts()
hora_de_ponta = int(por_hora.idxmax())
viagens_hora_de_ponta = int(por_hora.max())
estacao_mais_usada = str(amostra["estacao_partida"].value_counts().idxmax())
print("Hora de ponta:", hora_de_ponta, "com", viagens_hora_de_ponta, "viagens")
print("Estação mais usada:", estacao_mais_usada)`,
      hints: [
        'Usa errors="coerce" para transformar em NaT tudo o que não encaixa no formato ISO e depois filtra só as linhas válidas.',
        'Junta 4 condições com & em amostra: inicio_dt.notna(), estacao_partida.isin(estacoes_oficiais), duracao_min > 0 e duracao_min <= 1440.',
        'por_hora = amostra["inicio_dt"].dt.hour.value_counts(); hora_de_ponta = int(por_hora.idxmax()); viagens_hora_de_ponta = int(por_hora.max()); estacao_mais_usada = str(amostra["estacao_partida"].value_counts().idxmax()).',
      ],
      successInsight:
        'Com a hora de ponta e a estação líder apuradas numa amostra limpa, já consegues propor redistribuição de bicicletas antes mesmo de concluir o ETL completo!',
      checks: [
        {
          label: 'Calcula hora_de_ponta corretamente',
          expr: 'int(hora_de_ponta) == 8',
          actualExpr: 'hora_de_ponta',
          hint: 'Extrai a hora com .dt.hour, conta com .value_counts() e tira .idxmax().',
        },
        {
          label: 'Calcula viagens_hora_de_ponta na amostra ISO válida',
          expr: 'int(viagens_hora_de_ponta) == 1912',
          actualExpr: 'viagens_hora_de_ponta',
          hint: 'Confirma os 4 filtros: viagem_id únicos, datas ISO válidas, estações oficiais e duracao_min entre 1 e 1440.',
        },
        {
          label: 'Identifica estacao_mais_usada corretamente',
          expr: 'estacao_mais_usada == "Estação Central"',
          actualExpr: 'estacao_mais_usada',
          hint: 'Conta as partidas em amostra["estacao_partida"] com .value_counts() e usa .idxmax().',
        },
        {
          label: 'A análise funciona com outro lote',
          expr: `(lambda r: int(r["hora_de_ponta"]) == 8 and int(r["viagens_hora_de_ponta"]) == 2 and r["estacao_mais_usada"] == "Estação Farol")(correr_com(viagens=${LOTE_ANALISE}))`,
          actualExpr: `(lambda r: (r.get("hora_de_ponta"), r.get("viagens_hora_de_ponta"), r.get("estacao_mais_usada")))(correr_com(viagens=${LOTE_ANALISE}))`,
          hint: 'Usa o mesmo filtro sobre viagens sem escrever os resultados à mão.',
        },
      ],
    },
  ],
};
