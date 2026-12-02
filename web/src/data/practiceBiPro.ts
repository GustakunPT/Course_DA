import type { PythonChallengeSpec, SqlChallengeSpec } from './types';

// Treinos das trilhas Visualização & BI e Nível Profissional.

type Linhas = (string | number | null)[][];
const num = (v: unknown) => Number(v);
const perto = (a: unknown, b: number, tol = 0.011) => Math.abs(num(a) - b) < tol;
const ok = (passed: boolean, certo: string, errado: string) => ({ passed, message: passed ? certo : errado });
const linha = (rows: Linhas, chave: string | number) => rows.find((r) => String(r[0]) === String(chave));

export const biProPractice: Record<string, PythonChallengeSpec[]> = {
  'bi-03-curva-abc': [
    {
      title: 'Classificar todos os produtos em A, B e C',
      description:
        'Em vendas.csv, ordena a faturação por produto do maior para o menor e calcula a percentagem acumulada. Classe A: acumulado até 80%; B: até 95%; C: o resto. Guarda classes (série produto → letra), num_a, num_b e num_c.',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

# 🐛 Caça ao Bug: o código está a atribuir Classe A aos produtos de menor faturação. Corrige o erro!
por_produto = df.groupby("produto")["sub"].sum().sort_values(ascending=True)
acumulado = por_produto.cumsum() / por_produto.sum() * 100
classes = acumulado.apply(lambda x: "A" if x <= 80 else ("B" if x <= 95 else "C"))
num_a = int((classes == "A").sum())
num_b = int((classes == "B").sum())
num_c = int((classes == "C").sum())
print(classes)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

por_produto = df.groupby("produto")["sub"].sum().sort_values(ascending=False)
acumulado = por_produto.cumsum() / por_produto.sum() * 100
classes = acumulado.apply(lambda x: "A" if x <= 80 else ("B" if x <= 95 else "C"))
num_a = int((classes == "A").sum())
num_b = int((classes == "B").sum())
num_c = int((classes == "C").sum())
print(pd.DataFrame({"acumulado_pct": acumulado.round(1), "classe": classes}))`,
      hints: [
        'Na Curva ABC, os produtos têm de estar ordenados do maior para o menor contributo de faturação antes de acumular as percentagens.',
        'Confirma a direção da ordenação em .sort_values(...), mantendo o cálculo do acumulado e os limites de 80% e 95%.',
        'por_produto = df.groupby("produto")["sub"].sum().sort_values(ascending=False)',
      ],
      successInsight:
        'A Curva ABC mostra onde focar a reposição da Mercearia: proteger os poucos produtos Classe A assegura 80% da faturação.',
      checks: [
        {
          label: 'Classifica corretamente a contagem de produtos nas classes A, B e C',
          expr: 'num_a == 7 and num_b == 4 and num_c == 4',
          actualExpr: '(num_a, num_b, num_c)',
          hint: 'acumulado = por_produto.cumsum() / por_produto.sum() * 100 e depois classifica com os limites 80 e 95.',
        },
        {
          label: 'Classifica os extremos de faturação nas classes esperadas',
          expr: 'classes["Azeite"] == "A" and classes["Pão"] == "C"',
          actualExpr: '(classes["Azeite"], classes["Pão"]) if classes is not None else None',
          hint: 'classes é uma série com o produto no índice.',
        },
        {
          label: 'A classificação vem dos dados',
          expr: 'dict(correr_com(df=pd.DataFrame({"produto": ["X", "Y", "Z"], "quantidade": [1, 1, 1], "preco": [70.0, 20.0, 10.0]}))["classes"]) == {"X": "A", "Y": "B", "Z": "C"}',
          actualExpr:
            'correr_com(df=pd.DataFrame({"produto": ["X", "Y", "Z"], "quantidade": [1, 1, 1], "preco": [70.0, 20.0, 10.0]})).get("classes")',
          hint: 'Calcula o acumulado a partir de df, sem escrever as letras à mão.',
        },
      ],
    },
  ],
  'bi-06-storytelling': [
    {
      title: 'A maior subida e a maior queda',
      description:
        'Num relatório, "setembro foi o melhor mês" diz pouco; "março subiu 13% face a fevereiro" diz mais. Em vendas.csv, soma a faturação por mês, calcula a variação face ao mês anterior com .pct_change() * 100 e guarda mes_maior_subida, maior_subida_pct, mes_maior_queda e maior_queda_pct (2 casas).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

mes_maior_subida = None
maior_subida_pct = None
mes_maior_queda = None
maior_queda_pct = None
print(mes_maior_subida, maior_subida_pct, mes_maior_queda, maior_queda_pct)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

por_mes = vendas.groupby(vendas["data"].str.slice(0, 7))["sub"].sum()
variacao = por_mes.pct_change() * 100
mes_maior_subida = variacao.idxmax()
maior_subida_pct = round(float(variacao.max()), 2)
mes_maior_queda = variacao.idxmin()
maior_queda_pct = round(float(variacao.min()), 2)
print(variacao.round(1))`,
      hints: [
        'Agrupa primeiro a faturação por ano-mês em ordem cronológica e só depois mede a variação percentual de cada mês face ao anterior.',
        'Cria por_mes com .groupby(vendas["data"].str.slice(0, 7))["sub"].sum(), calcula variacao = por_mes.pct_change() * 100 e extrai extremos com idxmax/max e idxmin/min.',
        'mes_maior_subida = variacao.idxmax(); maior_subida_pct = round(float(variacao.max()), 2); mes_maior_queda = variacao.idxmin(); maior_queda_pct = round(float(variacao.min()), 2)',
      ],
      successInsight:
        'Destacar a maior aceleração e a maior travagem mensal transforma uma tabela de vendas numa história executiva acionável para a Mercearia.',
      checks: [
        {
          label: 'Identifica corretamente o mês e a percentagem da maior subida mensal',
          expr: 'mes_maior_subida == "2025-03" and abs(float(maior_subida_pct) - 13.05) < 0.01',
          actualExpr: '(mes_maior_subida, maior_subida_pct)',
          hint: 'variacao = por_mes.pct_change() * 100 e depois .idxmax() e .max().',
        },
        {
          label: 'Identifica corretamente o mês e a percentagem da maior queda mensal',
          expr: 'mes_maior_queda == "2025-02" and abs(float(maior_queda_pct) - (-10.33)) < 0.01',
          actualExpr: '(mes_maior_queda, maior_queda_pct)',
          hint: '.idxmin() e .min() da mesma série.',
        },
        {
          label: 'As variações vêm dos dados',
          expr: '(lambda r: r["mes_maior_subida"] == "2025-02" and abs(float(r["maior_queda_pct"]) - (-75.0)) < 0.01)(correr_com(vendas=pd.DataFrame({"data": ["2025-01-05", "2025-02-05", "2025-03-05"], "quantidade": [1, 1, 1], "preco": [10.0, 20.0, 5.0]})))',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"data": ["2025-01-05", "2025-02-05", "2025-03-05"], "quantidade": [1, 1, 1], "preco": [10.0, 20.0, 5.0]})).get("mes_maior_subida")',
          hint: 'Calcula a partir de vendas, sem escrever os meses à mão.',
        },
      ],
    },
  ],
  'bi-07-graficos-matplotlib': [
    {
      title: 'Linha da faturação mensal',
      description:
        'Para mostrar uma evolução no tempo usa-se uma linha. Desenha a faturação de cada mês de vendas.csv com ax.plot (marcadores com marker="o"), com o eixo vertical a começar no zero, um título com a conclusão e o rótulo do eixo vertical em euros.',
      starterCode: `import pandas as pd
import matplotlib.pyplot as plt

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

por_mes = None
fig, ax = plt.subplots(figsize=(7, 3.5))
# Desenha aqui a linha`,
      solutionCode: `import pandas as pd
import matplotlib.pyplot as plt

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

por_mes = vendas.groupby(vendas["data"].str.slice(5, 7))["sub"].sum()
fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(por_mes.index, por_mes.values, marker="o")
ax.set_ylim(bottom=0)
ax.set_title("Faturação estável ao longo de 2025, com pico em setembro")
ax.set_xlabel("Mês")
ax.set_ylabel("Faturação (€)")
fig.tight_layout()`,
      hints: [
        'Agrupa primeiro a faturação por mês, desenha a linha nos eixos ax, fixa a base do eixo vertical em zero e escreve um título que dê a conclusão.',
        'Usa vendas.groupby(vendas["data"].str.slice(5, 7))["sub"].sum(), depois ax.plot(..., marker="o"), ax.set_ylim(bottom=0), ax.set_title(...) e ax.set_ylabel(...).',
        'ax.plot(por_mes.index, por_mes.values, marker="o"); ax.set_ylim(bottom=0); ax.set_title("Faturação estável ao longo de 2025"); ax.set_ylabel("Faturação (€)")',
      ],
      successInsight:
        'Começar o eixo vertical no zero e colocar a conclusão no título permite à gestão ler a evolução anual da Mercearia sem distorções.',
      checks: [
        {
          label: 'Desenha uma linha com os 12 meses e valores corretos de faturação',
          expr: 'len(ax.get_lines()) >= 1 and len(ax.get_lines()[0].get_ydata()) == 12 and abs(max(ax.get_lines()[0].get_ydata()) - 2462.82) < 0.01',
          actualExpr: '[len(l.get_ydata()) for l in ax.get_lines()]',
          hint: 'Soma por mês e usa ax.plot(por_mes.index, por_mes.values, marker="o").',
        },
        {
          label: 'O eixo vertical começa no zero',
          expr: 'ax.get_ylim()[0] <= 0',
          actualExpr: 'ax.get_ylim()',
          hint: 'ax.set_ylim(bottom=0). Sem isso, pequenas diferenças parecem enormes.',
        },
        {
          label: 'Título com a conclusão e eixo vertical em €',
          expr: 'len(ax.get_title().strip()) >= 15 and "€" in ax.get_ylabel()',
          actualExpr: '(ax.get_title(), ax.get_ylabel())',
          hint: 'ax.set_title("...") com uma frase e ax.set_ylabel("Faturação (€)").',
        },
      ],
    },
  ],
  'bi-10-pratica-excel-powerbi': [
    {
      title: 'As fórmulas do Excel em pandas',
      description:
        'Reconcilia as fórmulas do Excel com pandas. soma_se_leite: =SOMA.SE.S(Subtotal; produto; "Leite"). faturacao_bebidas: categoria buscada com PROCX (em pandas: .map) e somada para Bebidas. contar_se_lisboa: =CONTAR.SE(Clientes[cidade]; "Lisboa").',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["Subtotal"] = vendas["quantidade"] * vendas["preco"]

soma_se_leite = None
faturacao_bebidas = None
contar_se_lisboa = None
print(soma_se_leite, faturacao_bebidas, contar_se_lisboa)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["Subtotal"] = vendas["quantidade"] * vendas["preco"]

# =SOMA.SE.S(Vendas[Subtotal]; Vendas[produto]; "Leite")
soma_se_leite = round(float(vendas.loc[vendas["produto"] == "Leite", "Subtotal"].sum()), 2)

# =PROCX([@produto_id]; Produtos[id]; Produtos[categoria]) e depois SOMA.SE.S
vendas["Categoria"] = vendas["produto_id"].map(produtos.set_index("id")["categoria"])
faturacao_bebidas = round(float(vendas.loc[vendas["Categoria"] == "Bebidas", "Subtotal"].sum()), 2)

# =CONTAR.SE(Clientes[cidade]; "Lisboa")
contar_se_lisboa = int((clientes["cidade"] == "Lisboa").sum())
print(soma_se_leite, faturacao_bebidas, contar_se_lisboa)`,
      hints: [
        'Cada fórmula de folha de cálculo tem um equivalente direto em pandas: filtro + soma para SOMA.SE.S, mapeamento por chave para PROCX e soma de booleanos para CONTAR.SE.',
        'Mapeia produto_id para categoria usando produtos.set_index("id")["categoria"] e aplica .loc[condicao, "Subtotal"].sum() com round(..., 2).',
        'vendas["Categoria"] = vendas["produto_id"].map(produtos.set_index("id")["categoria"]); soma_se_leite = round(float(vendas.loc[vendas["produto"] == "Leite", "Subtotal"].sum()), 2)',
      ],
      successInsight:
        'Reconciliar SOMA.SE.S, PROCX e CONTAR.SE entre Excel e pandas prova que as regras de negócio da Mercearia batem certo ao cêntimo.',
      checks: [
        {
          label: 'Calcula corretamente soma_se_leite e contar_se_lisboa',
          expr: 'abs(float(soma_se_leite) - 854.40) < 0.01 and int(contar_se_lisboa) == 26',
          actualExpr: '(soma_se_leite, contar_se_lisboa)',
          hint: 'vendas.loc[vendas["produto"] == "Leite", "Subtotal"].sum() e (clientes["cidade"] == "Lisboa").sum().',
        },
        {
          label: 'Cruza a categoria do catálogo e calcula corretamente faturacao_bebidas',
          expr: 'abs(float(faturacao_bebidas) - 1965.80) < 0.01',
          actualExpr: 'faturacao_bebidas',
          hint: 'vendas["produto_id"].map(produtos.set_index("id")["categoria"]) faz o mesmo que o PROCX.',
        },
        {
          label: 'O PROCX funciona com outro catálogo',
          expr: 'abs(float(correr_com(produtos=pd.DataFrame({"id": list(range(1, 16)), "categoria": ["Bebidas"] * 15}))["faturacao_bebidas"]) - 26902.89) < 0.01',
          actualExpr:
            'correr_com(produtos=pd.DataFrame({"id": list(range(1, 16)), "categoria": ["Bebidas"] * 15})).get("faturacao_bebidas")',
          hint: 'Busca a categoria a partir de produtos, sem escrever o total à mão.',
        },
      ],
    },
  ],
  'bi-20-excel-powerquery-limpeza': [
    {
      title: 'Reconciliar bruto vs líquido em pandas',
      description:
        'Confere o teu Power Query / Excel calculando em pandas, sobre dados/loja_online_pedidos.csv: bruto_total (todas as linhas), liquido_total (só estado == "Concluído"), diferenca_cancelada (bruto_total - liquido_total) e liquido_por_categoria (dicionário categoria -> soma líquida arredondada a 2 casas).',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]

# 🐛 Caça ao Bug: bruto_total e liquido_total estão iguais porque os cancelados não foram filtrados. Corrige!
bruto_total = round(float(df["valor"].sum()), 2)
liquido_total = round(float(df["valor"].sum()), 2)
diferenca_cancelada = round(bruto_total - liquido_total, 2)
liquido_por_categoria = df.groupby("categoria")["valor"].sum().round(2).to_dict()
print(bruto_total, liquido_total, diferenca_cancelada, liquido_por_categoria)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]

conc = df[df["estado"] == "Concluído"]
bruto_total = round(float(df["valor"].sum()), 2)
liquido_total = round(float(conc["valor"].sum()), 2)
diferenca_cancelada = round(bruto_total - liquido_total, 2)
liquido_por_categoria = conc.groupby("categoria")["valor"].sum().round(2).to_dict()
print(bruto_total, liquido_total, diferenca_cancelada, liquido_por_categoria)`,
      hints: [
        'O total bruto usa todas as encomendas, mas tanto o total líquido como o resumo por categoria devem considerar apenas pedidos concluídos.',
        'Cria primeiro um subconjunto conc com os registos onde estado == "Concluído" e usa-o em liquido_total e em liquido_por_categoria.',
        'conc = df[df["estado"] == "Concluído"]; liquido_total = round(float(conc["valor"].sum()), 2); liquido_por_categoria = conc.groupby("categoria")["valor"].sum().round(2).to_dict()',
      ],
      successInsight:
        'Separar faturação bruta da líquida impede a Loja Online de confundir pedidos cancelados com receita real em caixa.',
      checks: [
        {
          label: 'Reconcilia corretamente bruto_total, liquido_total e diferenca_cancelada',
          expr: 'abs(float(bruto_total) - 274466.03) < 0.05 and abs(float(liquido_total) - 246900.06) < 0.05 and abs(float(diferenca_cancelada) - 27565.97) < 0.05',
          actualExpr: '(bruto_total, liquido_total, diferenca_cancelada)',
          hint: 'Filtra df[df["estado"] == "Concluído"] para o líquido.',
        },
        {
          label: 'Calcula corretamente o dicionário liquido_por_categoria',
          expr: 'isinstance(liquido_por_categoria, dict) and abs(float(liquido_por_categoria["Eletrónica"]) - 92853.76) < 0.05 and abs(float(liquido_por_categoria["Escritório"]) - 60919.36) < 0.05',
          actualExpr: 'liquido_por_categoria',
          hint: 'conc.groupby("categoria")["valor"].sum().round(2).to_dict().',
        },
      ],
    },
  ],
  'bi-21-excel-dinamicas-procx': [
    {
      title: 'Pedido ambíguo: "Qual é a melhor região?"',
      description:
        'A direção faz uma pergunta ambígua sobre dados/loja_online_pedidos.csv: "Qual é a melhor região?". Antes de responder, define 3 critérios e calcula: regiao_maior_faturacao (soma de valor nos concluídos), regiao_maior_gasto_cliente (faturação concluída a dividir por cliente_id únicos) e regiao_menor_cancelamento (região com menor taxa de cancelamento em todos os pedidos).',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]

regiao_maior_faturacao = None
regiao_maior_gasto_cliente = None
regiao_menor_cancelamento = None
print(regiao_maior_faturacao, regiao_maior_gasto_cliente, regiao_menor_cancelamento)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]

