// Cartões Relâmpago ("Explicado com calma") e erro típico real para todas as etapas de Pandas.
// Cada errorDemo é corrido nos testes em Pyodide para confirmar a mensagem real do Python/pandas.
import type { Lesson } from './types';

type Extra = Pick<Lesson, 'explained' | 'errorDemo'>;

export const pandasExplained: Record<string, Extra> = {
  'pd-01-dataframes': {
    explained: [
      '**Ideia em 10s:** Um **DataFrame** é a tabela inteira carregada em memória (`pd.read_csv(...)`). Em vez de ciclos `for`, aplicas contas vetorizadas a **colunas inteiras de uma só vez**.',
      '**Mini-exemplo:** `df["subtotal"] = df["quantidade"] * df["preco"]` multiplica as 5 078 vendas num milissegundo; `len(df)` conta linhas, `df.shape` dá `(5078, 6)` e `df["produto"].iloc[0]` lê a 1.ª célula.',
      "**Armadilha:** Escrever `df.shape()` com parênteses — `shape` e `columns` são **atributos** (guardam dados), não métodos! Chamar com `()` lança `TypeError: 'tuple' object is not callable`.",
      '**Na prática:** Começa sempre qualquer análise exploratória por 3 linhas: `df.shape`, `df.head()` e `df.isna().sum()` para conhecer o terreno antes de somar um único euro.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"produto": ["Pão"], "preco": [0.25]})\nprint(df.shape())',
      message: "TypeError: 'tuple' object is not callable",
      fix: '`df.shape` é um atributo que já guarda o tuplo `(linhas, colunas)` — escreve `df.shape` sem parênteses.',
    },
  },
  'pd-02-filtros': {
    explained: [
      '**Ideia em 10s:** Uma condição como `df["preco"] > 2` devolve uma coluna de `True`/`False` (**máscara booleana**). Para cruzar duas condições usas `&` (e) ou `|` (ou), sempre com parênteses em cada lado.',
      '**Mini-exemplo:** Com preços `[0.25, 3.40, 7.50]` e quantidades `[4, 2, 1]`, `(df["preco"] > 2) & (df["qtd"] >= 2)` devolve `[False, True, False]` — só a linha do meio passa pelo crivo.',
      '**Armadilha:** Usar `and` / `or` do Python normal (dá `ValueError: The truth value of a Series is ambiguous`) ou esquecer os parênteses em redor de cada comparação antes do `&`.',
      '**Na prática:** Dá nomes claros às máscaras (`mask_dez = df["data"] >= "2025-12-01"`) e usa `.isin(["Porto", "Gaia"])` para filtros legíveis em equipa.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"preco": [1.0, 5.0], "qtd": [2, 3]})\nfiltrado = df[df["preco"] > 2 and df["qtd"] > 1]',
      message: 'ValueError: The truth value of a Series is ambiguous',
      fix: 'Em pandas usa `&` (e), `|` (ou) e `~` (não), sempre com parênteses em cada condição: `df[(df["preco"] > 2) & (df["qtd"] > 1)]`.',
    },
  },
  'pd-03-texto-datas': {
    explained: [
      '**Ideia em 10s:** Os acessores `.str` e `.dt` aplicam operações de texto e calendário a **toda a coluna** de uma vez — sem precisar de nenhum ciclo `for`.',
      '**Mini-exemplo:** `produtos["nome"].str.contains("(kg)", regex=False).sum()` conta artigos ao quilo em 1 linha, e `pd.to_datetime(vendas["data"]).dt.month` extrai o mês (`1` a `12`) de todas as datas.',
      "**Armadilha:** Chamar `s.strip()` diretamente na Series (`AttributeError: 'Series' object has no attribute 'strip'`) em vez de `s.str.strip()`, ou esquecer `regex=False` quando procuras parênteses como `\"(kg)\"`.",
      '**Na prática:** Converter datas logo no arranque com `pd.to_datetime()` desbloqueia `.dt.month`, `.dt.day_of_week` e comparações temporais fiáveis em qualquer relatório sazonal.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ns = pd.Series([" Pão ", " Leite "])\nprint(s.strip())',
      message: "AttributeError: 'Series' object has no attribute 'strip'",
      fix: 'Métodos de texto numa coluna pandas precisam sempre do acessor `.str`: escreve `s.str.strip()`.',
    },
  },
  'pd-04-ordenacao-contagens': {
    explained: [
      '**Ideia em 10s:** `.value_counts()` conta frequências e já entrega tudo ordenado do maior para o menor; `.sort_values("col", ascending=False)` ordena um DataFrame inteiro por qualquer métrica.',
      '**Mini-exemplo:** Em `contagem = clientes["cidade"].value_counts()`, `contagem.index[0]` devolve o **nome** da cidade líder e `contagem.iloc[0]` devolve a **quantidade**; `normalize=True` mostra logo a percentagem.',
      '**Armadilha:** Passar um nome de coluna que não existe em `.sort_values("valor")` (`KeyError`), ou esquecer que `value_counts()` esconde valores vazios (`NaN`) a menos que uses `dropna=False`.',
      '**Na prática:** Na exploração inicial (EDA), `df["col"].value_counts(dropna=False)` revela em 2 segundos tanto os valores dominantes como eventuais erros de digitação ou vazios.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"cidade": ["Porto", "Lisboa"], "preco": [2.0, 5.0]})\ndf.sort_values("valor")',
      message: "KeyError: 'valor'",
      fix: 'A coluna `"valor"` não existe neste DataFrame (as colunas são `"cidade"` e `"preco"`). Confirma sempre `df.columns` antes de ordenar.',
    },
  },
  'pd-05-groupby-merge': {
    explained: [
      '**Ideia em 10s:** `pd.merge()` + `.groupby()` é o par `JOIN` + `GROUP BY` do pandas: primeiro trazes categoria ou cidade para cada venda, depois somas ou contas por grupo.',
      '**Mini-exemplo:** Quando as chaves têm nomes diferentes (`produto_id` vs `id`), usas `pd.merge(vendas, produtos, left_on="produto_id", right_on="id")` e depois `.groupby("categoria")["subtotal"].sum()`.',
      '**Armadilha:** Passar `on="produto_id"` quando a segunda tabela chama `id` à coluna (`KeyError: \'produto_id\'`), ou ignorar um aumento inesperado de linhas após o merge (chaves duplicadas!).',
      '**Na prática:** Confirma sempre `len(cruzado) == len(vendas)` (ou passa `validate="many_to_one"`) depois de cruzar factos com dimensões — é a garantia contra faturação inflacionada.',
    ],
    errorDemo: {
      code: 'import pandas as pd\nvendas = pd.DataFrame({"produto_id": [1], "qtd": [2]})\nprodutos = pd.DataFrame({"id": [1], "categoria": ["Padaria"]})\npd.merge(vendas, produtos, on="produto_id")',
      message: "KeyError: 'produto_id'",
      fix: '`on=` só funciona quando as duas tabelas têm exatamente o mesmo nome de coluna. Aqui usa `left_on="produto_id", right_on="id"`.',
    },
  },
  'pd-06-limpeza-sujas': {
    explained: [
      '**Ideia em 10s:** A **ordem** do pipeline de limpeza manda em tudo: **1) padroniza texto** (`.str.strip().str.capitalize()`), **2) converte números**, **3) remove duplicados**, **4) filtra nulos e valores `<= 0`**.',
      '**Mini-exemplo:** Em `" Pão "` (`"2,35"`) e `"pão"` (`"2.35"`), limpar texto e trocar `,` por `.` **antes** de `drop_duplicates()` revela que eram a mesma venda repetida!',
      '**Armadilha:** Chamar `pd.to_numeric()` sem trocar a vírgula decimal (`ValueError: Unable to parse string "2,35"`), ou chamar `drop_duplicates()` antes de padronizar espaços e maiúsculas.',
      '**Na prática:** Usa `errors="coerce"` para transformar lixo em `NaN` sem partir o script e regista sempre o "recibo da limpeza": *entraram 12, saíram 5, ficaram 7 linhas válidas*.',
    ],
    errorDemo: {
      code: 'import pandas as pd\nprecos = pd.Series(["2,35", "1.50"])\npd.to_numeric(precos)',
      message: 'ValueError: Unable to parse string "2,35"',
      fix: 'O pandas exige ponto decimal. Troca a vírgula primeiro e protege com `errors="coerce"`: `pd.to_numeric(precos.str.replace(",", ".", regex=False), errors="coerce")`.',
    },
  },
  'pd-07-pivot-transform': {
    explained: [
      '**Ideia em 10s:** `pivot_table()` monta matrizes cruzadas estilo Excel (linhas × colunas), enquanto `groupby().transform("sum")` calcula o total do grupo **sem apagar nenhuma linha** da tabela original.',
      '**Mini-exemplo:** Num dia com Azeite (3 €) e Pão (1 €), `groupby("data")["sub"].transform("sum")` devolve `[4.0, 4.0]` nas duas linhas — basta fazer `sub / total_do_dia * 100` para obter **75%** e **25%**.',
      '**Armadilha:** Usar `.pivot()` em vez de `.pivot_table()` quando há várias vendas no mesmo cruzamento (`ValueError: Index contains duplicate entries`), ou esquecer `fill_value=0` deixando `NaN` nos vazios.',
      '**Na prática:** `.transform()` substitui o equivalente às Window Functions `OVER (PARTITION BY ...)` do SQL e `pivot_table()` gera mapas Mês × Categoria prontos para a direção.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"cidade": ["Porto", "Porto"], "cat": ["Padaria", "Padaria"], "sub": [2.0, 3.0]})\ndf.pivot(index="cidade", columns="cat", values="sub")',
      message: 'ValueError: Index contains duplicate entries, cannot reshape',
      fix: '`.pivot()` exige pares únicos. Quando há várias linhas no mesmo par, usa `df.pivot_table(..., aggfunc="sum", fill_value=0)`.',
    },
  },
  'pd-08-numpy-estatistica': {
    explained: [
      '**Ideia em 10s:** O pandas vive sobre arrays **NumPy** (`serie.to_numpy()`): contas vetorizadas (`precos * 1.23`) correm 10–100× mais rápido em C, preparando cestos, quantis, `crosstab` e matrizes `X` para Estatística.',
      '**Mini-exemplo:** `groupby(["data", "cliente_id"]).agg(...)` muda o grão de linha para **cesto**; `.quantile(0.75)` dá o 3.º quartil; `pd.crosstab(fim_de_semana, produto)` monta a tabela de contagens do qui-quadrado.',
      '**Armadilha:** Multiplicar arrays de tamanhos diferentes (`operands could not be broadcast together`), ou esquecer que `.dt.day_of_week` começa em **0 = segunda** (fim de semana é `>= 5`!).',
      '**Na prática:** Mudar o grão certo importa para o negócio: uma linha média vale **5,30 €**, mas um cesto completo do cliente (que junta vários artigos no mesmo dia) vale bem mais!',
    ],
    errorDemo: {
      code: 'import numpy as np\nquantidades = np.array([2, 3, 1])\nprecos = np.array([0.25, 0.89])\ntotais = quantidades * precos',
      message: 'ValueError: operands could not be broadcast together with shapes (3,) (2,)',
      fix: 'Contas elemento a elemento exigem arrays com o mesmo comprimento (ou um número único como `precos * 1.23`). Confirma `.shape` antes de operar.',
    },
  },
  'pd-09-revisao': {
    explained: [
      '**Ideia em 10s:** Uma análise completa em pandas é uma **linha de montagem** de 5 peças curtas: criar `subtotal` e `trimestre`, cruzar `categoria` com `merge`, agrupar, montar `pivot_table` e comparar `T4` vs `T1`.',
      '**Mini-exemplo:** `(mes - 1) // 3 + 1` mapeia meses 1–12 em trimestres 1–4; na matriz resultante, `(matriz["T4"] / matriz["T1"] - 1) * 100` calcula a variação percentual de todas as categorias de uma só vez.',
      '**Armadilha:** Agrupar pela coluna `"categoria"` antes de fazer o `pd.merge()` com `produtos.csv` (`KeyError: \'categoria\'`), ou concluir que a maior subida percentual foi a que trouxe mais euros sem ver a base!',
      '**Na prática:** Mostra sempre **variação em % e em euros** lado a lado: a Padaria cresceu +36% (+15,50 €), enquanto a Mercearia cresceu só +9% mas trouxe mais **+305 €** para a caixa.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"cat": ["Padaria"], "sub": [10.0]})\ndf.groupby("categoria")["sub"].sum()',
      message: "KeyError: 'categoria'",
      fix: 'Confirma se fizeste o `pd.merge()` com `produtos` e se o nome exato da coluna existe em `df.columns` antes de chamar `.groupby()`.',
    },
  },
};
