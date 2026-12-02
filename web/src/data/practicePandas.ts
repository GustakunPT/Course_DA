import type { PythonChallengeSpec } from './types';

// Treinos da trilha Pandas. As verificações com correr_com(...) trocam a tabela lida do CSV
// por uma tabela pequena inventada: só passa quem calcula a partir dos dados.

export const pandasPractice: Record<string, PythonChallengeSpec[]> = {
  'pd-01-dataframes': [
    {
      title: 'Clientes à primeira vista',
      description:
        'Lê dados/clientes.csv e guarda num_clientes (número de linhas), num_cidades (cidades diferentes, com .nunique()) e ultimo_nome (o nome na última linha, com .iloc[-1]).',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

num_clientes = None
num_cidades = None
ultimo_nome = None
print(num_clientes, num_cidades, ultimo_nome)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

num_clientes = len(clientes)
num_cidades = clientes["cidade"].nunique()
ultimo_nome = clientes["nome"].iloc[-1]
print(num_clientes, num_cidades, ultimo_nome)`,
      successInsight:
        'Com este raio-X rápido à base de clientes, a Mercearia do Bairro sabe logo em quantas cidades entrega e consegue validar se novos registos entraram no fim do ficheiro.',
      hints: [
        'Pensa nas três perguntas que queres fazer à tabela: quantas linhas existem ao todo, quantos valores distintos há na coluna da cidade e qual é o último elemento da coluna do nome.',
        'Estrutura os três cálculos diretamente sobre o DataFrame clientes: comprimento total com len(), contagem de únicos na coluna "cidade" e acesso posicional ao último índice da coluna "nome".',
        'Usa len(clientes), clientes["cidade"].nunique() e clientes["nome"].iloc[-1].',
      ],
      checks: [
        {
          label: 'Calcula num_clientes e num_cidades corretamente',
          expr: 'num_clientes == 120 and num_cidades == 6',
          actualExpr: '(num_clientes, num_cidades)',
          hint: 'len(clientes) e clientes["cidade"].nunique().',
        },
        {
          label: 'Extrai ultimo_nome da última linha da tabela',
          expr: 'ultimo_nome == "Bruno Santos"',
          actualExpr: 'ultimo_nome',
          hint: 'clientes["nome"].iloc[-1] lê a última linha.',
        },
        {
          label: 'Funciona com outra tabela',
          expr: '(lambda r: r["num_clientes"] == 2 and r["num_cidades"] == 1 and r["ultimo_nome"] == "Rita")(correr_com(clientes=pd.DataFrame({"id": [1, 2], "nome": ["Ana", "Rita"], "cidade": ["Faro", "Faro"]})))',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"id": [1, 2], "nome": ["Ana", "Rita"], "cidade": ["Faro", "Faro"]})).get("ultimo_nome")',
          hint: 'Calcula tudo a partir de clientes, sem escrever os números à mão.',
        },
      ],
    },
    {
      title: 'Unidades e preço médio',
      description:
        'Em dados/vendas.csv, guarda unidades_total (soma da coluna quantidade) e preco_medio_linha (média da coluna preco, arredondada a 2 casas).',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")

unidades_total = None
preco_medio_linha = None
print(unidades_total, preco_medio_linha)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")

unidades_total = int(df["quantidade"].sum())
preco_medio_linha = round(float(df["preco"].mean()), 2)
print(unidades_total, preco_medio_linha)`,
      successInsight:
        'Saber o volume total de unidades escoadas e o preço médio por linha ajuda a Mercearia do Bairro a negociar melhores condições com os fornecedores.',
      hints: [
        'Em pandas, cada coluna de um DataFrame é uma Series com métodos prontos para somar todos os valores e calcular a média.',
        'Seleciona df["quantidade"] para obter a soma total e df["preco"] para calcular a média e depois arredondar a 2 casas decimais.',
        'Usa int(df["quantidade"].sum()) e round(float(df["preco"].mean()), 2).',
      ],
      checks: [
        {
          label: 'Calcula unidades_total com a soma da quantidade',
          expr: 'int(unidades_total) == 12813',
          actualExpr: 'unidades_total',
          hint: 'df["quantidade"].sum().',
        },
        {
          label: 'Calcula preco_medio_linha arredondado a 2 casas',
          expr: 'abs(float(preco_medio_linha) - 2.10) < 0.001',
          actualExpr: 'preco_medio_linha',
          hint: 'round(df["preco"].mean(), 2).',
        },
        {
          label: 'Funciona com outra tabela',
          expr: '(lambda r: int(r["unidades_total"]) == 5 and abs(float(r["preco_medio_linha"]) - 2.0) < 0.001)(correr_com(df=pd.DataFrame({"quantidade": [2, 3], "preco": [1.0, 3.0]})))',
          actualExpr: 'correr_com(df=pd.DataFrame({"quantidade": [2, 3], "preco": [1.0, 3.0]})).get("unidades_total")',
          hint: 'Usa as colunas de df, não os números do resultado.',
        },
      ],
    },
  ],
  'pd-02-filtros': [
    {
      title: 'Caça ao Bug: linhas com muitas unidades',
      description:
        'O script abaixo tenta filtrar dados/vendas.csv pelas linhas com quantidade de 3 ou mais e calcular num_linhas_grandes e faturacao_grandes (soma de quantidade × preco dessas linhas, 2 casas), mas tem um bug no operador do filtro. Corrige-o!',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")

# Bug: o pedido diz "3 ou mais" unidades, mas o filtro atual está a deixar de fora quem comprou exatamente 3!
grandes = df[df["quantidade"] > 3]
num_linhas_grandes = len(grandes)
faturacao_grandes = round(float((grandes["quantidade"] * grandes["preco"]).sum()), 2)
print(num_linhas_grandes, faturacao_grandes)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")

grandes = df[df["quantidade"] >= 3]
num_linhas_grandes = len(grandes)
faturacao_grandes = round(float((grandes["quantidade"] * grandes["preco"]).sum()), 2)
print(num_linhas_grandes, faturacao_grandes)`,
      successInsight:
        'Um único operador trocado (> em vez de >=) mudaria por completo a análise de descontos por quantidade na Mercearia do Bairro — agora o corte de 3 ou mais unidades está exato.',
      hints: [
        'Compara o enunciado ("3 ou mais") com a condição escrita no filtro: uma compra de exatamente 3 unidades devia entrar ou ficar de fora?',
        'O operador > exige estritamente maior do que 3; para incluir o próprio 3 precisas do operador "maior ou igual".',
        'Altera a linha do filtro para grandes = df[df["quantidade"] >= 3].',
      ],
      checks: [
        {
          label: 'Conta corretamente num_linhas_grandes',
          expr: 'int(num_linhas_grandes) == 2575',
          actualExpr: 'num_linhas_grandes',
          hint: 'grandes = df[df["quantidade"] >= 3] e len(grandes).',
        },
        {
          label: 'Calcula faturacao_grandes das linhas filtradas',
          expr: 'abs(float(faturacao_grandes) - 19065.78) < 0.01',
          actualExpr: 'faturacao_grandes',
          hint: '(grandes["quantidade"] * grandes["preco"]).sum().',
        },
        {
          label: 'O filtro inclui corretamente o limite mínimo definido',
          expr: '(lambda r: int(r["num_linhas_grandes"]) == 2 and abs(float(r["faturacao_grandes"]) - 7.0) < 0.001)(correr_com(df=pd.DataFrame({"quantidade": [2, 3, 4], "preco": [9.0, 1.0, 1.0]})))',
          actualExpr:
            'correr_com(df=pd.DataFrame({"quantidade": [2, 3, 4], "preco": [9.0, 1.0, 1.0]})).get("num_linhas_grandes")',
          hint: 'Com quantidades 2, 3 e 4 só entram as duas últimas.',
        },
      ],
    },
    {
      title: 'Porto ou Braga com .isin()',
      description:
        'Em dados/clientes.csv, usa .isin() para ficar com os clientes do Porto ou de Braga. Guarda num_porto_braga e primeiros_nomes (lista com os 3 primeiros nomes desse filtro, com .loc e .head(3).tolist()).',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

mascara = None
num_porto_braga = None
primeiros_nomes = None
print(num_porto_braga, primeiros_nomes)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

mascara = clientes["cidade"].isin(["Porto", "Braga"])
num_porto_braga = int(mascara.sum())
primeiros_nomes = clientes.loc[mascara, "nome"].head(3).tolist()
print(num_porto_braga, primeiros_nomes)`,
      successInsight:
        'Segmentar rapidamente os clientes do Norte com .isin() permite à Mercearia do Bairro preparar campanhas locais e rotas de entrega dedicadas.',
      hints: [
        'Em vez de combinar várias comparações com |, podes criar uma máscara booleana que verifica se a cidade pertence a uma lista de cidades.',
        'A soma de uma máscara booleana conta quantos True existem; depois usa .loc[mascara, "nome"] para filtrar e extrair apenas a coluna do nome.',
        'Escreve mascara = clientes["cidade"].isin(["Porto", "Braga"]), num_porto_braga = int(mascara.sum()) e primeiros_nomes = clientes.loc[mascara, "nome"].head(3).tolist().',
      ],
      checks: [
        {
          label: 'Conta corretamente num_porto_braga',
          expr: 'int(num_porto_braga) == 40',
          actualExpr: 'num_porto_braga',
          hint: 'clientes["cidade"].isin(["Porto", "Braga"]) dá True/False; .sum() conta os True.',
        },
        {
          label: 'primeiros_nomes é uma lista de 3 nomes',
          expr: 'isinstance(primeiros_nomes, list) and len(primeiros_nomes) == 3 and primeiros_nomes == clientes.loc[clientes["cidade"].isin(["Porto", "Braga"]), "nome"].head(3).tolist()',
          actualExpr: 'primeiros_nomes',
          hint: 'clientes.loc[mascara, "nome"].head(3).tolist().',
        },
        {
          label: 'Funciona com outra tabela',
          expr: 'correr_com(clientes=pd.DataFrame({"nome": ["A", "B", "C"], "cidade": ["Braga", "Faro", "Porto"]}))["primeiros_nomes"] == ["A", "C"]',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"nome": ["A", "B", "C"], "cidade": ["Braga", "Faro", "Porto"]})).get("primeiros_nomes")',
          hint: 'Filtra a partir de clientes, sem escrever os nomes à mão.',
        },
      ],
    },
  ],
  'pd-03-texto-datas': [
    {
      title: 'Apelidos mais comuns',
      description:
        'Em dados/clientes.csv, cria a série apelidos com a última palavra de cada nome (.str.split().str[-1]). Guarda apelido_top (o mais frequente), vezes_top e num_apelidos (apelidos diferentes).',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

apelidos = None
apelido_top = None
vezes_top = None
num_apelidos = None
print(apelido_top, vezes_top, num_apelidos)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

apelidos = clientes["nome"].str.split().str[-1]
contagem = apelidos.value_counts()
apelido_top = contagem.index[0]
vezes_top = int(contagem.iloc[0])
num_apelidos = apelidos.nunique()
print(apelido_top, vezes_top, num_apelidos)`,
      successInsight:
        'Extrair partes de texto de uma coluna inteira de uma só vez permite à Mercearia do Bairro agrupar famílias e personalizar comunicações sem limpar nomes à mão.',
      hints: [
        'Precisas de partir cada nome completo em palavras, ficar apenas com a última palavra de cada linha e depois contar a frequência de cada apelido.',
        'Depois de criar a série apelidos, .value_counts() devolve os apelidos ordenados do mais frequente para o menos frequente — o rótulo fica no índice e a contagem nos valores.',
        'Usa apelidos = clientes["nome"].str.split().str[-1], contagem = apelidos.value_counts(), apelido_top = contagem.index[0], vezes_top = int(contagem.iloc[0]) e num_apelidos = apelidos.nunique().',
      ],
      checks: [
        {
          label: 'Identifica apelido_top e vezes_top corretamente',
          expr: 'apelido_top == "Santos" and int(vezes_top) == 24',
          actualExpr: '(apelido_top, vezes_top)',
          hint: 'apelidos.value_counts() ordena do mais frequente para o menos.',
        },
        {
          label: 'Conta num_apelidos diferentes corretamente',
          expr: 'int(num_apelidos) == 8',
          actualExpr: 'num_apelidos',
          hint: 'apelidos.nunique().',
        },
        {
          label: 'Funciona com outra tabela',
          expr: 'correr_com(clientes=pd.DataFrame({"nome": ["Ana Costa", "Rui Costa", "Eva Lima"]}))["apelido_top"] == "Costa"',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"nome": ["Ana Costa", "Rui Costa", "Eva Lima"]})).get("apelido_top")',
          hint: 'Parte os nomes com .str.split() e fica com .str[-1].',
        },
      ],
    },
    {
      title: 'O dia da semana mais forte',
      description:
        'Em dados/vendas.csv, cria a coluna dia_semana com pd.to_datetime(...).dt.day_of_week (0 = segunda, 6 = domingo) e a coluna sub = quantidade × preco. Guarda dia_top (o dia da semana com mais faturação) e faturacao_dia_top (2 casas).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")

dia_top = None
faturacao_dia_top = None
print(dia_top, faturacao_dia_top)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
vendas["dia_semana"] = pd.to_datetime(vendas["data"]).dt.day_of_week
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

por_dia_semana = vendas.groupby("dia_semana")["sub"].sum()
dia_top = int(por_dia_semana.idxmax())
faturacao_dia_top = round(float(por_dia_semana.max()), 2)
print(dia_top, faturacao_dia_top)`,
      successInsight:
        'Descobrir qual é o dia da semana que mais fatura ajuda a Mercearia do Bairro a reforçar a escala de caixa e a reposição de frescos nos picos certos.',
      hints: [
        'Como as datas chegam como texto do CSV, primeiro precisas de convertê-las em datas reais para extrair o dia da semana, e depois somar a faturação de cada dia.',
        'Cria as colunas "dia_semana" e "sub", agrupa por "dia_semana" somando "sub", e extrai o índice do máximo e o valor máximo.',
        'Usa vendas.groupby("dia_semana")["sub"].sum(), seguido de int(por_dia_semana.idxmax()) e round(float(por_dia_semana.max()), 2).',
      ],
      checks: [
        {
          label: 'Identifica dia_top e calcula faturacao_dia_top',
          expr: 'int(dia_top) == 6 and abs(float(faturacao_dia_top) - 4937.71) < 0.01',
          actualExpr: '(dia_top, faturacao_dia_top)',
          hint: 'vendas.groupby("dia_semana")["sub"].sum(), depois .idxmax() e .max().',
        },
        {
          label: 'Funciona com outras datas',
          expr: 'int(correr_com(vendas=pd.DataFrame({"data": ["2025-01-06", "2025-01-07", "2025-01-13"], "quantidade": [1, 5, 1], "preco": [1.0, 1.0, 1.0]}))["dia_top"]) == 1',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"data": ["2025-01-06", "2025-01-07", "2025-01-13"], "quantidade": [1, 5, 1], "preco": [1.0, 1.0, 1.0]})).get("dia_top")',
          hint: 'Converte a coluna data com pd.to_datetime e usa .dt.day_of_week.',
        },
      ],
    },
  ],
  'pd-04-ordenacao-contagens': [
    {
      title: 'Caça ao Bug: Top 3 em unidades',
      description:
        'O script abaixo soma a quantidade por produto em dados/vendas.csv para encontrar o top3 em unidades, mas está a devolver os 3 produtos MENOS vendidos. Encontra e corrige o bug na ordenação!',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")

# Bug: a ordenação atual coloca os menores valores no topo!
unidades = vendas.groupby("produto")["quantidade"].sum().sort_values(ascending=True)
top3 = unidades.head(3).index.tolist()
print(top3)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")

unidades = vendas.groupby("produto")["quantidade"].sum().sort_values(ascending=False)
top3 = unidades.head(3).index.tolist()
print(unidades.head(5))
print(top3)`,
      successInsight:
        'Inverter um ranking por distração levaria a Mercearia do Bairro a encomendar stock extra dos produtos que menos rodam — agora o Top 3 de rotação está garantido.',
      hints: [
        'Por omissão, .sort_values() ordena do menor para o maior (ordem ascendente), o que deixa no topo os produtos com menos vendas.',
        'Olha para o parâmetro ascending na chamada a .sort_values(...) e muda-o para ordenar de forma decrescente.',
        'Troca ascending=True por ascending=False na linha de unidades.',
      ],
      checks: [
        {
          label: 'Devolve top3 com os 3 produtos mais vendidos por ordem',
          expr: 'top3 == ["Leite", "Açúcar", "Queijo"]',
          actualExpr: 'top3',
          hint: '.sort_values(ascending=False).head(3).index.tolist().',
        },
        {
          label: 'Funciona com outra tabela',
          expr: 'correr_com(vendas=pd.DataFrame({"produto": ["A", "B", "C", "D", "A"], "quantidade": [1, 5, 4, 3, 1]}))["top3"] == ["B", "C", "D"]',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"produto": ["A", "B", "C", "D", "A"], "quantidade": [1, 5, 4, 3, 1]})).get("top3")',
          hint: 'Agrupa, soma e ordena a partir de vendas.',
        },
      ],
    },
    {
      title: 'Percentagem por cidade',
      description:
        'Em dados/clientes.csv, usa .value_counts(normalize=True) para obter a fração de clientes de cada cidade. Guarda pct_por_cidade (a série em percentagem, 1 casa decimal) e pct_lisboa.',
      starterCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

pct_por_cidade = None
pct_lisboa = None
print(pct_por_cidade)`,
      solutionCode: `import pandas as pd

clientes = pd.read_csv("dados/clientes.csv")

pct_por_cidade = (clientes["cidade"].value_counts(normalize=True) * 100).round(1)
pct_lisboa = float(pct_por_cidade["Lisboa"])
print(pct_por_cidade)`,
      successInsight:
        'Ver o peso percentual de cada cidade dá à Mercearia do Bairro uma leitura muito mais clara da concentração geográfica do que contagens absolutas isoladas.',
      hints: [
        'normalize=True transforma contagens em proporções entre 0 e 1; para passar a percentagem falta multiplicar por 100 e arredondar.',
        'Calcula a série pct_por_cidade primeiro e depois indexa diretamente pela etiqueta "Lisboa" para guardar pct_lisboa.',
        'Usa pct_por_cidade = (clientes["cidade"].value_counts(normalize=True) * 100).round(1) e pct_lisboa = float(pct_por_cidade["Lisboa"]).',
      ],
      checks: [
        {
          label: 'Calcula pct_lisboa e percentagens que somam 100%',
          expr: 'abs(float(pct_lisboa) - 21.7) < 0.05 and abs(float(pct_por_cidade.sum()) - 100) < 0.5',
          actualExpr: '(pct_lisboa, float(pct_por_cidade.sum()) if pct_por_cidade is not None else None)',
          hint: '(clientes["cidade"].value_counts(normalize=True) * 100).round(1).',
        },
        {
          label: 'Funciona com outra tabela',
          expr: 'abs(float(correr_com(clientes=pd.DataFrame({"cidade": ["Lisboa", "Porto", "Porto", "Porto"]}))["pct_lisboa"]) - 25.0) < 0.001',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"cidade": ["Lisboa", "Porto", "Porto", "Porto"]})).get("pct_lisboa")',
          hint: 'normalize=True divide cada contagem pelo total.',
        },
      ],
    },
  ],
  'pd-05-groupby-merge': [
    {
      title: 'Faturação por cidade',
      description:
        'Junta dados/vendas.csv a dados/clientes.csv (cliente_id com id) e soma quantidade × preco por cidade. Guarda cidade_top e faturacao_top (2 casas).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")

cidade_top = None
faturacao_top = None
print(cidade_top, faturacao_top)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

juntas = pd.merge(vendas, clientes, left_on="cliente_id", right_on="id")
por_cidade = juntas.groupby("cidade")["sub"].sum()
cidade_top = por_cidade.idxmax()
faturacao_top = round(float(por_cidade.max()), 2)
print(cidade_top, faturacao_top)`,
      successInsight:
        'Cruzar vendas com o cadastro de clientes mostra exatamente que praça gera mais receita à Mercearia do Bairro e orienta onde investir em publicidade local.',
      hints: [
        'As vendas não têm a coluna da cidade e os clientes não têm os valores das vendas — precisas de juntar as duas tabelas pela chave do cliente antes de agrupar.',
        'Cria a coluna do subtotal em vendas, faz pd.merge(..., left_on="cliente_id", right_on="id") e agrupa por "cidade" somando o subtotal.',
        'Depois de por_cidade = juntas.groupby("cidade")["sub"].sum(), usa por_cidade.idxmax() e round(float(por_cidade.max()), 2).',
      ],
      checks: [
        {
          label: 'Identifica cidade_top e calcula faturacao_top',
          expr: 'cidade_top == "Lisboa" and abs(float(faturacao_top) - 5885.34) < 0.01',
          actualExpr: '(cidade_top, faturacao_top)',
          hint: 'pd.merge(vendas, clientes, left_on="cliente_id", right_on="id"), depois groupby("cidade").',
        },
        {
          label: 'Funciona com outras tabelas',
          expr: 'correr_com(vendas=pd.DataFrame({"cliente_id": [1, 2, 2], "quantidade": [9, 1, 1], "preco": [1.0, 2.0, 2.0]}), clientes=pd.DataFrame({"id": [1, 2], "nome": ["A", "B"], "cidade": ["Faro", "Beja"]}))["cidade_top"] == "Faro"',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"cliente_id": [1, 2, 2], "quantidade": [9, 1, 1], "preco": [1.0, 2.0, 2.0]}), clientes=pd.DataFrame({"id": [1, 2], "nome": ["A", "B"], "cidade": ["Faro", "Beja"]})).get("cidade_top")',
          hint: 'O merge e o groupby têm de partir de vendas e clientes.',
        },
      ],
    },
    {
      title: 'Caça ao Bug: quantos clientes compram cada categoria?',
      description:
        'O script abaixo junta dados/vendas.csv a dados/produtos.csv (produto_id com id) para guardar clientes_por_categoria e categoria_menos_clientes, mas está a contar linhas de venda repetidas em vez de clientes diferentes. Corrige o método de agregação!',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")

juntas = pd.merge(vendas, produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
# Bug: .count() conta cada compra repetida do mesmo cliente como se fosse um cliente novo!
clientes_por_categoria = juntas.groupby("categoria")["cliente_id"].count()
categoria_menos_clientes = clientes_por_categoria.idxmin()
print(clientes_por_categoria)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")

juntas = pd.merge(vendas, produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
clientes_por_categoria = juntas.groupby("categoria")["cliente_id"].nunique()
categoria_menos_clientes = clientes_por_categoria.idxmin()
print(clientes_por_categoria)`,
      successInsight:
        'Medir alcance de clientes únicos por categoria — e não apenas número de talões — revela à Mercearia do Bairro qual a secção com maior margem para campanhas de experimentação.',
      hints: [
        'Se o mesmo cliente comprar pão dez vezes num mês, quantas vezes deve contar como cliente único da categoria Padaria?',
        'Em pandas, .count() conta todas as linhas não nulas, enquanto outro método conta apenas os valores distintos por grupo.',
        'Substitui .count() por .nunique() em juntas.groupby("categoria")["cliente_id"].nunique().',
      ],
      checks: [
        {
          label: 'Calcula clientes_por_categoria e identifica categoria_menos_clientes',
          expr: 'categoria_menos_clientes == "Padaria" and int(clientes_por_categoria["Padaria"]) == 111 and int(clientes_por_categoria["Charcutaria"]) == 120',
          actualExpr:
            '(categoria_menos_clientes, dict(clientes_por_categoria) if clientes_por_categoria is not None else None)',
          hint: 'groupby("categoria")["cliente_id"].nunique() conta cada cliente uma vez por categoria.',
        },
        {
          label: 'Conta clientes diferentes, não linhas',
          expr: 'int(correr_com(vendas=pd.DataFrame({"produto_id": [1, 1, 1], "cliente_id": [7, 7, 8]}), produtos=pd.DataFrame({"id": [1], "categoria": ["Bebidas"]}))["clientes_por_categoria"]["Bebidas"]) == 2',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"produto_id": [1, 1, 1], "cliente_id": [7, 7, 8]}), produtos=pd.DataFrame({"id": [1], "categoria": ["Bebidas"]})).get("clientes_por_categoria")',
          hint: 'Com .count() o cliente 7 contava duas vezes; .nunique() conta-o uma.',
        },
      ],
    },
  ],
  'pd-06-limpeza-sujas': [
    {
      title: 'Alerta no Fecho de Caixa: 2 bugs no script do colega',
      description:
        'Em dados/vendas_sujas.csv há " Pão ", "pão" e "Pão" como se fossem produtos diferentes. O colega escreveu um script de emergência no fecho de caixa para calcular nomes_antes e nomes_depois, mas deixou 2 bugs reais na limpeza de texto. Corrige os 2 bugs mantendo exatamente nomes_antes e nomes_depois!',
      starterCode: `import pandas as pd

sujas = pd.read_csv("dados/vendas_sujas.csv")

nomes_antes = sujas["produto"].nunique()
# Bug 1: falta remover espaços à volta (.str.strip()) antes de uniformizar a caixa
# Bug 2: .str.capitalize() devolve uma nova Series — sem guardar em limpos, nada muda!
limpos = sujas["produto"]
limpos.str.capitalize()
nomes_depois = limpos.nunique()
print(nomes_antes, nomes_depois)`,
      solutionCode: `import pandas as pd

sujas = pd.read_csv("dados/vendas_sujas.csv")

nomes_antes = sujas["produto"].nunique()
limpos = sujas["produto"].str.strip().str.capitalize()
nomes_depois = limpos.nunique()
print(nomes_antes, nomes_depois, sorted(limpos.dropna().unique()))`,
      successInsight:
        'Apanhaste os dois bugs clássicos de limpeza de texto: agora o fecho de caixa da Mercearia do Bairro não parte as vendas de "Pão" em três linhas separadas no relatório.',
      hints: [
        'Em pandas, métodos como .str.strip() e .str.capitalize() não alteram a Series no local — devolvem uma nova Series. Além disso, espaços escondidos no início impedem que a primeira letra fique maiúscula.',
        'Encadeia a remoção de espaços à volta com a capitalização da primeira letra e atribui o resultado de volta à variável limpos.',
        'Substitui as duas linhas com bug por limpos = sujas["produto"].str.strip().str.capitalize().',
      ],
      checks: [
        {
          label: 'Calcula nomes_antes e reduz duplicados em nomes_depois',
          expr: 'int(nomes_antes) == 8 and int(nomes_depois) == 6',
          actualExpr: '(nomes_antes, nomes_depois)',
          hint: 'sujas["produto"].nunique() antes e depois de .str.strip().str.capitalize().',
        },
        {
          label: 'Funciona com outra tabela',
          expr: '(lambda r: int(r["nomes_antes"]) == 3 and int(r["nomes_depois"]) == 1)(correr_com(sujas=pd.DataFrame({"produto": [" leite", "Leite ", "LEITE"]})))',
          actualExpr: 'correr_com(sujas=pd.DataFrame({"produto": [" leite", "Leite ", "LEITE"]})).get("nomes_depois")',
          hint: 'Limpa a coluna de sujas, não escrevas os números.',
        },
      ],
    },
    {
      title: 'Relatório de problemas',
      description:
        'Antes de limpar, mede o estrago em dados/vendas_sujas.csv. Guarda linhas_com_vazios (linhas com pelo menos um valor em falta), duplicados (linhas exatamente repetidas) e precos_com_virgula (preços escritos com vírgula).',
      starterCode: `import pandas as pd

sujas = pd.read_csv("dados/vendas_sujas.csv")

linhas_com_vazios = None
duplicados = None
precos_com_virgula = None
print(linhas_com_vazios, duplicados, precos_com_virgula)`,
      solutionCode: `import pandas as pd

sujas = pd.read_csv("dados/vendas_sujas.csv")

linhas_com_vazios = int(sujas.isna().any(axis=1).sum())
duplicados = int(sujas.duplicated().sum())
precos_com_virgula = int(sujas["preco"].astype(str).str.contains(",").sum())
print(linhas_com_vazios, duplicados, precos_com_virgula)`,
      successInsight:
        'Auditar vazios, duplicados e vírgulas decimais antes de mexer no ficheiro dá à Mercearia do Bairro um registo claro da qualidade dos dados recebidos da caixa.',
      hints: [
        'Cada indicador responde a uma máscara booleana linha a linha: há algum nulo na linha? A linha repete uma anterior? O preço convertido em texto contém vírgula?',
        'Para vazios por linha combina .isna() com .any(axis=1); para repetidas usa .duplicated(); para vírgulas converte "preco" com .astype(str) antes de .str.contains(",").',
        'Usa int(sujas.isna().any(axis=1).sum()), int(sujas.duplicated().sum()) e int(sujas["preco"].astype(str).str.contains(",").sum()).',
      ],
      checks: [
        {
          label: 'Conta linhas_com_vazios e duplicados corretamente',
          expr: 'int(linhas_com_vazios) == 2 and int(duplicados) == 2',
          actualExpr: '(linhas_com_vazios, duplicados)',
          hint: 'sujas.isna().any(axis=1).sum() e sujas.duplicated().sum().',
        },
        {
          label: 'Deteta precos_com_virgula corretamente',
          expr: 'int(precos_com_virgula) == 1',
          actualExpr: 'precos_com_virgula',
          hint: 'sujas["preco"].astype(str).str.contains(",").sum().',
        },
        {
          label: 'Funciona com outra tabela',
          expr: '(lambda r: int(r["linhas_com_vazios"]) == 1 and int(r["duplicados"]) == 1 and int(r["precos_com_virgula"]) == 2)(correr_com(sujas=pd.DataFrame({"produto": ["A", "A", None], "preco": ["1,5", "1,5", "2"]})))',
          actualExpr:
            'correr_com(sujas=pd.DataFrame({"produto": ["A", "A", None], "preco": ["1,5", "1,5", "2"]})).get("duplicados")',
          hint: 'Mede a partir de sujas, sem escrever os números.',
        },
      ],
    },
  ],
  'pd-07-pivot-transform': [
    {
      title: 'Peso de cada categoria',
      description:
        'Junta vendas.csv a produtos.csv e calcula a quota de cada categoria na faturação total, em percentagem com 2 casas. Completa as lacunas guiadas para guardar quotas (série por categoria) e quota_mercearia.',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

# Passo 1: a junção com a categoria já está pronta
juntas = pd.merge(vendas, produtos[["id", "categoria"]], left_on="produto_id", right_on="id")

# Passo 2: soma o subtotal ("sub") agrupado por "categoria"
por_categoria = None

# Passo 3: divide cada categoria pela soma total, multiplica por 100 e arredonda a 2 casas
quotas = None

# Passo 4: extrai a quota de "Mercearia" como float
quota_mercearia = None
print(quotas)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

juntas = pd.merge(vendas, produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
por_categoria = juntas.groupby("categoria")["sub"].sum()
quotas = (por_categoria / por_categoria.sum() * 100).round(2)
quota_mercearia = float(quotas["Mercearia"])
print(quotas.sort_values(ascending=False))`,
      successInsight:
        'Ver que fatia da faturação vem de cada secção ajuda a Mercearia do Bairro a distribuir melhor o espaço de prateleira pelas categorias que sustentam a loja.',
      hints: [
        'A quota de uma categoria é simplesmente a faturação dessa categoria dividida pela faturação total de todas as categorias, vezes 100.',
        'Primeiro agrega juntas por "categoria" somando "sub", depois divide a série inteira por por_categoria.sum() * 100 e arredonda com .round(2).',
        'Completa com por_categoria = juntas.groupby("categoria")["sub"].sum(), quotas = (por_categoria / por_categoria.sum() * 100).round(2) e quota_mercearia = float(quotas["Mercearia"]).',
      ],
      checks: [
        {
          label: 'Calcula quota_mercearia e quotas que somam 100%',
          expr: 'abs(float(quota_mercearia) - 51.59) < 0.01 and abs(float(quotas.sum()) - 100) < 0.05',
          actualExpr: '(quota_mercearia, float(quotas.sum()) if quotas is not None else None)',
          hint: 'Divide a soma de cada categoria pela soma total e multiplica por 100.',
        },
        {
          label: 'Funciona com outras tabelas',
          expr: 'abs(float(correr_com(vendas=pd.DataFrame({"produto_id": [1, 2], "quantidade": [3, 1], "preco": [1.0, 1.0]}), produtos=pd.DataFrame({"id": [1, 2], "categoria": ["Mercearia", "Bebidas"]}))["quota_mercearia"]) - 75.0) < 0.001',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"produto_id": [1, 2], "quantidade": [3, 1], "preco": [1.0, 1.0]}), produtos=pd.DataFrame({"id": [1, 2], "categoria": ["Mercearia", "Bebidas"]})).get("quota_mercearia")',
          hint: 'Calcula a quota a partir dos totais, sem números escritos à mão.',
        },
      ],
    },
    {
      title: 'Matriz cidade × categoria',
      description:
        'Junta vendas.csv a produtos.csv e a clientes.csv e cria matriz = pivot_table da faturação com cidade nas linhas e categoria nas colunas (fill_value=0). Guarda lisboa_charcutaria (2 casas) e celula_maior (tuplo (cidade, categoria) com o valor mais alto, com .stack().idxmax()).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
clientes = pd.read_csv("dados/clientes.csv")

matriz = None
lisboa_charcutaria = None
celula_maior = None
print(matriz)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]

juntas = vendas.merge(produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
juntas = juntas.merge(clientes[["id", "cidade"]], left_on="cliente_id", right_on="id")
matriz = juntas.pivot_table(values="sub", index="cidade", columns="categoria", aggfunc="sum", fill_value=0)
lisboa_charcutaria = round(float(matriz.loc["Lisboa", "Charcutaria"]), 2)
celula_maior = matriz.stack().idxmax()
print(matriz.round(2))`,
      successInsight:
        'Cruzar cidade e categoria numa só matriz mostra à Mercearia do Bairro onde concentrar o sortido mais forte e que combinações ainda têm espaço para crescer.',
      hints: [
        'Precisas de duas junções sucessivas para trazer categoria e cidade até à tabela de vendas, antes de montar a tabela dinâmica da faturação.',
        'Na pivot_table define values="sub", index="cidade", columns="categoria", aggfunc="sum" e fill_value=0; depois usa .loc[linha, coluna] e .stack().idxmax().',
        'Escreve lisboa_charcutaria = round(float(matriz.loc["Lisboa", "Charcutaria"]), 2) e celula_maior = matriz.stack().idxmax().',
      ],
      checks: [
        {
          label: 'Constrói matriz cidade × categoria e extrai lisboa_charcutaria',
          expr: 'tuple(matriz.shape) == (6, 6) and abs(float(lisboa_charcutaria) - 1655.70) < 0.01',
          actualExpr: '(getattr(matriz, "shape", None), lisboa_charcutaria)',
          hint: 'pivot_table(values="sub", index="cidade", columns="categoria", aggfunc="sum", fill_value=0).',
        },
        {
          label: 'Identifica o par (cidade, categoria) em celula_maior',
          expr: 'tuple(celula_maior) == ("Lisboa", "Mercearia")',
          actualExpr: 'celula_maior',
          hint: 'matriz.stack() transforma a matriz numa série com índice (cidade, categoria); .idxmax() dá o par do maior valor.',
        },
      ],
    },
  ],
  'pd-08-numpy-estatistica': [
    {
      title: 'Uma amostra e a população',
      description:
        'Em dados/vendas.csv (sub = quantidade × preco), tira amostra = df.sample(500, random_state=1). Guarda media_populacao (média de sub em todas as linhas), media_amostra (média de sub na amostra) e erro_amostra (diferença absoluta entre as duas, com abs()).',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

amostra = None
media_populacao = None
media_amostra = None
erro_amostra = None
print(media_populacao, media_amostra, erro_amostra)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

amostra = df.sample(500, random_state=1)
media_populacao = df["sub"].mean()
media_amostra = amostra["sub"].mean()
erro_amostra = abs(media_amostra - media_populacao)
print(round(media_populacao, 3), round(media_amostra, 3), round(erro_amostra, 3))`,
      successInsight:
        'Ver quão perto uma amostra de 500 linhas fica da média real ajuda a Mercearia do Bairro a confiar em auditorias por amostragem sem ter de inspecionar todos os talões.',
      hints: [
        'Compara a média da coluna "sub" no conjunto completo com a média obtida numa amostra aleatória reprodutível de 500 linhas.',
        'Fixa random_state=1 ao chamar .sample(500, ...) e calcula a diferença absoluta com abs(media_amostra - media_populacao).',
        'Usa amostra = df.sample(500, random_state=1), media_populacao = df["sub"].mean(), media_amostra = amostra["sub"].mean() e erro_amostra = abs(media_amostra - media_populacao).',
      ],
      checks: [
        {
          label: 'Cria a amostra pedida e calcula media_populacao',
          expr: 'len(amostra) == 500 and abs(float(media_populacao) - 5.2979) < 0.001',
          actualExpr: '(len(amostra) if amostra is not None else None, media_populacao)',
          hint: 'df.sample(500, random_state=1) e df["sub"].mean().',
        },
        {
          label: 'media_amostra e erro_amostra calculados da amostra',
          expr: 'abs(float(media_amostra) - amostra["sub"].mean()) < 1e-9 and abs(float(erro_amostra) - abs(amostra["sub"].mean() - df["sub"].mean())) < 1e-9',
          actualExpr: '(media_amostra, erro_amostra)',
          hint: 'erro_amostra = abs(media_amostra - media_populacao).',
        },
      ],
    },
    {
      title: 'Contagens esperadas com np.outer',
      description:
        'Numa loja, 30% das compras são de manhã e 70% à tarde; 40% são de Pão e 60% de Leite. Em 100 compras, se a hora e o produto não tivessem relação, quantas esperaríamos em cada combinação? Usa np.outer(linhas, colunas) / total para guardar esperados (array 2 × 2) e esperado_tarde_leite.',
      starterCode: `import numpy as np

total = 100
totais_linhas = np.array([30, 70])    # manhã, tarde
totais_colunas = np.array([40, 60])   # Pão, Leite

esperados = None
esperado_tarde_leite = None
print(esperados)`,
      solutionCode: `import numpy as np

total = 100
totais_linhas = np.array([30, 70])    # manhã, tarde
totais_colunas = np.array([40, 60])   # Pão, Leite

esperados = np.outer(totais_linhas, totais_colunas) / total
esperado_tarde_leite = esperados[1, 1]
print(esperados)`,
      successInsight:
        'Calcular esta tabela de valores esperados é a base para a Mercearia do Bairro testar estatisticamente se certos produtos vendem mesmo mais de manhã ou à tarde.',
      hints: [
        'Sob independência, cada célula esperada é o produto do total da sua linha pelo total da sua coluna, dividido pelo total geral.',
        'np.outer multiplica todos os pares (linha, coluna) de uma só vez; depois lembra-te que os índices em NumPy começam em 0 (tarde = linha 1, Leite = coluna 1).',
        'Escreve esperados = np.outer(totais_linhas, totais_colunas) / total e esperado_tarde_leite = esperados[1, 1].',
      ],
      checks: [
        {
          label: 'Calcula a matriz 2 × 2 de contagens esperadas',
          expr: 'np.allclose(esperados, [[12, 18], [28, 42]])',
          actualExpr: 'esperados.tolist() if hasattr(esperados, "tolist") else esperados',
          hint: 'np.outer(totais_linhas, totais_colunas) / total.',
        },
        {
          label: 'Extrai esperado_tarde_leite da célula certa do array',
          expr: 'abs(float(esperado_tarde_leite) - 42) < 1e-9',
          actualExpr: 'esperado_tarde_leite',
          hint: 'Linha 1 (tarde), coluna 1 (Leite): esperados[1, 1].',
        },
        {
          label: 'Funciona com outros totais',
          expr: 'np.allclose(correr_com(totais_linhas=np.array([50, 50]))["esperados"], [[20, 30], [20, 30]])',
          actualExpr: 'correr_com(totais_linhas=np.array([50, 50])).get("esperados")',
          hint: 'Usa as variáveis totais_linhas, totais_colunas e total.',
        },
      ],
    },
  ],
  'pd-09-revisao': [
    {
      title: 'Valor por cliente em cada cidade',
      description:
        'Junta dados/vendas.csv a dados/clientes.csv (cliente_id ↔ id) para ter a cidade. Completa o esqueleto guiado para construir por_cidade com faturacao, clientes únicos e valor_por_cliente, e identificar cidade_maior_valor.',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["subtotal"] = vendas["quantidade"] * vendas["preco"]

# Passo 1: a junção entre vendas e clientes já está pronta
juntas = pd.merge(vendas, clientes, left_on="cliente_id", right_on="id")

# Passo 2: agrupa por "cidade" com .agg(faturacao=("subtotal", "sum"), clientes=("cliente_id", "nunique"))
por_cidade = None

# Passo 3: cria a coluna por_cidade["valor_por_cliente"] = por_cidade["faturacao"] / por_cidade["clientes"]
# ...

# Passo 4: guarda a cidade com o maior valor_por_cliente (.idxmax())
cidade_maior_valor = None
print(por_cidade)
print(cidade_maior_valor)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["subtotal"] = vendas["quantidade"] * vendas["preco"]

juntas = pd.merge(vendas, clientes, left_on="cliente_id", right_on="id")
por_cidade = juntas.groupby("cidade").agg(faturacao=("subtotal", "sum"), clientes=("cliente_id", "nunique"))
por_cidade["valor_por_cliente"] = por_cidade["faturacao"] / por_cidade["clientes"]
cidade_maior_valor = por_cidade["valor_por_cliente"].idxmax()
print(por_cidade.round(2))
print(cidade_maior_valor)`,
      successInsight:
        'Nem sempre a cidade que mais fatura é a que tem os clientes mais valiosos — este indicador mostra à Mercearia do Bairro onde cada cliente fidelizado rende mais.',
      hints: [
        'Agrupar por cidade com duas métricas diferentes (soma da faturação e contagem de clientes únicos) permite calcular depois o valor médio gasto por cliente.',
        'Usa .groupby("cidade").agg(...) com "sum" em "subtotal" e "nunique" em "cliente_id"; a seguir cria a nova coluna dividindo as duas colunas de por_cidade.',
        'Escreve por_cidade = juntas.groupby("cidade").agg(faturacao=("subtotal", "sum"), clientes=("cliente_id", "nunique")), por_cidade["valor_por_cliente"] = por_cidade["faturacao"] / por_cidade["clientes"] e cidade_maior_valor = por_cidade["valor_por_cliente"].idxmax().',
      ],
      checks: [
        {
          label: 'Constrói por_cidade com faturação e clientes únicos por cidade',
          expr: 'hasattr(por_cidade, "loc") and len(por_cidade) == 6 and int(por_cidade.loc["Lisboa", "clientes"]) == 26',
          actualExpr: 'por_cidade',
          hint: 'Conta clientes com ("cliente_id", "nunique"): "count" contaria vendas.',
        },
        {
          label: 'Calcula valor_por_cliente e identifica cidade_maior_valor',
          expr: 'cidade_maior_valor == "Braga" and abs(float(por_cidade.loc["Braga", "valor_por_cliente"]) - 254.18) < 0.01',
          actualExpr: 'cidade_maior_valor',
          hint: 'por_cidade["valor_por_cliente"].idxmax()',
        },
        {
          label: 'Funciona com outros clientes',
          expr: 'correr_com(clientes=pd.DataFrame({"id": list(range(1, 121)), "nome": ["x"] * 120, "cidade": ["Faro"] * 60 + ["Évora"] * 60}))["cidade_maior_valor"] in ("Faro", "Évora")',
          actualExpr:
            'correr_com(clientes=pd.DataFrame({"id": list(range(1, 121)), "nome": ["x"] * 120, "cidade": ["Faro"] * 60 + ["Évora"] * 60})).get("cidade_maior_valor")',
          hint: 'Não escrevas "Braga" à mão: usa .idxmax().',
        },
      ],
    },
    {
      title: 'O melhor mês de cada categoria',
      description:
        'Junta a categoria às vendas (dados/produtos.csv) e cria mes = data.str.slice(5, 7). Em matriz_mes guarda a tabela dinâmica categoria × mês com a soma do subtotal. Em melhor_mes guarda, para cada categoria, o mês com maior faturação (usa .idxmax(axis=1)).',
      starterCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
vendas["subtotal"] = vendas["quantidade"] * vendas["preco"]
vendas["mes"] = vendas["data"].str.slice(5, 7)

matriz_mes = None
melhor_mes = None
print(melhor_mes)`,
      solutionCode: `import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
produtos = pd.read_csv("dados/produtos.csv")
vendas["subtotal"] = vendas["quantidade"] * vendas["preco"]
vendas["mes"] = vendas["data"].str.slice(5, 7)

juntas = pd.merge(vendas, produtos[["id", "categoria"]], left_on="produto_id", right_on="id")
matriz_mes = juntas.pivot_table(index="categoria", columns="mes", values="subtotal", aggfunc="sum")
melhor_mes = matriz_mes.idxmax(axis=1)
print(melhor_mes)`,
      successInsight:
        'Mapear o mês de pico de cada categoria permite à Mercearia do Bairro antecipar encomendas sazonais — das bebidas no verão aos cabazes de mercearia no Natal.',
      hints: [
        'As colunas subtotal e mes já existem em vendas; falta apenas trazer a categoria dos produtos e organizar os totais numa tabela com categorias nas linhas e meses nas colunas.',
        'Depois do merge com produtos[["id", "categoria"]], cria matriz_mes com .pivot_table(...) e procura o máximo ao longo das colunas de cada linha.',
        'Usa matriz_mes = juntas.pivot_table(index="categoria", columns="mes", values="subtotal", aggfunc="sum") e melhor_mes = matriz_mes.idxmax(axis=1).',
      ],
      checks: [
        {
          label: 'Constrói matriz_mes com categorias nas linhas e meses nas colunas',
          expr: 'hasattr(matriz_mes, "shape") and tuple(matriz_mes.shape) == (6, 12)',
          actualExpr: 'getattr(matriz_mes, "shape", matriz_mes)',
          hint: 'juntas.pivot_table(index="categoria", columns="mes", values="subtotal", aggfunc="sum")',
        },
        {
          label: 'Identifica o melhor_mes de faturação para cada categoria',
          expr: 'melhor_mes is not None and melhor_mes["Mercearia"] == "12" and melhor_mes["Frutaria"] == "12" and melhor_mes["Bebidas"] == "07" and melhor_mes["Charcutaria"] == "09"',
          actualExpr: 'melhor_mes',
          hint: 'idxmax(axis=1) procura o maior valor em cada linha e devolve o nome da coluna.',
        },
      ],
    },
  ],
};