conc = df[df["estado"] == "Concluído"]
por_reg = conc.groupby("regiao").agg(fat=("valor", "sum"), cli=("cliente_id", "nunique"))
por_reg["gasto_cli"] = por_reg["fat"] / por_reg["cli"]

regiao_maior_faturacao = str(por_reg["fat"].idxmax())
regiao_maior_gasto_cliente = str(por_reg["gasto_cli"].idxmax())
canc = df.assign(c=df["estado"] == "Cancelado").groupby("regiao")["c"].mean()
regiao_menor_cancelamento = str(canc.idxmin())
print(regiao_maior_faturacao, regiao_maior_gasto_cliente, regiao_menor_cancelamento)`,
      hints: [
        'Usa apenas os pedidos concluídos para faturação e gasto por cliente único, mas inclui todos os pedidos para medir a taxa de cancelamento por região.',
        'Agrupa conc por regiao com soma de valor e nunique de cliente_id para obter os dois máximos (.idxmax()); depois calcula a média de (estado == "Cancelado") por regiao e extrai o mínimo (.idxmin()).',
        'por_reg = conc.groupby("regiao").agg(fat=("valor", "sum"), cli=("cliente_id", "nunique")); regiao_maior_faturacao = str(por_reg["fat"].idxmax()); regiao_menor_cancelamento = str(df.assign(c=df["estado"] == "Cancelado").groupby("regiao")["c"].mean().idxmin())',
      ],
      successInsight:
        'Responder a "qual é a melhor região?" com três métricas distintas mostra à gestão da Loja Online que volume, valor por cliente e qualidade operacional contam histórias diferentes.',
      checks: [
        {
          label: 'Identifica corretamente a melhor região para cada um dos três critérios',
          expr: 'regiao_maior_faturacao == "Lisboa" and regiao_maior_gasto_cliente == "Centro" and regiao_menor_cancelamento == "Sul"',
          actualExpr: '(regiao_maior_faturacao, regiao_maior_gasto_cliente, regiao_menor_cancelamento)',
          hint: 'Usa .idxmax() para faturação total e gasto por cliente, e .idxmin() para a taxa de cancelamento.',
        },
      ],
    },
  ],
  'bi-22-powerbi-dax-relatorio': [
    {
      title: 'Medidas DAX de contexto em pandas',
      description:
        'Reproduz o painel do Power BI em pandas sobre dados/loja_online_pedidos.csv: calcula fat_jan, fat_fev, fat_mar (faturação líquida em 2025-01, 2025-02, 2025-03 arredondadas a 2 casas) e taxa_cancel_app_pct (taxa de cancelamento % no canal "App" no trimestre inteiro, 2 casas).',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]
df["mes"] = df["data"].str.slice(0, 7)

fat_jan = None
fat_fev = None
fat_mar = None
taxa_cancel_app_pct = None
print(fat_jan, fat_fev, fat_mar, taxa_cancel_app_pct)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/loja_online_pedidos.csv")
df["valor"] = df["quantidade"] * df["preco_unit"]
df["mes"] = df["data"].str.slice(0, 7)

conc = df[df["estado"] == "Concluído"]
por_mes = conc.groupby("mes")["valor"].sum().round(2)
fat_jan = float(por_mes["2025-01"])
fat_fev = float(por_mes["2025-02"])
fat_mar = float(por_mes["2025-03"])

app = df[df["canal"] == "App"]
taxa_cancel_app_pct = round(float((app["estado"] == "Cancelado").mean() * 100), 2)
print(fat_jan, fat_fev, fat_mar, taxa_cancel_app_pct)`,
      hints: [
        'Para a faturação líquida mensal filtra apenas pedidos concluídos; para a taxa de cancelamento da App usa todos os pedidos do canal App.',
        'Agrupa conc por mes somando valor para preencher fat_jan, fat_fev e fat_mar; em df[df["canal"] == "App"], calcula a média de (estado == "Cancelado") * 100.',
        'por_mes = df[df["estado"] == "Concluído"].groupby("mes")["valor"].sum().round(2); app = df[df["canal"] == "App"]; taxa_cancel_app_pct = round(float((app["estado"] == "Cancelado").mean() * 100), 2)',
      ],
      successInsight:
        'Reproduzir em pandas os KPIs mensais e a taxa de cancelamento da App valida as medidas DAX antes de partilhar o relatório da Loja Online.',
      checks: [
        {
          label: 'Calcula corretamente a faturação líquida de janeiro, fevereiro e março',
          expr: 'abs(float(fat_jan) - 85277.82) < 0.05 and abs(float(fat_fev) - 88492.11) < 0.05 and abs(float(fat_mar) - 73130.13) < 0.05',
          actualExpr: '(fat_jan, fat_fev, fat_mar)',
          hint: 'Agrupa os pedidos Concluído por mes e soma valor.',
        },
        {
          label: 'Calcula corretamente taxa_cancel_app_pct no trimestre',
          expr: 'abs(float(taxa_cancel_app_pct) - 17.49) < 0.05',
          actualExpr: 'taxa_cancel_app_pct',
          hint: 'Filtra canal == "App" e calcula a média de (estado == "Cancelado") * 100.',
        },
      ],
    },
  ],
  'pro-01-pipeline-etl': [
    {
      title: 'Camada Gold: um agregado reconciliado',
      description:
        'A partir da camada Silver (vendas.csv, já limpa), cria a camada Gold: gold = faturação por mês (soma de quantidade × preco, 2 casas). Guarda total_gold e reconciliado (True se a soma da Gold bater com a soma da Silver ao cêntimo).',
      starterCode: `import pandas as pd

silver = pd.read_csv("dados/vendas.csv")

gold = None
total_gold = None
reconciliado = None
print(gold)`,
      solutionCode: `import pandas as pd

silver = pd.read_csv("dados/vendas.csv")
silver["sub"] = silver["quantidade"] * silver["preco"]

gold = silver.groupby(silver["data"].str.slice(0, 7))["sub"].sum().round(2)
total_gold = round(float(gold.sum()), 2)
reconciliado = abs(total_gold - silver["sub"].sum()) < 0.01
print(gold)
print("Total Gold:", total_gold, "| reconciliado:", reconciliado)`,
      hints: [
        'Calcula o subtotal linha a linha na Silver, agrega por ano-mês para criar a Gold e verifica se o total da Gold coincide com o total da Silver com tolerância de 1 cêntimo.',
        'Cria silver["sub"], agrupa por silver["data"].str.slice(0, 7), soma e arredonda para gold, depois compara abs(total_gold - silver["sub"].sum()) < 0.01.',
        'gold = silver.groupby(silver["data"].str.slice(0, 7))["sub"].sum().round(2); total_gold = round(float(gold.sum()), 2); reconciliado = abs(total_gold - silver["sub"].sum()) < 0.01',
      ],
      successInsight:
        'Reconciliar a camada Gold contra a Silver assegura que o pipeline ETL da Mercearia não perde nem duplica um único cêntimo.',
      checks: [
        {
          label: 'Constrói gold com os 12 meses e total_gold reconciliado',
          expr: 'len(gold) == 12 and abs(float(total_gold) - 26902.89) < 0.01',
          actualExpr: '(len(gold) if gold is not None else None, total_gold)',
          hint: 'silver.groupby(silver["data"].str.slice(0, 7))["sub"].sum().round(2).',
        },
        {
          label: 'A reconciliação é calculada e detecta diferenças',
          expr: 'bool(reconciliado) is True and len(correr_com(silver=pd.DataFrame({"data": ["2025-01-01", "2025-02-01"], "quantidade": [1, 2], "preco": [1.0, 1.5]}))["gold"]) == 2',
          actualExpr: 'reconciliado',
          hint: 'reconciliado = abs(total_gold - silver["sub"].sum()) < 0.01.',
        },
      ],
    },
  ],
  'pro-02-data-quality-tests': [
    {
      title: 'Contrato de dados para clientes',
      description:
        'Escreve 3 testes de qualidade para clientes.csv: ids_unicos (a coluna id não tem repetidos), cidades_validas (todas as cidades estão em cidades_permitidas) e nomes_limpos (nenhum nome tem espaços no início ou no fim).',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")
cidades_permitidas = ["Lisboa", "Porto", "Gaia", "Matosinhos", "Braga", "Maia"]

# 🐛 Caça ao Bug: os 3 testes dão True nos dados reais, mas deixam passar dados corrompidos! Corrige-os.
ids_unicos = True
cidades_validas = bool(clientes["cidade"].isin(cidades_permitidas).any())
nomes_limpos = bool((clientes["nome"] == clientes["nome"].str.strip()).any())
print(ids_unicos, cidades_validas, nomes_limpos)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")
cidades_permitidas = ["Lisboa", "Porto", "Gaia", "Matosinhos", "Braga", "Maia"]

ids_unicos = bool(clientes["id"].is_unique)
cidades_validas = bool(clientes["cidade"].isin(cidades_permitidas).all())
nomes_limpos = bool((clientes["nome"] == clientes["nome"].str.strip()).all())
print(ids_unicos, cidades_validas, nomes_limpos)`,
      hints: [
        'Um teste de contrato só protege o pipeline se validar TODAS as linhas dinamicamente — um True fixo ou .any() deixa passar linhas inválidas.',
        'Verifica unicidade na coluna id com .is_unique e garante que todas as linhas cumprem a regra usando .all() em vez de .any().',
        'ids_unicos = bool(clientes["id"].is_unique); cidades_validas = bool(clientes["cidade"].isin(cidades_permitidas).all()); nomes_limpos = bool((clientes["nome"] == clientes["nome"].str.strip()).all())',
      ],
      successInsight:
        'Contratos de dados rigorosos bloqueiam IDs duplicados, cidades fora da lista e espaços invisíveis antes de contaminarem os relatórios da Mercearia.',
      checks: [
        {
          label: 'Os dados reais passam nos 3 testes',
          expr: 'ids_unicos is True and cidades_validas is True and nomes_limpos is True',
          actualExpr: '(ids_unicos, cidades_validas, nomes_limpos)',
          hint: 'is_unique, .isin(...).all() e comparar o nome com .str.strip().',
        },
        {
          label: 'Os testes falham com dados errados',
          expr: '(lambda r: r["ids_unicos"] is False and r["cidades_validas"] is False and r["nomes_limpos"] is False)(correr_com(clientes=pd.DataFrame({"id": [1, 1], "nome": [" Ana", "Rui"], "cidade": ["Faro", "Porto"]})))',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"id": [1, 1], "nome": [" Ana", "Rui"], "cidade": ["Faro", "Porto"]}))',
          hint: 'Um teste que diz sempre True não protege nada: calcula cada resultado a partir da tabela.',
        },
      ],
    },
  ],
  'pro-06-caso-executivo': [
    {
      title: 'Há Pareto nos clientes?',
      description:
        'A direção acha que 20% dos clientes fazem 80% da faturação. Em vendas.csv, soma a faturação por cliente, ordena do maior para o menor e guarda num_top (20% dos clientes, arredondado para baixo com int), quota_top20_pct (2 casas), cliente_top (id do maior cliente) e pareto_nos_clientes (True se a quota for de pelo menos 80%).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

# 🐛 Caça ao Bug: o código conclui que há Pareto, mas está a contar 20% das linhas de venda em vez de clientes!
por_cliente = vendas.groupby("cliente_id")["sub"].sum().sort_values(ascending=False)
num_top = int(len(vendas) * 0.2)
quota_top20_pct = round(float(por_cliente.iloc[:num_top].sum() / por_cliente.sum() * 100), 2)
cliente_top = int(por_cliente.index[0])
pareto_nos_clientes = quota_top20_pct >= 80
print(num_top, quota_top20_pct, cliente_top, pareto_nos_clientes)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

por_cliente = vendas.groupby("cliente_id")["sub"].sum().sort_values(ascending=False)
num_top = int(len(por_cliente) * 0.2)
quota_top20_pct = round(float(por_cliente.iloc[:num_top].sum() / por_cliente.sum() * 100), 2)
cliente_top = int(por_cliente.index[0])
pareto_nos_clientes = quota_top20_pct >= 80
print(f"Os {num_top} maiores clientes fazem {quota_top20_pct}% da faturação")`,
      hints: [
        'Confirma o grão da conta: 20% dos clientes deve ser calculado sobre o número de clientes distintos, não sobre o total de linhas de venda.',
        'Olha para a linha onde calculas num_top e troca o comprimento da tabela de vendas pelo comprimento da série agrupada por cliente.',
        'num_top = int(len(por_cliente) * 0.2)',
      ],
      successInsight:
        'Testar hipóteses da direção com dados reais mostra que a receita da Mercearia está distribuída pelos clientes, evitando campanhas focadas no grupo errado.',
      checks: [
        {
          label: 'Calcula corretamente num_top e quota_top20_pct',
          expr: 'int(num_top) == 24 and abs(float(quota_top20_pct) - 28.70) < 0.01',
          actualExpr: '(num_top, quota_top20_pct)',
          hint: 'num_top = int(len(por_cliente) * 0.2) e soma os primeiros num_top da série ordenada.',
        },
        {
          label: 'Identifica corretamente cliente_top e avalia pareto_nos_clientes',
          expr: 'int(cliente_top) == 27 and bool(pareto_nos_clientes) is False',
          actualExpr: '(cliente_top, pareto_nos_clientes)',
          hint: 'A faturação está espalhada pelos clientes: a regra 80/20 vale para produtos (Curva ABC), não aqui.',
        },
        {
          label: 'A decisão vem dos dados',
          expr: 'bool(correr_com(vendas=pd.DataFrame({"cliente_id": [1, 2, 3, 4, 5], "quantidade": [1, 1, 1, 1, 1], "preco": [80.0, 5.0, 5.0, 5.0, 5.0]}))["pareto_nos_clientes"]) is True',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"cliente_id": [1, 2, 3, 4, 5], "quantidade": [1, 1, 1, 1, 1], "preco": [80.0, 5.0, 5.0, 5.0, 5.0]})).get("quota_top20_pct")',
          hint: 'pareto_nos_clientes = quota_top20_pct >= 80.',
        },
      ],
    },
  ],
  'pro-07-json-exceptions': [
    {
      title: 'Registos com campos em falta (KeyError)',
      description:
        'O ficheiro de devoluções chega com registos incompletos. Percorre json.loads(devolucoes_json): soma as unidades em total_unidades e conta em registos_incompletos os que não têm "artigo" ou "unidades" (apanha o KeyError).',
      starterCode: `import json

devolucoes_json = '[{"artigo": "Pão", "unidades": 2}, {"artigo": "Leite"}, {"unidades": 3}, {"artigo": "Café", "unidades": 1}]'

total_unidades = 0
registos_incompletos = 0
# Percorre os registos aqui

print(total_unidades, registos_incompletos)`,
      solutionCode: `import json

devolucoes_json = '[{"artigo": "Pão", "unidades": 2}, {"artigo": "Leite"}, {"unidades": 3}, {"artigo": "Café", "unidades": 1}]'

total_unidades = 0
registos_incompletos = 0
for registo in json.loads(devolucoes_json):
    try:
        artigo = registo["artigo"]
        total_unidades += registo["unidades"]
    except KeyError:
        registos_incompletos += 1

print(total_unidades, registos_incompletos)`,
      hints: [
        'Converte o texto JSON numa lista de dicionários e protege o acesso às duas chaves obrigatórias com tratamento de exceções.',
        'Percorre json.loads(devolucoes_json); dentro do bloco try acede primeiro a "artigo" e depois soma "unidades", e no except KeyError incrementa registos_incompletos.',
        'for registo in json.loads(devolucoes_json):\n    try:\n        artigo = registo["artigo"]\n        total_unidades += registo["unidades"]\n    except KeyError:\n        registos_incompletos += 1',
      ],
      successInsight:
        'Capturar KeyError mantém o pipeline de devoluções da Mercearia resiliente e contabiliza exatamente quantos registos precisam de correção na origem.',
      checks: [
        {
          label: 'Calcula corretamente total_unidades e registos_incompletos',
          expr: 'total_unidades == 3 and registos_incompletos == 2',
          actualExpr: '(total_unidades, registos_incompletos)',
          hint: 'Lê registo["artigo"] e registo["unidades"] dentro do try; except KeyError conta o registo.',
        },
        {
          label: 'Funciona com outro ficheiro',
          expr: '(lambda r: r["total_unidades"] == 5 and r["registos_incompletos"] == 0)(correr_com(devolucoes_json=\'[{"artigo": "A", "unidades": 5}]\'))',
          actualExpr: 'correr_com(devolucoes_json=\'[{"artigo": "A", "unidades": 5}]\').get("total_unidades")',
          hint: 'Percorre json.loads(devolucoes_json), sem escrever os números à mão.',
        },
      ],
    },
  ],
  'pro-08-python-sqlite-dbapi': [
    {
      title: 'Uma função com consulta parametrizada',
      description:
        'Escreve faturacao_produto(produto), que corre na ligação con a consulta "faturação total de um produto" com um parâmetro ? e devolve o valor como float (2 casas).',
      starterCode: `import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.read_csv("dados/vendas.csv").to_sql("vendas", con, index=False)


def faturacao_produto(produto):
    return None


print(faturacao_produto("Leite"), faturacao_produto("Café"))`,
      solutionCode: `import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.read_csv("dados/vendas.csv").to_sql("vendas", con, index=False)


def faturacao_produto(produto):
    sql = "SELECT ROUND(SUM(quantidade * preco), 2) FROM vendas WHERE produto = ?"
    return float(con.execute(sql, [produto]).fetchone()[0])


print(faturacao_produto("Leite"), faturacao_produto("Café"))`,
      hints: [
        'Escreve a query com um marcador ? no filtro do produto e passa o argumento separado em con.execute(...) em vez de colar texto.',
        'Na função, define sql com SELECT ROUND(SUM(quantidade * preco), 2) FROM vendas WHERE produto = ?, executa com [produto] e extrai o primeiro campo de .fetchone().',
        'sql = "SELECT ROUND(SUM(quantidade * preco), 2) FROM vendas WHERE produto = ?"\nreturn float(con.execute(sql, [produto]).fetchone()[0])',
      ],
      successInsight:
        'Consultas parametrizadas com ? protegem a base de dados da Mercearia contra SQL Injection e tornam a função reutilizável para todo o catálogo.',
      checks: [
        {
          label: 'Devolve a faturação correta para os produtos consultados',
          expr: 'abs(faturacao_produto("Leite") - 854.40) < 0.01 and abs(faturacao_produto("Café") - 2832.20) < 0.01',
          actualExpr: '(faturacao_produto("Leite"), faturacao_produto("Café"))',
          hint: 'con.execute("... WHERE produto = ?", [produto]).fetchone()[0].',
        },
        {
          label: 'Funciona dinamicamente para qualquer produto do catálogo',
          expr: 'abs(faturacao_produto("Pão") - 205.50) < 0.01',
          actualExpr: 'faturacao_produto("Pão")',
          hint: 'O nome do produto entra pelo parâmetro ?, nunca colado ao texto da consulta.',
        },
      ],
    },
  ],
  'pro-09-projeto-final': [
    {
      title: 'Mini-projeto: o que reforçar no verão?',
      description:
        'Repete o raciocínio do projeto para o 3.º trimestre. Em vendas_sazonais.csv com a categoria de produtos.csv, cria matriz (trimestre × categoria, soma da faturação), compara o T3 com a média dos outros trimestres e guarda categoria_verao (maior subida) e subida_verao_pct (1 casa).',
      starterCode: `import pandas as pd

saz = pd.read_csv("dados/vendas_sazonais.csv")
produtos = pd.read_csv("dados/produtos.csv")
saz["sub"] = saz["quantidade"] * saz["preco"]
saz["trimestre"] = (saz["data"].str.slice(5, 7).astype(int) - 1) // 3 + 1

matriz = None
categoria_verao = None
subida_verao_pct = None
print(categoria_verao, subida_verao_pct)`,
      solutionCode: `import pandas as pd

saz = pd.read_csv("dados/vendas_sazonais.csv")
produtos = pd.read_csv("dados/produtos.csv")
saz["sub"] = saz["quantidade"] * saz["preco"]
saz["trimestre"] = (saz["data"].str.slice(5, 7).astype(int) - 1) // 3 + 1

juntas = saz.merge(produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
matriz = juntas.pivot_table(values="sub", index="trimestre", columns="categoria", aggfunc="sum")
subida = (matriz.loc[3] / matriz.drop(index=3).mean() - 1) * 100
categoria_verao = str(subida.idxmax())
subida_verao_pct = round(float(subida.max()), 1)
print(subida.round(1).sort_values(ascending=False))
print(f"Reforçar {categoria_verao} no verão: +{subida_verao_pct}% face a um trimestre normal")`,
      hints: [
        'Junta primeiro a categoria às vendas sazonais, constrói uma tabela dinâmica trimestre × categoria e compara a linha do T3 contra a média dos restantes trimestres.',
        'Faz .merge() com produtos, usa .pivot_table(values="sub", index="trimestre", columns="categoria", aggfunc="sum") e calcula (matriz.loc[3] / matriz.drop(index=3).mean() - 1) * 100.',
        'juntas = saz.merge(produtos[["id", "categoria"]], left_on="produto_id", right_on="id"); matriz = juntas.pivot_table(values="sub", index="trimestre", columns="categoria", aggfunc="sum"); subida = (matriz.loc[3] / matriz.drop(index=3).mean() - 1) * 100',
      ],
      successInsight:
        'Quantificar o salto sazonal no 3.º trimestre ajuda a Mercearia a reforçar encomendas antes do verão e evitar ruturas nos dias de calor.',
      checks: [
        {
          label: 'Constrói a matriz trimestre × categoria com todas as dimensões',
          expr: 'tuple(matriz.shape) == (4, 6)',
          actualExpr: 'getattr(matriz, "shape", matriz)',
          hint: 'juntas.pivot_table(values="sub", index="trimestre", columns="categoria", aggfunc="sum").',
        },
        {
          label: 'Identifica corretamente categoria_verao e subida_verao_pct no 3.º trimestre',
          expr: 'categoria_verao == "Bebidas" and abs(float(subida_verao_pct) - 169.9) < 0.05',
          actualExpr: '(categoria_verao, subida_verao_pct)',
          hint: 'subida = (matriz.loc[3] / matriz.drop(index=3).mean() - 1) * 100.',
        },
      ],
    },
  ],
  'pro-10-rgpd-anonimizacao': [
    {
      title: 'Direito ao esquecimento',
      description:
        'O cliente com id_a_apagar = 27 pediu para ser apagado. Remove-o de clientes e de vendas e guarda clientes_depois (número de clientes), linhas_apagadas (linhas de venda removidas) e faturacao_depois (faturação que fica, 2 casas).',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")
vendas = pd.read_csv("dados/vendas.csv")
id_a_apagar = 27

clientes_depois = None
linhas_apagadas = None
faturacao_depois = None
print(clientes_depois, linhas_apagadas, faturacao_depois)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")
vendas = pd.read_csv("dados/vendas.csv")
id_a_apagar = 27

clientes_limpos = clientes[clientes["id"] != id_a_apagar]
vendas_limpas = vendas[vendas["cliente_id"] != id_a_apagar]

clientes_depois = len(clientes_limpos)
linhas_apagadas = len(vendas) - len(vendas_limpas)
faturacao_depois = round(float((vendas_limpas["quantidade"] * vendas_limpas["preco"]).sum()), 2)
print(clientes_depois, linhas_apagadas, faturacao_depois)`,
      hints: [
        'Filtra o cliente usando a variável id_a_apagar nas duas tabelas (clientes e vendas) e mede o antes e o depois.',
        'Mantém clientes["id"] != id_a_apagar e vendas["cliente_id"] != id_a_apagar, depois calcula os comprimentos e soma quantidade * preco nas vendas restantes.',
        'clientes_limpos = clientes[clientes["id"] != id_a_apagar]; vendas_limpas = vendas[vendas["cliente_id"] != id_a_apagar]; linhas_apagadas = len(vendas) - len(vendas_limpas)',
      ],
      successInsight:
        'Executar pedidos de apagamento RGPD via script auditável protege a conformidade legal da Mercearia e documenta o impacto exato nas métricas.',
      checks: [
        {
          label: 'Remove o cliente das duas tabelas e calcula clientes_depois e linhas_apagadas',
          expr: 'int(clientes_depois) == 119 and int(linhas_apagadas) == 65',
          actualExpr: '(clientes_depois, linhas_apagadas)',
          hint: 'Filtra as duas tabelas com != id_a_apagar e compara os tamanhos.',
        },
        {
          label: 'Recalcula corretamente faturacao_depois sem as vendas apagadas',
          expr: 'abs(float(faturacao_depois) - 26485.78) < 0.01',
          actualExpr: 'faturacao_depois',
          hint: 'Soma quantidade × preco só nas vendas que ficam.',
        },
        {
          label: 'Funciona para qualquer cliente',
          expr: 'int(correr_com(id_a_apagar=1)["clientes_depois"]) == 119 and int(correr_com(id_a_apagar=999)["linhas_apagadas"]) == 0',
          actualExpr: 'correr_com(id_a_apagar=999).get("linhas_apagadas")',
          hint: 'Usa a variável id_a_apagar nos filtros, sem escrever 27 à mão.',
        },
      ],
    },
  ],
  'pro-11-portefolio-readme': [
    {
      title: 'Uma frase para o CV',
      description:
        'Escreve frase_cv: uma frase com até 200 caracteres que diga o que fizeste (um verbo no passado na 1.ª pessoa, como "Analisei"), com que ferramentas (SQL e Python) e um resultado com número e %. Usa as variáveis linhas e quota_top2 já dadas.',
      starterCode: `linhas = 5078
quota_top2 = 39.8

frase_cv = None
print(frase_cv, len(frase_cv or ""))`,
      solutionCode: `linhas = 5078
quota_top2 = 39.8

frase_cv = f"Analisei {linhas} vendas com SQL e Python e mostrei que 2 produtos valem {quota_top2}% da faturação."
print(frase_cv, len(frase_cv))`,
      hints: [
        'Constrói uma frase curta orientada a impacto: verbo de ação no passado (1.ª pessoa), ferramentas pelo nome e métricas dinâmicas vindas das variáveis.',
        'Usa uma f-string começada por um verbo terminado em "ei" (ex.: "Analisei"), menciona SQL e Python e interpola {linhas} e {quota_top2}%.',
        'frase_cv = f"Analisei {linhas} vendas com SQL e Python e mostrei que 2 produtos valem {quota_top2}% da faturação."',
      ],
      successInsight:
        'Uma frase de CV com verbo de ação, ferramentas e impacto quantificado mostra logo a recrutadores o valor de negócio do teu projeto da Mercearia.',
      checks: [
        {
          label: 'Até 200 caracteres, com SQL e Python',
          expr: 'isinstance(frase_cv, str) and 30 <= len(frase_cv) <= 200 and "SQL" in frase_cv and "Python" in frase_cv',
          actualExpr: 'len(frase_cv) if isinstance(frase_cv, str) else frase_cv',
          hint: 'Uma só frase, curta, com as ferramentas pelo nome.',
        },
        {
          label: 'Começa por uma ação e mostra o resultado com %',
          expr: 'frase_cv.split()[0].endswith("ei") and f"{quota_top2}%" in frase_cv and str(linhas) in frase_cv',
          actualExpr: 'frase_cv.split()[0] if isinstance(frase_cv, str) else None',
          hint: 'Começa por "Analisei", "Construí" ou "Mostrei" e usa {linhas} e {quota_top2}% numa f-string.',
        },
        {
          label: 'Os números vêm das variáveis',
          expr: '"41.5%" in correr_com(quota_top2=41.5)["frase_cv"]',
          actualExpr: 'correr_com(quota_top2=41.5).get("frase_cv")',
          hint: 'Escreve a frase como f-string com {quota_top2}.',
        },
      ],
    },
  ],
  'pro-12-desafio-recrutamento': [
    {
      title: 'Exame misto (SQL + Estatística): confirmar o salto na App',
      description:
        'Carrega dados/loja_online_pedidos.csv para uma tabela SQLite "pedidos", usa SQL para contar n_fev, canc_fev, n_mar e canc_mar (apenas canal = "App" nos meses 2025-02 e 2025-03) e calcula o teste z de duas proporções (z_stat, arredondado a 2 casas) para provar que o salto nos cancelamentos não é acaso.',
      starterCode: `import math
import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.read_csv("dados/loja_online_pedidos.csv").to_sql("pedidos", con, index=False)

# Passo 1 (SQL): completa as lacunas '___' para contar total e cancelados no canal App em fev e mar
sql = """
SELECT
  SUBSTR(data, 1, 7) AS mes,
  COUNT(*) AS total,
  SUM(CASE WHEN estado = '___' THEN 1 ELSE 0 END) AS cancelados
FROM pedidos
WHERE canal = '___' AND SUBSTR(data, 1, 7) IN ('2025-02', '2025-03')
GROUP BY mes
ORDER BY mes
"""
res = pd.read_sql_query(sql, con).set_index("mes")
n_fev = int(res.loc["2025-02", "total"]) if "2025-02" in res.index else None
canc_fev = int(res.loc["2025-02", "cancelados"]) if "2025-02" in res.index else None
n_mar = int(res.loc["2025-03", "total"]) if "2025-03" in res.index else None
canc_mar = int(res.loc["2025-03", "cancelados"]) if "2025-03" in res.index else None

# Passo 2 (Estatística): calcula as proporções p1, p2, a proporção conjunta p_pool, o erro padrão se e z_stat
p1 = None  # taxa de cancelamento em fevereiro
p2 = None  # taxa de cancelamento em março
p_pool = None
se = None
z_stat = None

print(n_fev, canc_fev, n_mar, canc_mar, z_stat)`,
      solutionCode: `import math
import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.read_csv("dados/loja_online_pedidos.csv").to_sql("pedidos", con, index=False)

sql = """
SELECT
  SUBSTR(data, 1, 7) AS mes,
  COUNT(*) AS total,
  SUM(CASE WHEN estado = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados
FROM pedidos
WHERE canal = 'App' AND SUBSTR(data, 1, 7) IN ('2025-02', '2025-03')
GROUP BY mes
ORDER BY mes
"""
res = pd.read_sql_query(sql, con).set_index("mes")
n_fev = int(res.loc["2025-02", "total"])
canc_fev = int(res.loc["2025-02", "cancelados"])
n_mar = int(res.loc["2025-03", "total"])
canc_mar = int(res.loc["2025-03", "cancelados"])

p1 = canc_fev / n_fev
p2 = canc_mar / n_mar
p_pool = (canc_fev + canc_mar) / (n_fev + n_mar)
se = math.sqrt(p_pool * (1 - p_pool) * (1 / n_fev + 1 / n_mar))
z_stat = round((p2 - p1) / se, 2)

print(n_fev, canc_fev, n_mar, canc_mar, z_stat)`,
      hints: [
        'Resolve por fases: primeiro preenche os filtros exatos na query SQL para obter as 4 contagens da App; depois aplica o teste z de duas proporções com proporção combinada (pooled).',
        'No Passo 1 substitui as lacunas pelo estado de cancelamento e pelo canal App; no Passo 2 calcula p1, p2, p_pool = (canc_fev + canc_mar) / (n_fev + n_mar), se com math.sqrt(...) e z_stat = round((p2 - p1) / se, 2).',
        "estado = 'Cancelado' e canal = 'App'; se = math.sqrt(p_pool * (1 - p_pool) * (1 / n_fev + 1 / n_mar)); z_stat = round((p2 - p1) / se, 2)",
      ],
      successInsight:
        'Unir extração SQL e teste z de proporções dá à engenharia da Loja Online prova estatística irrefutável para priorizar o incidente na App.',
      checkpoints: [
        {
          title: 'Passo 1: Contagens SQL da App',
          description: 'Preenche a query SQL para extrair o total e os cancelamentos na App em fevereiro e março.',
          checkIndices: [0],
        },
        {
          title: 'Passo 2: Teste z de duas proporções',
          description: 'Calcula p1, p2, p_pool, erro padrão e z_stat para confirmar estatisticamente o salto.',
          checkIndices: [1],
        },
      ],
      checks: [
        {
          label: 'Obtém corretamente as contagens SQL de total e cancelamentos da App em fevereiro e março',
          expr: 'n_fev == 417 and canc_fev == 14 and n_mar == 388 and canc_mar == 174',
          actualExpr: '(n_fev, canc_fev, n_mar, canc_mar)',
          hint: "Agrupa por SUBSTR(data, 1, 7) com WHERE canal = 'App' e conta os Cancelado com SUM(CASE WHEN ...).",
        },
        {
          label: 'Calcula corretamente z_stat confirmando uma diferença estatisticamente significativa',
          expr: 'isinstance(z_stat, (int, float)) and abs(float(z_stat) - 13.84) < 0.1',
          actualExpr: 'z_stat',
          hint: 'p_pool = (canc_fev + canc_mar) / (n_fev + n_mar); se = sqrt(p_pool*(1-p_pool)*(1/n_fev + 1/n_mar)); z = (p2 - p1)/se.',
        },
      ],
    },
  ],
};

export const biProSqlPractice: Record<string, SqlChallengeSpec[]> = {
  'bi-04-star-schema': [
    {
      title: 'Dimensão tempo: faturação por dia da semana',
      description:
        "Numa Star Schema, a dimensão tempo dá atributos como o dia da semana. Em SQLite, CAST(strftime('%w', data) AS INTEGER) dá 0 (domingo) a 6 (sábado). Mostra dia_semana e faturacao (2 casas) da tabela vendas, por ordem de dia_semana.",
      starterSql: 'SELECT data, quantidade * preco AS subtotal\nFROM vendas\nLIMIT 5;',
      solutionSql:
        "SELECT\n  CAST(strftime('%w', data) AS INTEGER) AS dia_semana,\n  ROUND(SUM(quantidade * preco), 2) AS faturacao\nFROM vendas\nGROUP BY dia_semana\nORDER BY dia_semana;",
      hint: 'Extrai o número do dia da semana a partir da data, soma a faturação de cada grupo e ordena de domingo a sábado.',
      hints: [
        'Extrai o número do dia da semana a partir da data, soma a faturação de cada grupo e ordena de domingo a sábado.',
        "Usa CAST(strftime('%w', data) AS INTEGER) AS dia_semana e ROUND(SUM(...), 2) AS faturacao, com GROUP BY e ORDER BY pelo dia da semana.",
        "SELECT CAST(strftime('%w', data) AS INTEGER) AS dia_semana, ROUND(SUM(quantidade * preco), 2) AS faturacao FROM vendas GROUP BY dia_semana ORDER BY dia_semana;",
      ],
      validate: (cols, rows) => {
        const certo =
          cols.length === 2 &&
          rows.length === 7 &&
          perto(linha(rows, 0)?.[1], 4937.71) &&
          perto(linha(rows, 6)?.[1], 4928.97) &&
          perto(linha(rows, 3)?.[1], 3177.8);
        return ok(
          certo,
          'Domingo e sábado valem quase 5 000 € cada; a quarta-feira é o dia mais fraco.',
          'Esperava 7 linhas (0 = domingo a 6 = sábado) com a faturação de cada dia da semana.',
        );
      },
    },
  ],
  'bi-05-excel-dax': [
    {
      title: 'CALCULATE com filtro: Charcutaria por cidade',
      description:
        'Valida em SQL a medida DAX CALCULATE([Faturação], produtos[categoria] = "Charcutaria") por cidade: mostra cidade e faturacao_charcutaria (2 casas), da maior para a menor.',
      starterSql:
        'SELECT c.cidade, ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao\nFROM vendas v\nJOIN clientes c ON c.id = v.cliente_id\nGROUP BY c.cidade;',
      solutionSql:
        "SELECT c.cidade, ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao_charcutaria\nFROM vendas v\nJOIN produtos p ON p.id = v.produto_id\nJOIN clientes c ON c.id = v.cliente_id\nWHERE p.categoria = 'Charcutaria'\nGROUP BY c.cidade\nORDER BY faturacao_charcutaria DESC;",
      hint: 'Para replicar o filtro de categoria do CALCULATE, cruza as vendas com a tabela de produtos antes de agrupar por cidade e ordenar da maior para a menor.',
      hints: [
        'Para replicar o filtro de categoria do CALCULATE, cruza as vendas com a tabela de produtos antes de agrupar por cidade e ordenar da maior para a menor.',
        'Acrescenta um JOIN com produtos ligado por produto_id, aplica o filtro da categoria no WHERE, ajusta o alias e ordena de forma decrescente.',
        "JOIN produtos p ON p.id = v.produto_id ... WHERE p.categoria = 'Charcutaria' GROUP BY c.cidade ORDER BY faturacao_charcutaria DESC;",
      ],
      validate: (cols, rows) => {
        const certo =
          cols.length === 2 &&
          rows.length === 6 &&
          rows[0][0] === 'Lisboa' &&
          perto(rows[0][1], 1655.7) &&
          rows[5][0] === 'Maia' &&
          perto(rows[5][1], 522.4);
        return ok(
          certo,
          'Lisboa lidera a Charcutaria com 1 655,70 €, tal como a matriz do Power BI mostraria.',
          rows.length === 6 && perto(rows[0][1], 5885.34)
            ? 'Ainda tens a faturação total por cidade: falta o filtro da categoria Charcutaria.'
            : 'Esperava 6 cidades com a faturação de Charcutaria, da maior para a menor.',
        );
      },
    },
  ],
  'pro-03-coortes-retencao': [
    {
      title: 'Clientes ativos por mês',
      description:
        'Antes das coortes, conta quantos clientes diferentes compram em cada mês de vendas_sazonais: mes e clientes_ativos, por ordem de mês.',
      starterSql:
        'SELECT SUBSTR(data, 1, 7) AS mes, COUNT(*) AS linhas\nFROM vendas_sazonais\nGROUP BY mes\nORDER BY mes;',
      solutionSql:
        'SELECT SUBSTR(data, 1, 7) AS mes, COUNT(DISTINCT cliente_id) AS clientes_ativos\nFROM vendas_sazonais\nGROUP BY mes\nORDER BY mes;',
      hint: 'Para medir clientes ativos em vez do número de vendas, conta cada cliente apenas uma vez dentro de cada mês.',
      hints: [
        'Para medir clientes ativos em vez do número de vendas, conta cada cliente apenas uma vez dentro de cada mês.',
        'Mantém o agrupamento por mês e substitui a contagem total de linhas por uma contagem distinta de cliente_id com alias clientes_ativos.',
        'SELECT SUBSTR(data, 1, 7) AS mes, COUNT(DISTINCT cliente_id) AS clientes_ativos FROM vendas_sazonais GROUP BY mes ORDER BY mes;',
      ],
      validate: (cols, rows) => {
        const certo =
          cols.length === 2 &&
          rows.length === 12 &&
          num(linha(rows, '2025-01')?.[1]) === 53 &&
          num(linha(rows, '2025-12')?.[1]) === 112;
        return ok(
          certo,
          'De 53 clientes ativos em janeiro para 112 em dezembro: a base de clientes duplicou ao longo do ano.',
          'Esperava 12 meses com os clientes diferentes de cada mês (janeiro: 53).',
        );
      },
    },
  ],
  'pro-04-sql-performance': [
    {
      title: 'Filtro de datas que usa o índice',
      description:
        "SUBSTR(data, 1, 7) IN ('2025-10', ...) obriga a calcular a função em todas as linhas e não usa índices. Reescreve o filtro do 4.º trimestre com uma comparação direta na coluna (data >= ... AND data < ...) e mostra linhas e faturacao (2 casas) de vendas.",
      starterSql:
        "SELECT COUNT(*) AS linhas, ROUND(SUM(quantidade * preco), 2) AS faturacao\nFROM vendas\nWHERE SUBSTR(data, 1, 7) IN ('2025-10', '2025-11');",
      solutionSql:
        "SELECT COUNT(*) AS linhas, ROUND(SUM(quantidade * preco), 2) AS faturacao\nFROM vendas\nWHERE data >= '2025-10-01' AND data < '2026-01-01';",
      hint: 'Mantém a coluna data limpa sem funções à volta e filtra o 4.º trimestre usando um intervalo fechado no início e exclusivo no dia seguinte ao fim do ano.',
      hints: [
        'Mantém a coluna data limpa sem funções à volta e filtra o 4.º trimestre usando um intervalo fechado no início e exclusivo no dia seguinte ao fim do ano.',
        'Troca o WHERE com SUBSTR por duas comparações diretas sobre data: maior ou igual ao 1.º dia de outubro e estritamente menor do que o 1.º dia do ano seguinte.',
        "WHERE data >= '2025-10-01' AND data < '2026-01-01';",
      ],
      validate: (_cols, rows) => {
        const certo = rows.length === 1 && num(rows[0][0]) === 1266 && perto(rows[0][1], 6728.25);
        return ok(
          certo,
          'Mesmo resultado (1 266 linhas, 6 728,25 €) e agora o filtro pode usar um índice em data.',
          'Esperava 1 linha com 1 266 vendas e 6 728,25 € no 4.º trimestre (outubro a dezembro).',
        );
      },
    },
  ],
  'pro-05-entrevista-sql': [
    {
      title: 'O segundo mais vendido de cada categoria',
      description:
        'Pergunta clássica: mostra o 2.º produto mais vendido (em unidades) de cada categoria, com DENSE_RANK() OVER (PARTITION BY categoria ...). Colunas: categoria, nome e unidades, por ordem de categoria.',
      starterSql:
        'SELECT p.categoria, p.nome, SUM(v.quantidade) AS unidades\nFROM vendas v\nJOIN produtos p ON p.id = v.produto_id\nGROUP BY p.categoria, p.nome\nORDER BY p.categoria, unidades DESC;',
      solutionSql:
        'WITH unidades AS (\n  SELECT p.categoria, p.nome, SUM(v.quantidade) AS unidades\n  FROM vendas v\n  JOIN produtos p ON p.id = v.produto_id\n  GROUP BY p.categoria, p.nome\n),\nranking AS (\n  SELECT *, DENSE_RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC) AS pos\n  FROM unidades\n)\nSELECT categoria, nome, unidades\nFROM ranking\nWHERE pos = 2\nORDER BY categoria;',
      hint: 'Como o WHERE corre antes das funções de janela, separa o problema em passos: agrega primeiro as unidades por produto, cria o ranking dentro de cada categoria e só no fim filtra o 2.º lugar.',
      hints: [
        'Como o WHERE corre antes das funções de janela, separa o problema em passos: agrega primeiro as unidades por produto, cria o ranking dentro de cada categoria e só no fim filtra o 2.º lugar.',
        'Encadeia duas CTEs: uma para somar unidades por categoria e produto, outra para atribuir a posição com DENSE_RANK() particionado por categoria, e um SELECT final filtrado pela posição 2.',
        'DENSE_RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC) AS pos ... SELECT categoria, nome, unidades FROM ranking WHERE pos = 2 ORDER BY categoria;',
      ],
      validate: (cols, rows) => {
        const nome = (cat: string) => linha(rows, cat)?.[1];
        const certo =
          cols.length === 3 &&
          rows.length === 5 &&
          nome('Laticínios') === 'Iogurte' &&
          nome('Mercearia') === 'Arroz' &&
          !linha(rows, 'Padaria');
        return ok(
          certo,
          'Cinco categorias têm um segundo lugar; a Padaria só tem o Pão, por isso não aparece. Detalhe que os entrevistadores adoram.',
          'Esperava 5 linhas (a Padaria só tem um produto). Confirma o filtro pos = 2.',
        );
      },
    },
  ],
};
