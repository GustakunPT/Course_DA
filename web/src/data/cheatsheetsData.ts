import type { CheatsheetEntry } from './types';

export const cheatsheets: CheatsheetEntry[] = [
  // =========================================================================
  // PYTHON
  // =========================================================================
  {
    category: 'Python',
    topic: 'Decidir caminhos com if / elif / else',
    syntax: 'if total >= 50:\n    desconto = 10\nelif total >= 20:\n    desconto = 5\nelse:\n    desconto = 0',
    description:
      'Aplica faixas de regras de negócio (descontos, portes ou alertas) testando da condição mais exigente para a menor.',
    whenToUse:
      'Quando uma regra depende de patamares ou categorias exclusivas (portes, escalões de desconto, classificação de vendas).',
    gotcha: 'Se puseres >= 20 antes de >= 50, uma compra de 60 € entra logo no primeiro ramo e nunca recebe os 10%.',
    tryEngine: 'python',
    trySnippet:
      'for total in [12.0, 25.0, 60.0]:\n    if total >= 50:\n        desconto = 10\n    elif total >= 20:\n        desconto = 5\n    else:\n        desconto = 0\n    print(f"{total:.2f} € -> {desconto}% desconto")',
  },
  {
    category: 'Python',
    topic: 'Percorrer listas e somar com ciclo for',
    syntax: 'total = 0\nfor produto, qtd, preco in carrinho:\n    total += qtd * preco',
    description: 'Itera sobre registos ou linhas desempacotando cada elemento e acumulando um total.',
    whenToUse:
      'Quando tens uma coleção finita (linhas de um talão, ficheiros ou categorias) para transformar ou somar.',
    gotcha: 'Inicializar total = 0 dentro do for faz a soma voltar a zero em cada volta e devolve só o último valor.',
    tryEngine: 'python',
    trySnippet:
      'carrinho = [("Pão", 4, 0.25), ("Leite", 2, 0.89), ("Café", 1, 3.40)]\ntotal = 0.0\nfor produto, qtd, preco in carrinho:\n    total += qtd * preco\nprint(f"Total do carrinho: {total:.2f} €")',
  },
  {
    category: 'Python',
    topic: 'Criar funções reutilizáveis (def e return)',
    syntax: 'def aplicar_iva(valor, taxa=0.23):\n    return round(valor * (1 + taxa), 2)',
    description: 'Empacota uma regra de negócio com parâmetros opcionais para testar e reutilizar sem duplicar código.',
    whenToUse:
      'Sempre que repetes o mesmo cálculo ou limpeza em vários sítios do script ou queres testá-lo isoladamente.',
    gotcha: 'Usar print() em vez de return mostra o número no ecrã mas devolve None para o resto do programa.',
    tryEngine: 'python',
    trySnippet:
      'def aplicar_iva(valor, taxa=0.23):\n    return round(valor * (1 + taxa), 2)\n\nprint("Normal (23%):", aplicar_iva(10.0))\nprint("Reduzido (6%):", aplicar_iva(10.0, 0.06))',
  },
  {
    category: 'Python',
    topic: 'Formatar texto e moeda com f-strings',
    syntax: 'f"{produto}: {valor:,.2f} € ({quota:.1%})"',
    description: 'Insere variáveis diretamente no texto com controlo exato de casas decimais e percentagens.',
    whenToUse: 'Para imprimir resumos executivos, etiquetas de preço, títulos de gráficos ou linhas de README.',
    gotcha: 'Sem o prefixo f antes das aspas, o Python imprime literalmente "{valor:.2f}" em vez do número.',
    tryEngine: 'python',
    trySnippet:
      'produto = "Azeite"\nfaturacao = 6262.5\nquota = 6262.5 / 26902.89\nprint(f"{produto}: {faturacao:,.2f} € ({quota:.1%} da loja)")',
  },
  {
    category: 'Python',
    topic: 'Tratar erros sem parar o lote (try / except)',
    syntax: 'try:\n    preco = float(valor)\nexcept ValueError:\n    preco = None',
    description: 'Captura exceções específicas em registos corrompidos para isolar falhas sem rebentar o pipeline.',
    whenToUse:
      'Ao ler dados externos (APIs JSON, CSVs sujos ou inputs manuais) onde uma linha má não pode travar o lote todo.',
    gotcha: 'Usar except: nu sem especificar o erro (ValueError, KeyError) esconde bugs reais de programação.',
    tryEngine: 'python',
    trySnippet:
      'brutos = ["2.35", "N/A", "0.89", "erro"]\nlimpos, falhas = [], 0\nfor v in brutos:\n    try:\n        limpos.append(float(v))\n    except ValueError:\n        falhas += 1\nprint("Válidos:", limpos, "| Ignorados:", falhas)',
  },
  {
    category: 'Python',
    topic: 'Converter texto com vírgula para float',
    syntax: 'float(texto.strip().replace(",", "."))',
    description: 'Limpa espaços nas pontas e converte decimais europeus como "2,35" sem erro.',
    whenToUse: 'Quando recebes preços ou quantidades em formato europeu exportados do Excel ou de terminais de caixa.',
    gotcha:
      'Chamar float("2,35") diretamente lança ValueError — substitui sempre a vírgula por ponto antes de converter.',
    tryEngine: 'python',
    trySnippet: 'preco = float(" 2,35 ".strip().replace(",", "."))\nprint(preco, type(preco).__name__)',
  },
  {
    category: 'Python',
    topic: 'Acumulador em dicionário com .get()',
    syntax: 'totais[chave] = totais.get(chave, 0) + valor',
    description: 'Soma quantidades ou faturação por produto em Python puro sem KeyError.',
    whenToUse: 'Para agrupar e contar ocorrências ou somas por chave (equivalente ao GROUP BY do SQL em Python puro).',
    gotcha:
      'Escrever totais[chave] += valor sem verificar a chave lança KeyError na primeira vez que o produto aparece.',
    tryEngine: 'python',
    trySnippet:
      'totais = {}\nfor p, q in [("Pão", 3), ("Leite", 2), ("Pão", 5)]:\n    totais[p] = totais.get(p, 0) + q\nprint(totais)',
  },
  {
    category: 'Python',
    topic: 'Ler CSV com DictReader',
    syntax: 'with open("dados/vendas.csv", encoding="utf-8") as f:\n    linhas = list(csv.DictReader(f))',
    description: 'Lê cada registo como um dicionário indexado pelos nomes das colunas.',
    whenToUse: 'Quando precisas de processar CSVs em Python puro sem depender de bibliotecas externas.',
    gotcha:
      'O csv.DictReader devolve todos os campos como texto (str) — converte sempre com int() ou float() antes de somar.',
    tryEngine: 'python',
    trySnippet:
      'import csv\nwith open("dados/produtos.csv", encoding="utf-8") as f:\n    print(list(csv.DictReader(f))[:3])',
  },

  // =========================================================================
  // SQL
  // =========================================================================
  {
    category: 'SQL',
    topic: 'Filtrar valores em falta (NULL)',
    syntax: 'WHERE coluna IS NULL\n-- Substituir NULL por valor padrão:\nCOALESCE(coluna, 0)',
    description: 'Identifica células vazias com IS NULL ou preenche valores em falta com COALESCE.',
    whenToUse:
      'Sempre que procuras registos incompletos ou precisas de evitar que um NULL estrague uma soma ou concatenação.',
    gotcha:
      'Escrever WHERE coluna = NULL nunca devolve linhas, porque NULL representa "desconhecido" e não é igual a nada.',
    tryEngine: 'sql',
    trySnippet: 'SELECT COUNT(*) AS sem_quantidade\nFROM vendas_sujas\nWHERE quantidade IS NULL;',
  },
  {
    category: 'SQL',
    topic: 'Agregação com filtro de grupo (HAVING)',
    syntax: 'SELECT produto, SUM(quantidade) AS un\nFROM vendas\nGROUP BY produto\nHAVING SUM(quantidade) > 850;',
    description: 'Agrupa linhas por categoria ou produto e filtra apenas os grupos que passam uma meta.',
    whenToUse: 'Quando queres filtrar com base num total, contagem ou média calculada pelo GROUP BY.',
    gotcha:
      'Colocar SUM() ou COUNT() no WHERE dá erro: WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois.',
    tryEngine: 'sql',
    trySnippet:
      'SELECT produto, SUM(quantidade) AS unidades\nFROM vendas\nGROUP BY produto\nHAVING SUM(quantidade) > 850\nORDER BY unidades DESC;',
  },
  {
    category: 'SQL',
    topic: 'Cruzar Factos e Dimensões (INNER JOIN)',
    syntax:
      'SELECT c.cidade, ROUND(SUM(v.quantidade * v.preco), 2)\nFROM vendas v\nINNER JOIN clientes c ON c.id = v.cliente_id\nGROUP BY c.cidade;',
    description: 'Junta as vendas às fichas de clientes ou produtos para agregar métricas por atributos de dimensão.',
    whenToUse:
      'Quando a métrica está numa tabela de factos (vendas) mas o atributo de filtro/agrupamento está numa dimensão (cidade, categoria).',
    gotcha:
      'Esquecer a cláusula ON ou ligar colunas erradas multiplica silenciosamente as linhas e inflaciona a faturação.',
    tryEngine: 'sql',
    trySnippet:
      'SELECT c.cidade, ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao_eur\nFROM vendas v\nINNER JOIN clientes c ON c.id = v.cliente_id\nGROUP BY c.cidade\nORDER BY faturacao_eur DESC;',
  },
  {
    category: 'SQL',
    topic: 'Encontrar registos sem correspondência (Anti-Join)',
    syntax:
      "SELECT c.*\nFROM clientes c\nLEFT JOIN vendas v\n  ON v.cliente_id = c.id AND v.produto = 'Azeite'\nWHERE v.cliente_id IS NULL;",
    description:
      'Descobre registos que nunca tiveram evento correspondente (ex.: clientes que nunca compraram um artigo).',
    whenToUse: 'Para campanhas de ativação, auditoria de chaves órfãs ou encontrar produtos parados sem vendas.',
    gotcha: "Pôr v.produto = 'Azeite' no WHERE em vez do ON elimina os NULL e transforma o LEFT JOIN num INNER JOIN.",
    tryEngine: 'sql',
    trySnippet:
      "SELECT c.id, c.nome, c.cidade\nFROM clientes c\nLEFT JOIN vendas v\n  ON v.cliente_id = c.id AND v.produto = 'Azeite'\nWHERE v.cliente_id IS NULL;",
  },
  {
    category: 'SQL',
    topic: 'Acumulado anual com Window Function',
    syntax: 'SUM(faturacao_mes) OVER (\n  ORDER BY mes\n)',
    description: 'Calcula soma acumulada linha a linha mantendo todos os meses visíveis.',
    whenToUse: 'Para gráficos de evolução acumulada (YTD), curvas de Pareto/ABC ou metas progressivas ao longo do ano.',
    gotcha:
      'Sem ORDER BY dentro do OVER(), a função devolve o total global repetido em todas as linhas em vez do acumulado.',
    tryEngine: 'sql',
    trySnippet:
      'WITH m AS (\n  SELECT SUBSTR(data, 1, 7) AS mes, ROUND(SUM(quantidade * preco), 2) AS fat\n  FROM vendas\n  GROUP BY 1\n)\nSELECT mes, fat, ROUND(SUM(fat) OVER (ORDER BY mes), 2) AS acumulado\nFROM m;',
  },
  {
    category: 'SQL',
    topic: 'Ranking com empates: ROW_NUMBER, RANK e DENSE_RANK',
    syntax: 'DENSE_RANK() OVER (\n  PARTITION BY categoria\n  ORDER BY unidades DESC\n)',
    description: 'Numera posições dentro de cada grupo para extrair Top N por categoria ou deduplicar registos.',
    whenToUse:
      'Para obter o 1.º ou 2.º produto de cada categoria, ou ficar apenas com a última compra de cada cliente.',
    gotcha: 'Não podes filtrar WHERE pos <= 2 na mesma query da Window Function — envolve-a primeiro numa CTE.',
    tryEngine: 'sql',
    trySnippet:
      'WITH u AS (\n  SELECT p.categoria, p.nome, SUM(v.quantidade) AS unidades\n  FROM vendas v\n  JOIN produtos p ON p.id = v.produto_id\n  GROUP BY p.categoria, p.nome\n)\nSELECT *, DENSE_RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC) AS pos\nFROM u\nORDER BY categoria, pos;',
  },
  {
    category: 'SQL',
    topic: 'Comparar com o mês anterior (LAG)',
    syntax: 'LAG(faturacao) OVER (\n  ORDER BY mes\n) AS mes_anterior',
    description: 'Vai buscar o valor da linha anterior para calcular variações mês a mês (MoM) sem self-join.',
    whenToUse: 'Para medir crescimento mensal, detetar quebras súbitas ou calcular dias entre compras consecutivas.',
    gotcha: 'Na primeira linha da série (ex.: janeiro), LAG devolve NULL porque não existe linha anterior.',
    tryEngine: 'sql',
    trySnippet:
      'WITH m AS (\n  SELECT SUBSTR(data, 1, 7) AS mes, ROUND(SUM(quantidade * preco), 2) AS faturacao\n  FROM vendas\n  GROUP BY mes\n)\nSELECT mes, faturacao, ROUND(faturacao - LAG(faturacao) OVER (ORDER BY mes), 2) AS variacao\nFROM m;',
  },
  {
    category: 'SQL',
    topic: 'Datas noutros motores SQL (além de SQLite)',
    syntax:
      "-- SQLite:     strftime('%Y-%m', data)\n-- PostgreSQL: TO_CHAR(data, 'YYYY-MM')  ou  DATE_TRUNC('month', data)\n-- BigQuery:   FORMAT_DATE('%Y-%m', data)\n-- SQL Server: FORMAT(data, 'yyyy-MM')",
    description: 'A lógica de agrupar por mês é igual em todo o lado; só muda o nome da função de data de cada motor.',
    whenToUse: 'Quando migras queries da bancada SQLite para PostgreSQL, BigQuery ou SQL Server numa empresa.',
    gotcha:
      "Em filtros WHERE sobre tabelas grandes, evita funções na coluna (preferir data >= '2025-10-01' AND data < '2026-01-01') para não perder índices.",
  },

  // =========================================================================
  // PANDAS
  // =========================================================================
  {
    category: 'Pandas',
    topic: 'Filtro múltiplo e .isin()',
    syntax: 'df[\n    df["produto"].isin(["Azeite", "Queijo"])\n    & (df["quantidade"] >= 3)\n]',
    description: 'Combina pertença a uma lista e comparações numéricas sobre um DataFrame.',
    whenToUse:
      'Quando precisas de fatiar uma tabela por várias condições simultâneas (produto + quantidade + período).',
    gotcha:
      'Usar and/or em vez de &/|, ou esquecer os parênteses à volta de cada comparação, dispara ValueError/TypeError.',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf[df["produto"].isin(["Azeite", "Queijo"]) & (df["quantidade"] >= 4)].head(8)',
  },
  {
    category: 'Pandas',
    topic: 'Agrupamento múltiplo nomeado (.agg)',
    syntax:
      'df.groupby("produto", as_index=False).agg(\n    unidades=("quantidade", "sum"),\n    preco_medio=("preco", "mean"),\n)',
    description: 'Calcula várias métricas num só agrupamento já com nomes finais de coluna limpos.',
    whenToUse: 'Para produzir tabelas-resumo prontas a exportar, cruzar ou transformar em gráficos.',
    gotcha: 'Usar "count" em cliente_id conta linhas de venda repetidas; para clientes únicos usa sempre "nunique".',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf["sub"] = df["quantidade"] * df["preco"]\ndf.groupby("produto", as_index=False).agg(unidades=("quantidade", "sum"), faturacao=("sub", "sum")).sort_values("faturacao", ascending=False).head(6)',
  },
  {
    category: 'Pandas',
    topic: 'Pipeline de limpeza de CSV sujo',
    syntax:
      'df["produto"] = df["produto"].str.strip().str.capitalize()\ndf["preco"] = pd.to_numeric(df["preco"].astype(str).str.replace(",", "."), errors="coerce")\ndf = df.drop_duplicates().dropna(subset=["produto", "quantidade"])',
    description:
      'Normaliza texto e decimais antes de remover duplicados exatos e linhas com células críticas em falta.',
    whenToUse: 'No início de qualquer análise sobre ficheiros manuais, exportações de ERP ou dados externos.',
    gotcha:
      'Correr drop_duplicates() antes de limpar espaços e maiúsculas deixa passar duplicados disfarçados como " Pão" e "pão".',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\nsujas = pd.read_csv("dados/vendas_sujas.csv")\nsujas["produto"] = sujas["produto"].str.strip().str.capitalize()\nsujas["preco"] = pd.to_numeric(sujas["preco"].astype(str).str.replace(",", "."), errors="coerce")\nsujas.drop_duplicates().dropna()',
  },
  {
    category: 'Pandas',
    topic: 'Tabela de contagens (pd.crosstab)',
    syntax: 'pd.crosstab(df["fim_de_semana"], df["produto"])',
    description: 'Conta quantas vezes aparece cada combinação de dois valores categóricos.',
    whenToUse:
      'Para cruzar duas categorias (ex.: fim de semana × produto) ou preparar a tabela de contingência do Qui-quadrado.',
    gotcha: 'Por omissão conta frequências absolutas; para proporções por linha passa normalize="index".',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf["fim_de_semana"] = pd.to_datetime(df["data"]).dt.day_of_week >= 5\nprint(pd.crosstab(df["fim_de_semana"], df["produto"]).iloc[:, :5])',
  },
  {
    category: 'Pandas',
    topic: 'Matriz com pivot_table',
    syntax:
      'df.pivot_table(\n    values="sub",\n    index="produto",\n    columns="mes",\n    aggfunc="sum",\n    fill_value=0,\n)',
    description: 'Transforma linhas longas numa matriz cruzada (como uma Tabela Dinâmica do Excel).',
    whenToUse: 'Para comparar categorias ao longo dos meses, cidades × categorias ou construir heatmaps.',
    gotcha: 'Sem fill_value=0, combinações sem vendas aparecem como NaN e propagam-se em somas ou diferenças.',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf["sub"] = df["quantidade"] * df["preco"]\ndf["mes"] = df["data"].str.slice(5, 7)\nprint(df.pivot_table(values="sub", index="produto", columns="mes", aggfunc="sum", fill_value=0).round(0).iloc[:5, :6])',
  },
  {
    category: 'Pandas',
    topic: 'Total do grupo em cada linha (.transform)',
    syntax: 'df["total_dia"] = df.groupby("data")["sub"].transform("sum")',
    description: 'Calcula o total do grupo mantendo o mesmo número de linhas da tabela original.',
    whenToUse:
      'Para calcular o peso % de cada linha dentro do seu dia/categoria ou a diferença face à média do grupo (ANOVA).',
    gotcha:
      'Usar .sum() em vez de .transform("sum") encolhe o resultado para 1 linha por grupo e desalinharia ao atribuir na coluna.',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf["sub"] = df["quantidade"] * df["preco"]\ndf["quota_dia_pct"] = df["sub"] / df.groupby("data")["sub"].transform("sum") * 100\nprint(df[["data", "produto", "sub", "quota_dia_pct"]].head())',
  },

  // =========================================================================
  // NUMPY & GRÁFICOS
  // =========================================================================
  {
    category: 'NumPy & Gráficos',
    topic: 'Contas com a coluna inteira (arrays NumPy)',
    syntax: 'precos = produtos["preco"].to_numpy()\nnp.round(precos * 1.23, 2)',
    description: 'Vetoriza a mesma operação matemática sobre todos os valores de uma vez, sem ciclos for.',
    whenToUse: 'Quando queres aplicar fórmulas matemáticas, simulações ou matrizes com rapidez e código limpo.',
    gotcha:
      'Multiplicar uma lista Python ([1, 2] * 2) repete a lista ([1, 2, 1, 2]); só arrays NumPy multiplicam elemento a elemento.',
    tryEngine: 'python',
    trySnippet:
      'import numpy as np\nimport pandas as pd\nprecos = pd.read_csv("dados/produtos.csv")["preco"].to_numpy()\nprint(np.round(precos * 1.23, 2), precos.mean())',
  },
  {
    category: 'NumPy & Gráficos',
    topic: 'Números aleatórios reprodutíveis',
    syntax: 'rng = np.random.default_rng(42)\nrng.choice(valores, size=50, replace=True)',
    description: 'Gera amostras aleatórias controladas por uma semente fixa para resultados 100% reprodutíveis.',
    whenToUse: 'Em bootstrap, testes de permutação, amostragem para auditoria ou divisão treino/teste.',
    gotcha: 'Passar replace=False num bootstrap do tamanho da amostra devolve sempre exatamente os mesmos números.',
    tryEngine: 'python',
    trySnippet: 'import numpy as np\nrng = np.random.default_rng(42)\nprint(rng.choice([1, 2, 3, 4, 5, 6], size=10))',
  },
  {
    category: 'NumPy & Gráficos',
    topic: 'Barras horizontais honestas (matplotlib)',
    syntax:
      'fig, ax = plt.subplots()\nax.barh(nomes, valores)\nax.set_xlim(left=0)\nax.set_title("A conclusão numa frase")',
    description: 'Compara categorias com barras horizontais legíveis, eixo no zero e título de conclusão.',
    whenToUse: 'Para rankings de produtos, categorias ou cidades — especialmente quando os nomes são compridos.',
    gotcha:
      'Cortar o eixo fora do zero exagera diferenças pequenas; em barh, o primeiro item vai para baixo (ordena crescente).',
    tryEngine: 'python',
    trySnippet:
      'import matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(6, 3))\nax.barh(["Padaria", "Bebidas", "Mercearia"], [205.5, 1965.8, 13879.84])\nax.set_xlim(left=0)\nax.set_title("A Mercearia vale mais de metade da faturação")\nfig.tight_layout()',
  },
  {
    category: 'NumPy & Gráficos',
    topic: 'Histograma de uma distribuição',
    syntax:
      'fig, ax = plt.subplots()\nax.hist(valores, bins=30)\nax.set_title("Muitas vendas pequenas, poucas grandes")',
    description: 'Revela a forma dos dados: assimetria, caudas longas, outliers e onde se concentra a maioria.',
    whenToUse: 'Antes de escolher entre média ou mediana e antes de correr testes estatísticos paramétricos.',
    gotcha: 'Poucos bins escondem padrões; bins a mais criam ruído visual — testa 20 a 30 intervalos primeiro.',
    tryEngine: 'python',
    trySnippet:
      'import pandas as pd\nimport matplotlib.pyplot as plt\ndf = pd.read_csv("dados/vendas.csv")\nfig, ax = plt.subplots(figsize=(6, 3))\nax.hist(df["quantidade"] * df["preco"], bins=30)\nax.set_title("Muitas vendas pequenas, poucas grandes")\nfig.tight_layout()',
  },

  // =========================================================================
  // ESTATÍSTICA
  // =========================================================================
  {
    category: 'Estatística',
    topic: 'Intervalo de confiança a 95% da média',
    syntax: 'ep = s.std() / math.sqrt(len(s))\nic = (s.mean() - 1.96 * ep, s.mean() + 1.96 * ep)',
    description: 'Quantifica a incerteza da média amostral com uma margem de erro clara em euros.',
    whenToUse:
      'Sempre que apresentas uma média de amostra ou inquérito e precisas de mostrar a precisão da estimativa.',
    gotcha: 'Para cortar a margem de erro para metade não basta duplicar a amostra — precisas de 4× mais observações.',
    tryEngine: 'python',
    trySnippet:
      'import math\nimport pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ns = df["quantidade"] * df["preco"]\nep = s.std() / math.sqrt(len(s))\nprint(f"{s.mean():.2f} € (IC 95%: {s.mean() - 1.96 * ep:.2f} € a {s.mean() + 1.96 * ep:.2f} €)")',
  },
  {
    category: 'Estatística',
    topic: 'Teste A/B de duas médias',
    syntax:
      't = (a.mean() - b.mean()) / math.sqrt(a.var() / len(a) + b.var() / len(b))\np = math.erfc(abs(t) / math.sqrt(2))',
    description:
      'Avalia se a diferença entre duas médias (ex.: fim de semana vs dias úteis) ultrapassa o ruído do acaso.',
    whenToUse: 'Para comparar ticket médio, tempo de entrega ou valor por pedido entre dois grupos independentes.',
    gotcha:
      'p >= 0.05 não prova que os grupos são iguais — diz apenas que a amostra atual não chegou para provar diferença.',
    tryEngine: 'python',
    trySnippet:
      'import math\nimport pandas as pd\ndf = pd.read_csv("dados/vendas.csv")\ndf["sub"] = df["quantidade"] * df["preco"]\nfds = pd.to_datetime(df["data"]).dt.day_of_week >= 5\na, b = df[fds]["sub"], df[~fds]["sub"]\nt = (a.mean() - b.mean()) / math.sqrt(a.var() / len(a) + b.var() / len(b))\nprint(round(t, 2), round(math.erfc(abs(t) / math.sqrt(2)), 3))',
  },
  {
    category: 'Estatística',
    topic: 'Teste A/B de duas proporções e tamanho de amostra',
    syntax:
      'z = (p_a - p_b) / math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))\nn = (1.96 + 0.84) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2',
    description:
      'Testa taxas de conversão ou cancelamento (sim/não) e calcula quantos casos precisas antes de arrancar.',
    whenToUse: 'Para comparar taxas de clique, adesão a cartão de cliente ou cancelamentos entre duas versões.',
    gotcha: 'Espreitar o p-valor todos os dias e parar logo que desce abaixo de 0.05 multiplica falsos positivos.',
    tryEngine: 'python',
    trySnippet:
      'import math\nconv_a, n_a, conv_b, n_b = 500, 10_000, 560, 10_000\np = (conv_a + conv_b) / (n_a + n_b)\nz = (conv_b / n_b - conv_a / n_a) / math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))\nprint(round(z, 2), round(math.erfc(abs(z) / math.sqrt(2)), 3))',
  },
  {
    category: 'Estatística',
    topic: 'Regressão linear com numpy',
    syntax: 'X = np.column_stack([np.ones(n), x1, x2])\ncoef = np.linalg.lstsq(X, y, rcond=None)[0]',
    description: 'Estima o impacto isolado de cada fator sobre uma variável numérica (mantendo os outros constantes).',
    whenToUse:
      'Para separar efeitos misturados (ex.: clientes vs fim de semana vs Natal) e prever cenários dentro do histórico.',
    gotcha:
      'Esquecer np.ones(n) força a reta a passar na origem; e usa R² ajustado (não R² simples) para comparar modelos.',
    tryEngine: 'python',
    trySnippet:
      'import numpy as np\nx = np.array([1, 2, 3, 4, 5])\ny = np.array([3.1, 4.9, 7.2, 8.8, 11.1])\nX = np.column_stack([np.ones(len(x)), x])\nprint(np.linalg.lstsq(X, y, rcond=None)[0])',
  },

  // =========================================================================
  // GIT
  // =========================================================================
  {
    category: 'Git',
    topic: 'Ver o que mudou antes de gravar',
    syntax: 'git status\ngit diff',
    description: 'O status mostra que ficheiros mudaram; o diff mostra cada linha adicionada ou apagada.',
    whenToUse: 'Antes de cada git add e git commit, ou ao retomar um projeto no dia seguinte.',
    gotcha:
      'Fazer git add . sem correr git status antes é a forma mais comum de enviar rascunhos ou ficheiros privados por engano.',
    tryEngine: 'git',
    trySnippet: 'git init\ngit status\ngit diff',
  },
  {
    category: 'Git',
    topic: 'Criar ramo, gravar e fundir no main',
    syntax:
      'git switch -c nova-analise\ngit add .\ngit commit -m "Adiciona KPI"\ngit switch main\ngit merge nova-analise',
    description: 'Fluxo seguro de trabalho num ramo isolado para testar ideias sem partir o relatório principal.',
    whenToUse: 'Sempre que inicias uma análise nova, uma limpeza grande ou uma correção num projeto em equipa.',
    gotcha:
      'O git merge corre sempre no ramo de destino — se te esqueceres de git switch main antes, não integras nada em main.',
    tryEngine: 'git',
    trySnippet:
      'git init\ngit switch -c nova-analise\ngit add .\ngit commit -m "Adiciona KPI de faturacao"\ngit switch main\ngit merge nova-analise\ngit log',
  },
  {
    category: 'Git',
    topic: 'Deixar de seguir um ficheiro já gravado',
    syntax: 'echo "segredo.env" >> .gitignore\ngit rm --cached segredo.env',
    description: 'Remove um ficheiro do rastreio do Git mantendo a cópia local no teu disco.',
    whenToUse:
      'Quando alguém fez commit acidental de um CSV privado, log ou ficheiro de credenciais antes de o pôr no .gitignore.',
    gotcha:
      'O .gitignore sozinho não tira ficheiros já versionados; e se o segredo já foi para o GitHub, roda as chaves de imediato.',
  },

  // =========================================================================
  // BI & DAX
  // =========================================================================
  {
    category: 'BI & DAX',
    topic: 'Faturação linha a linha e Quota % em DAX',
    syntax:
      'Faturacao = SUMX(vendas, vendas[quantidade] * vendas[preco])\n\nQuota % = DIVIDE(\n    [Faturacao],\n    CALCULATE([Faturacao], ALL(produtos))\n)',
    description: 'Multiplica linha a linha com SUMX e calcula o peso percentual removendo o filtro do produto com ALL.',
    whenToUse: 'Em qualquer modelo Power BI para faturar vendas corretamente e mostrar quotas de categoria ou produto.',
    gotcha:
      'Fazer SUM(quantidade) * SUM(preco) multiplica totais em vez de linhas; usa sempre SUMX e DIVIDE (protege divisão por zero).',
  },
  {
    category: 'BI & DAX',
    topic: 'Filtrar uma medida (CALCULATE)',
    syntax: 'Faturacao Charcutaria = CALCULATE(\n    [Faturacao],\n    produtos[categoria] = "Charcutaria"\n)',
    description: 'Altera o contexto de filtro em que uma medida é avaliada — é a função mais importante do DAX.',
    whenToUse:
      'Para criar KPIs dedicados (ex.: vendas concluídas, faturação de um canal ou de uma categoria específica).',
    gotcha:
      'Um filtro direto em CALCULATE substitui o filtro existente nessa mesma coluna; valida sempre 2 totais contra SQL.',
  },
  {
    category: 'BI & DAX',
    topic: 'Acumulado do ano e ano anterior',
    syntax:
      'Faturacao YTD = TOTALYTD([Faturacao], calendario[data])\n\nFaturacao Ano Anterior = CALCULATE(\n    [Faturacao],\n    SAMEPERIODLASTYEAR(calendario[data])\n)',
    description: 'Calcula acumulados anuais e comparações homólogas (YoY) usando funções de Time Intelligence.',
    whenToUse: 'Em relatórios mensais para comparar o ritmo atual contra o mesmo período do ano passado.',
    gotcha: 'Exige uma tabela Calendário contínua (sem dias em falta) marcada como Tabela de Datas e ligada às vendas.',
  },

  // =========================================================================
  // EXCEL
  // =========================================================================
  {
    category: 'Excel',
    topic: 'Cruzar colunas entre tabelas (PROCX / XLOOKUP)',
    syntax:
      '=PROCX([@produto_id]; Produtos[id]; Produtos[categoria]; "Sem categoria")\n-- Inglês: =XLOOKUP([@produto_id], Produtos[id], Produtos[categoria], "Sem categoria")',
    description:
      'Procura uma chave noutra tabela e traz a coluna correspondente — o equivalente ao LEFT JOIN no Excel.',
    whenToUse: 'Quando precisas de enriquecer uma folha de vendas com a categoria do produto ou a cidade do cliente.',
    gotcha:
      'Espaços invisíveis ou ID guardado como texto numa folha e número na outra devolvem #N/D — limpa os tipos primeiro.',
  },
  {
    category: 'Excel',
    topic: 'Somar com múltiplos critérios (SOMA.SE.S / SUMIFS)',
    syntax:
      '=SOMA.SE.S(Vendas[Subtotal]; Vendas[produto]; "Leite"; Vendas[estado]; "Concluído")\n-- Inglês: =SUMIFS(Vendas[Subtotal], Vendas[produto], "Leite", Vendas[estado], "Concluído")',
    description: 'Soma uma coluna numérica apenas nas linhas que cumprem uma ou várias condições em simultâneo.',
    whenToUse: 'Para construir quadros de resumo executivo fixos (ex.: faturação concluída por produto e por mês).',
    gotcha:
      'Todos os intervalos (soma e critérios) têm de ter exatamente o mesmo número de linhas, senão dá erro #VALOR!.',
  },
  {
    category: 'Excel',
    topic: 'Classificar linhas com condições (SE / IF)',
    syntax:
      '=SE([@Subtotal]>=50; "Grande"; SE([@Subtotal]>=20; "Média"; "Pequena"))\n-- Inglês: =IF([@Subtotal]>=50, "Grande", IF([@Subtotal]>=20, "Média", "Pequena"))',
    description: 'Cria colunas de bandeiras, faixas de preço ou alertas de margem diretamente na tabela.',
    whenToUse: 'Quando queres segmentar vendas, sinalizar encomendas acima da meta ou marcar pedidos em risco.',
    gotcha:
      'Em Excel em português os argumentos separam-se por ponto e vírgula (;); testar o limite menor primeiro engole o maior.',
  },
  {
    category: 'Excel',
    topic: 'Resumir rapidamente com Tabela Dinâmica',
    syntax:
      '1. Converter intervalo em Tabela (Ctrl + T)\n2. Inserir > Tabela Dinâmica\n3. Linhas: categoria | Colunas: mês | Valores: Soma de Subtotal',
    description:
      'Cruza milhões de combinações em segundos sem escrever fórmulas manuais — igual ao pivot_table do pandas.',
    whenToUse:
      'Para explorar rapidamente faturação por categoria/mês, filtrar por canal com segmentações (slicers) e validar totais.',
    gotcha:
      'Incluir uma linha "TOTAL" manual no fundo dos dados duplica todos os números; e datas guardadas como texto não agrupam por mês.',
  },
  {
    category: 'Excel',
    topic: 'Destacar alertas com Formatação Condicional',
    syntax:
      'Base > Formatação Condicional > Escalas de Cor / Barras de Dados / Regras de Células\nEx.: destacar taxa de cancelamento > 10% a vermelho suave',
    description: 'Pinta automaticamente células fora da meta, picos ou quedas para leitura imediata em 5 segundos.',
    whenToUse:
      'Em tabelas de KPIs mensais, coortes de retenção ou matrizes onde queres guiar o olho da direção para o problema.',
    gotcha:
      'Pintar demasiadas cores cria ruído visual — usa no máximo 1 escala suave ou 1 cor de alerta, e combina com texto para daltonismo.',
  },
];
