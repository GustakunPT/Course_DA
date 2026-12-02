// Teoria aplicada em formato "Cartão Relâmpago" (4 micro-blocos escaneáveis) e erro típico real
// para toda a trilha de Estatística (12 etapas) e 4 blocos centrais de Visualização & BI.
// Cada errorDemo é corrido nos testes contra o motor real (Pyodide ou SQLite).
import type { Lesson } from './types';

type Extra = Pick<Lesson, 'explained' | 'errorDemo'>;

export const statsBiExplained: Record<string, Extra> = {
  // ---- Visualização & BI (modelação dimensional, DAX e inteligência de tempo) ----
  'bi-04-star-schema': {
    explained: [
      '**Intuição:** Um "tabelão" de 40 colunas repete moradas e nomes milhões de vezes. No **Star Schema**, a tabela de **Factos** (`fVendas`) guarda só números e chaves no centro, rodeada pelas **Dimensões** (`dProdutos`, `dClientes`, `dCalendario`) nas pontas.',
      '**Mini-exemplo:** Em vez de repetir `"Cliente 107 · Ana Silva · Porto"` em 50 vendas, `dClientes` tem 1 linha por cliente e liga-se `1:*` a `fVendas` via `cliente_id`.',
      '**Armadilha:** Relações bidirecionais criam caminhos ambíguos entre duas tabelas de factos (ex.: Vendas e Orçamento). Mantém sempre o filtro **Dimensão → Facto** (unidirecional).',
      '**Decisão:** Com um modelo em estrela limpo, adicionas novas métricas (margem, metas ou descontos) em minutos sem partir nenhum gráfico existente.',
    ],
    errorDemo: {
      code: 'SELECT categoria, ROUND(SUM(quantidade * preco), 2)\nFROM vendas\nINNER JOIN produtos ON id = produto_id\nGROUP BY categoria;',
      message: 'ambiguous column name: preco',
      fix: 'Tanto a tabela de factos (vendas) como a dimensão (produtos) têm colunas preco e id. Usa aliases claros: v.preco e p.id = v.produto_id.',
    },
  },
  'bi-05-excel-dax': {
    explained: [
      '**Intuição:** Em Power BI (DAX), uma **coluna calculada** congela memória linha a linha ao carregar; uma **medida** calcula na hora consoante os filtros clicados no relatório.',
      '**Mini-exemplo:** Com 2 vendas (`2 × 5 € = 10 €` e `4 × 1 € = 4 €`), o total real é **14 €**. Usar `SUM(qtd) * SUM(preco)` dá `(2+4) × (5+1) = 36 €`! Usa o iterador `SUMX(vendas, vendas[qtd] * vendas[preco])` = **14 €**.',
      '**Armadilha:** Esquecer o contexto de filtro ao calcular quotas (%). Sem `ALL(produtos)`, divides a categoria por ela própria e obténs sempre 100% — usa `CALCULATE([Faturação], ALL(produtos))`.',
      '**Decisão:** Antes de publicar um painel novo, reconcilia sempre 3 totais-chave (Faturação, Clientes Ativos, Top Categoria) contra uma consulta SQL independente.',
    ],
    errorDemo: {
      code: 'SELECT cidade, ROUND(SUM(quantidade * preco), 2)\nFROM vendas\nGROUP BY cidade;',
      message: 'no such column: cidade',
      fix: 'cidade vive na dimensão clientes, não na tabela de factos vendas. Liga as duas tabelas (INNER JOIN clientes c ON c.id = v.cliente_id) — no Power BI, o relacionamento 1:* faz essa ponte automaticamente.',
    },
  },
  'bi-18-inteligencia-tempo': {
    explained: [
      '**Intuição:** Dizer `"faturámos 2 350 €"` isoladamente não diz se a loja cresce ou trava. A inteligência de tempo junta três lentes: acumulado (**YTD**), variação mensal (**MoM**) e **média móvel (MM3)**.',
      '**Mini-exemplo:** Com `Jan = 1 000 €`, `Fev = 1 200 €` e `Mar = 1 140 €`: em março, **YTD** = `3 340 €`, **MoM** = `(1140-1200)/1200 = -5,0%`, e **MM3** = `1 113,33 €` (tendência suavizada).',
      '**Armadilha:** Ligar `TOTALYTD` ou `DATEADD` à coluna de data de `vendas` sem tabela **Calendário** contínua. Um único domingo sem vendas parte o cálculo de tempo em DAX.',
      '**Decisão:** O **YTD** acompanha a meta anual, o **MoM** deteta quedas bruscas cedo e a **MM3** evita entrar em pânico por causa de uma semana isolada de chuva.',
    ],
    errorDemo: {
      code: 'import pandas as pd\nmensal = pd.Series([1000.0, 1200.0], index=["2025-01", "2025-02"])\nmensal["02-2025"]',
      message: "KeyError: '02-2025'",
      fix: 'O índice mensal usa formato ISO "AAAA-MM" ("2025-02"), não "MM-AAAA". Padroniza datas logo no início para evitar falhas de lookup em séries temporais.',
    },
  },
  'bi-22-powerbi-dax-relatorio': {
    explained: [
      '**Intuição:** Um bom modelo DAX funciona como blocos de Lego: crias uma medida base `[Faturação Líquida]` e reutilizas-a dentro de `[Quota Web %]` e `[Ticket Médio]` sem repetir `SUMX`.',
      '**Mini-exemplo:** Com 3 pedidos concluídos (`Web: 200 €`, `App: 100 €`) e 1 cancelado (`Web: 50 €`), `[Valor Bruto]` dá **350 €**, mas `CALCULATE([Valor Bruto], Pedidos[estado] = "Concluído")` devolve sempre **300 €**.',
      '**Armadilha:** Usar o operador `/` em rácios DAX. Se o utilizador combinar filtros sem vendas, `/` mostra `Infinity` ou erro no cartão — usa sempre `DIVIDE(numerador, denominador, 0)`.',
      '**Decisão:** Medidas explícitas reutilizáveis garantem que todos os cartões e equipas usam exatamente a mesma definição oficial de Faturação Líquida e Cancelamento.',
    ],
    errorDemo: {
      code: 'faturacao_web = 12000.0\nfaturacao_liquida = 0.0\nquota_web_pct = (faturacao_web / faturacao_liquida) * 100',
      message: 'ZeroDivisionError: division by zero',
      fix: 'Quando um filtro deixa o denominador a zero, a divisão direta rebenta. Em DAX usa DIVIDE([Faturação Web], [Faturação Líquida], 0); em Python valida o denominador antes de dividir.',
    },
  },

  // ---- Trilha 6: Estatística (todas as 12 etapas) ----
  'bi-01-media-mediana': {
    explained: [
      '**Intuição:** A **média** divide o bolo inteiro por igual; a **mediana (`P50`)** põe os clientes em fila e olha para o cliente do meio — revela o caso típico sem se deixar enganar por extremos.',
      '**Mini-exemplo:** Em 5 clientes `[2 €, 3 €, 4 €, 5 €, 46 €]`, a **média** salta para **12,00 €**, mas 4 em 5 gastaram ≤ 5 €! A **mediana** fica firme nos **4,00 €** (na Mercearia: `5,30 €` vs `3,50 €`).',
      '**Armadilha:** Reportar apenas a média numa distribuição assimétrica positiva (vendas, salários, tempos). Um único restaurante que compra 20 garrafões distorce toda a leitura.',
      '**Decisão:** Uma promoção `"oferta acima da média de 12 €"` excluiria 80% dos clientes do exemplo. Reporta sempre **Média + Mediana + P90** lado a lado.',
    ],
    errorDemo: {
      code: 'import statistics\nstatistics.stdev([5.30])',
      message: 'StatisticsError: stdev requires at least two data points',
      fix: 'O desvio padrão amostral divide por (n - 1), por isso precisa de pelo menos 2 valores para medir dispersão.',
    },
  },
  'bi-02-quartis-outliers': {
    explained: [
      '**Intuição:** Os **quartis** ignoram as pontas extremas: `Q1` (25%), `Q2` (mediana, 50%) e `Q3` (75%). Os 50% centrais cabem na régua `IQR = Q3 - Q1`, imune a valores absurdos.',
      '**Mini-exemplo:** Nas compras `[1 €, 2 €, 3 €, 4 €, 100 €]`, `Q1 = 2 €` e `Q3 = 4 €` → `IQR = 2 €`. Pela regra de Tukey, o teto é `Q3 + 1,5 × IQR = 7 €` — o valor `100 €` acende logo o alerta de outlier.',
      '**Armadilha:** Apagar outliers automaticamente. Um preço `-1,00 €` é erro técnico para limpar; 5 garrafões de Azeite (`37,50 €`) é um cliente VIP real que não podes apagar.',
      '**Decisão:** Separa os outliers legítimos num segmento próprio (ex.: grossistas/restaurantes) para estudar o cliente habitual sem ruído e criar ofertas dedicadas para VIPs.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ns = pd.Series([1.0, 2.0, 3.0, 4.0, 100.0])\ns.quantile(75)',
      message: 'ValueError: percentiles should all be in the interval [0, 1]',
      fix: 'Em pandas, .quantile() recebe proporções entre 0 e 1, não percentagens: usa s.quantile(0.75) para Q3 e s.quantile(0.25) para Q1.',
    },
  },
  'bi-12-probabilidade-simpson': {
    explained: [
      '**Intuição:** `P(A | B)` encolhe o universo só aos casos onde `B` aconteceu. O **Lift** `P(A | B) / P(A)` diz se dois produtos se atraem (`> 1`) ou se afastam (`< 1`).',
      '**Mini-exemplo:** **Bayes** com 1 000 pessoas à porta (1% ladrões = 10 ladrões, 990 honestos): um alarme com 95% sensibilidade e 5% falsos positivos apanha `9,5` ladrões, mas toca para `49,5` honestos → só **~16%** dos alertas são reais!',
      '**Armadilha:** No **Paradoxo de Simpson**, misturar grupos de tamanhos diferentes inverte a conclusão: a campanha vence na Loja A (`60% vs 50%`) e na B (`20% vs 10%`), mas perde no total.',
      '**Decisão:** Bayes evita desperdiçar horas em falsos alarmes de eventos raros; segmentar antes de agregar impede decisões erradas causadas pelo Paradoxo de Simpson.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"cliente_id": [1, 1, 2], "cafe": [True, False, True]})\ncestos = df.groupby("cliente_id")["cafe"].max()\ncestos["cliente_id"]',
      message: "KeyError: 'cliente_id'",
      fix: 'Depois de groupby("cliente_id"), cliente_id passa a ser o índice da Series e deixa de ser coluna. Usa .reset_index() se precisares de aceder-lhe como coluna.',
    },
  },
  'bi-09-correlacao-confianca': {
    explained: [
      '**Intuição:** A **correlação (`r`)** mede apenas quão bem uma linha reta liga duas colunas (de `-1` a `+1`). Já o **IC 95%** dá a margem honesta à volta de uma média amostral.',
      '**Mini-exemplo:** Com `n = 100` compras, média `5,30 €` e desvio padrão `4,00 €`, o erro padrão é `4,00 / √100 = 0,40 €` → **IC 95% = `[4,52 €, 6,08 €]`**. Quadruplicando para `n = 400`, a margem cai para metade (`[4,91 €, 5,69 €]`).',
      '**Armadilha:** Confundir `r = 0,85` com causa (pode existir uma 3.ª variável escondida) ou confundir **desvio padrão** (dispersão dos clientes) com **erro padrão** (incerteza da média, que encolhe com `1 / √n`).',
      '**Decisão:** Reportar `"5,30 € (IC 95%: 5,14 € a 5,46 €)"` em vez de um número isolado mostra rigor e evita decisões baseadas em ruído de amostras pequenas.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ndf = pd.DataFrame({"sub": [2.0, 5.0, 8.0]})\ndf.sample(10, random_state=42)',
      message: 'Cannot take a larger sample than population',
      fix: 'Sem reposição (replace=False por omissão), não podes tirar 10 linhas de uma tabela com 3. Usa n <= len(df) ou replace=True (bootstrap).',
    },
  },
  'bi-17-simulacao-bootstrap': {
    explained: [
      '**Intuição:** Fórmulas clássicas (`± 1,96 × EP`) funcionam para médias grandes, mas falham para **medianas** ou **P90**. A simulação usa o computador para medir a incerteza diretamente.',
      '**Mini-exemplo:** No **Bootstrap**, sorteias `n` valores da tua amostra `[2, 3, 4, 5, 20]` **com reposição** 2 000 vezes e calculas 2 000 medianas. Os percentis `2,5%` e `97,5%` formam o **IC 95%**.',
      '**Armadilha:** Esquecer a reposição (`replace=False`) no Bootstrap: só baralhas os mesmos números, todas as medianas saem iguais e o intervalo fica com largura zero.',
      '**Decisão:** Bootstrap e **testes de permutação** (baralhar rótulos A/B para obter o p-valor) validam métricas assimétricas reais sem depender da curva normal.',
    ],
    errorDemo: {
      code: 'import numpy as np\nrng = np.random.default_rng(42)\nrng.choice([2.0, 3.0, 4.0], size=5, replace=False)',
      message: 'Cannot take a larger sample than population',
      fix: 'No bootstrap tens obrigatoriamente de reamostrar COM reposição (replace=True, o valor por omissão em rng.choice). Sem reposição só baralhas os mesmos elementos.',
    },
  },
  'bi-08-teste-ab': {
    explained: [
      '**Intuição:** O teste A/B separa **sinal real** de **ruído do acaso**. O rácio `t = (média A - média B) / erro padrão` mede quantos "ruídos" cabem na diferença observada.',
      '**Mini-exemplo:** Com diferença `+0,60 €`: se `EP = 0,25 €`, dá `t = 2,40` (`p = 0,016 < 0,05` → significativo); se `EP = 0,50 €` (amostra pequena), dá `t = 1,20` (`p = 0,23` → indistinguível de acaso).',
      '**Armadilha:** Ignorar **Erro Tipo I** (falso alarme, `α = 5%`), **Erro Tipo II** (perder campanha boa por falta de dados) ou multiplicar linhas num `merge` sem `validate="many_to_one"`, falsificando médias e `n`.',
      '**Decisão:** `p < 0,05` é só o 1.º filtro: pergunta sempre se o ganho (ex.: `+0,05 €`/cesto) paga o custo do desconto — e em vendas muito assimétricas prefere Bootstrap ou Mann-Whitney U.',
    ],
    errorDemo: {
      code: 'import pandas as pd\nvendas = pd.DataFrame({"produto_id": [1, 2], "sub": [5.0, 8.0]})\nprodutos = pd.DataFrame({"id": [1, 1, 2], "cat": ["A", "A", "B"]})\njunto = vendas.merge(produtos, left_on="produto_id", right_on="id")\nassert len(junto) == len(vendas), "merge multiplicou linhas: 2 vendas viraram 3!"',
      message: 'AssertionError: merge multiplicou linhas',
      fix: 'Chaves duplicadas na tabela da direita multiplicam silenciosamente as linhas de vendas e estragam as médias do teste A/B. Remove duplicados antes do merge e valida sempre len(junto) == len(vendas) ou validate="many_to_one".',
    },
  },
  'bi-11-ab-proporcoes': {
    explained: [
      '**Intuição:** Para metas sim/não (comprou, clicou, voltou), cada linha é `1` ou `0` e a média dá a taxa `p`. O **teste z** compara duas taxas usando a proporção conjunta sob `H0`.',
      '**Mini-exemplo:** Subir conversão de `10%` para `12%` (`+2 pp`, poder 80%, `α = 5%`) exige `n ≈ 3 835` visitas por grupo. Para detetar só `+1 pp` (`10% → 11%`), o denominador cai 4× e precisas de `~14 700` por grupo!',
      '**Armadilha:** Passar percentagens (`15`) em vez de proporções (`0.15`) na fórmula `p * (1 - p)`, ou parar o teste a meio da semana sem verificar métricas **guardrail** (cancelamentos/margem).',
      '**Decisão:** Distingue sempre **pontos percentuais (`+2 pp`)** de **variação relativa (`+20%`)**: dizer `"subiu 2%"` deixa a direção sem saber se passou para `10,2%` ou `12%`.',
    ],
    errorDemo: {
      code: 'import math\np = 15  # percentagem em vez de proporção (0.15)\nerro_padrao = math.sqrt(p * (1 - p) * (1 / 100 + 1 / 100))',
      message: 'ValueError: expected a nonnegative input',
      fix: 'Nas fórmulas de proporções (p * (1 - p)), p tem de estar entre 0 e 1 (usa 0.15 em vez de 15). Com p > 1, o produto fica negativo e math.sqrt falha.',
    },
  },
  'bi-15-qui-quadrado-anova': {
    explained: [
      '**Intuição:** Comparar 6 categorias par a par exigiria 15 testes A/B (mais de 50% de hipótese de falso positivo!). O **Qui-quadrado** (contagens) e a **ANOVA** (médias) fazem 1 teste global primeiro.',
      '**Mini-exemplo:** Se o total for `40%` Bebidas, em 100 vendas de Verão e 100 de Inverno esperaríamos `40` em cada. Observar `55` vs `25` faz disparar `(obs - esp)² / esp`; na ANOVA, `F` divide variação **entre** grupos pela variação **dentro**.',
      '**Armadilha:** Passar percentagens ao Qui-quadrado (exige contagens inteiras com esperado `≥ 5`), ou desalinhar as dimensões `(linhas × colunas)` ao calcular `tabela - esperados`.',
      '**Decisão:** Um `p < 0,001` só diz *"há diferença em algum sítio"* — olha sempre para os **resíduos padronizados (`|resíduo| > 2`)** para apontar a categoria e o trimestre exatos onde agir.',
    ],
    errorDemo: {
      code: 'import numpy as np\nobservado = np.array([[40, 20], [30, 30], [20, 40]])\nesperado = np.array([30, 30])\nobservado - esperado.reshape(2, 1)',
      message: 'ValueError: operands could not be broadcast together',
      fix: 'A matriz de frequências esperadas (np.outer) tem de ter exatamente a mesma forma (linhas × colunas) da tabela de observados antes de subtrair.',
    },
  },
  'bi-13-regressao-linear': {
    explained: [
      '**Intuição:** A correlação não tem unidades; a **regressão linear** `y = b0 + b1 × x` traduz a relação diretamente para euros através do declive `b1` (quanto sobe `y` por cada `+1` em `x`).',
      '**Mini-exemplo:** Em 3 dias `(10 → 150 €)`, `(15 → 225 €)`, `(20 → 300 €)`, cada cliente traz `b1 = 15,00 €`, `b0 = 0 €` e `R² = 1,00`. Com `R² = 0,64`, 64% da variação diária vem do n.º de clientes; o `z-score` deteta dias extremos (`|z| > 3`).',
      '**Armadilha:** Deixar números com vírgula decimal (`"150,0"`) como texto antes de ajustar a reta, ou extrapolar para valores fora do histórico (prever 30 clientes quando o máximo real foi 19).',
      '**Decisão:** Usa o declive para estimar impacto dentro do intervalo observado, mas nunca o vendas como causa garantida sem controlar outros fatores.',
    ],
    errorDemo: {
      code: 'import numpy as np\ny = np.array(["150,0", "225,0", "300,0"], dtype=float)',
      message: 'ValueError: could not convert string to float',
      fix: 'A regressão exige colunas numéricas com ponto decimal. Troca vírgulas por ponto (.str.replace(",", ".")) e converte com pd.to_numeric antes de calcular declive e R².',
    },
  },
  'bi-16-regressao-multipla': {
    explained: [
      '**Intuição:** Quando duas coisas mudam juntas (dezembro tem mais clientes **e** cestos maiores), a regressão simples dá todo o crédito à única variável no modelo (**viés de variável omitida**).',
      '**Mini-exemplo:** Na regressão simples cada cliente parecia valer **16,69 €**. Ao juntar `fim_de_semana` e `dezembro` (`0/1`), `b_clientes` cai para **12,29 €** (mantendo o resto constante) e `b_dezembro` isola **+71,98 €/dia** do Natal.',
      '**Armadilha:** Comparar modelos pelo `R²` normal (que sobe até com colunas aleatórias!). Usa sempre **`R² ajustado`**, que penaliza variáveis inúteis, e alinha as linhas de `X` e `y`.',
      '**Decisão:** Separar efeitos impede aprovar uma campanha de 15 €/cliente em fevereiro que só parecia lucrativa por causa da confusão com o Natal.',
    ],
    errorDemo: {
      code: 'import numpy as np\nX = np.array([[1, 10], [1, 20], [1, 30]])\ny = np.array([50.0, 100.0])\nnp.linalg.lstsq(X, y, rcond=None)',
      message: 'Incompatible dimensions',
      fix: 'A matriz X e o vetor alvo y têm de ter exatamente o mesmo número de linhas (aqui X tem 3 e y tem 2). Limpa nulos em conjunto antes de separar X e y.',
    },
  },
  'bi-19-series-temporais': {
    explained: [
      '**Intuição:** Vendas diárias parecem ruído porque misturam três camadas: **tendência** (a loja cresce ao longo do ano?), **sazonalidade** (sábados vendem mais?) e **ruído** aleatório.',
      '**Mini-exemplo:** Se a reta de tendência prevê **100 €/dia**, terça tem índice `0,80` (`-20%`) e sábado `1,45` (`+45%`), a previsão transparente é **80 €** para terça e **145 €** para sábado.',
      '**Armadilha:** Picos extremos numa ponta (dezembro num ano de 12 meses) puxam a tendência para cima e sobrestimam janeiro — compara sempre o declive com e sem dezembro.',
      '**Decisão:** Uma previsão simples e auditável ajuda a encomendar pão e frescos por dia da semana com mais adesão da gestão do que uma caixa negra complexa.',
    ],
    errorDemo: {
      code: 'import numpy as np\nt = np.array([0, 1, 2, 3])\ny = np.array([100.0, 110.0, 120.0])\nnp.polyfit(t, y, 1)',
      message: 'expected x and y to have same length',
      fix: 'O vetor temporal t = np.arange(len(y)) tem de ter exatamente o mesmo comprimento de y.',
    },
  },
  'bi-14-perguntas-entrevista': {
    explained: [
      '**Intuição:** Nos primeiros 15 min de entrevista, os avaliadores testam senso crítico perante armadilhas estatísticas que custam dinheiro real: **valor esperado**, **testes múltiplos**, **peeking** e **sobrevivência**.',
      '**Mini-exemplo:** Campanha custa `2 €`/cliente, tem `15%` de dar `20 €` de margem e `85%` de dar `0 €` → **Valor esperado** = `0,15 × 20 - 2 = +1,00 €/cliente`. Compensa mesmo perdendo em 85% dos envios!',
      '**Armadilha:** Fazer 20 testes a 5% dá `1 - 0,95^20 ≈ 64%` de falso positivo (corrige com **Bonferroni `α/k`**); espreitar o A/B diariamente ou inquirir só clientes ativos (**viés de sobrevivência**) enviesa tudo.',
      '**Decisão:** Em entrevista, responde sempre em 3 passos: **nomeia o enviesamento → dá um mini-exemplo numérico → propõe a salvaguarda prática**.',
    ],
    errorDemo: {
      code: 'import pandas as pd\ns = pd.Series([3.5, 5.2, 8.9, 14.0])\ns.quantile(90)',
      message: 'ValueError: percentiles should all be in the interval [0, 1]',
      fix: 'Para calcular o percentil 90 (P90) em pandas passa 0.90 (entre 0 e 1), nunca 90: s.quantile(0.90).',
    },
  },
};
