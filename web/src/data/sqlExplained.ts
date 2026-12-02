// Cartões Relâmpago ("Explicado com calma") e erro típico real para todas as etapas de SQL.
// Cada errorDemo é corrido nos testes em SQLite (sql.js) para confirmar a mensagem real do motor.
import type { Lesson } from './types';

type Extra = Pick<Lesson, 'explained' | 'errorDemo'>;

export const sqlExplained: Record<string, Extra> = {
  'sql-01-select': {
    explained: [
      '**Ideia em 10s:** `SELECT` escolhe as colunas, `FROM` indica a tabela, `DISTINCT` remove valores repetidos e `LIMIT` trava o número de linhas devolvidas para explorares sem inundar o ecrã.',
      '**Mini-exemplo:** Em vez de despejar 5 078 linhas com `SELECT * FROM vendas`, fazes `SELECT DISTINCT categoria FROM produtos ORDER BY categoria;` para ver limpinho as 6 categorias da loja.',
      '**Armadilha:** Deixar uma vírgula solta logo antes do `FROM` (`SELECT nome, preco, FROM produtos`) ou esquecer que `SELECT` só corre depois de `FROM` e `WHERE` na ordem interna do motor.',
      '**Na prática:** Em armazéns na nuvem (BigQuery, Snowflake), escrever explicitamente as colunas necessárias + `LIMIT 10` ao explorar poupa segundos de espera e dinheiro em leitura de dados.',
    ],
    errorDemo: {
      code: 'SELECT nome, preco, FROM produtos LIMIT 5;',
      message: 'syntax error',
      fix: 'Há uma vírgula a mais logo antes de `FROM`. Separa colunas com vírgula, mas nunca ponhas vírgula depois da última coluna.',
    },
  },
  'sql-02-where': {
    explained: [
      '**Ideia em 10s:** `WHERE` é uma peneira linha a linha logo a seguir ao `FROM`: só as linhas que cumprem a condição (texto com `=`, lista com `IN`, intervalo com `BETWEEN`, padrão com `LIKE`) seguem em frente.',
      "**Mini-exemplo:** `WHERE cidade IN ('Porto', 'Matosinhos') AND nome LIKE '%Santos'` lê-se quase em português — `%` funciona como joker para qualquer texto antes de `Santos`.",
      '**Armadilha:** Escrever o nome errado de uma coluna (`no such column`), comparar vazios com `= NULL` em vez de `IS NULL`, ou misturar `AND` e `OR` sem parênteses (o `AND` tem precedência!).',
      '**Na prática:** Filtrar cedo no `WHERE` reduz logo o volume de dados antes de qualquer ordenação ou cálculo, mantendo consultas sobre milhões de registos rápidas e baratas.',
    ],
    errorDemo: {
      code: "SELECT nome, cidade FROM clientes WHERE localidade = 'Porto';",
      message: 'no such column: localidade',
      fix: 'A tabela `clientes` não tem coluna `localidade` — o nome exato é `cidade`. Confirma sempre os cabeçalhos na barra lateral antes de filtrar.',
    },
  },
  'sql-03-orderby-calculos': {
    explained: [
      '**Ideia em 10s:** Podes criar colunas calculadas diretamente no `SELECT` dando-lhes um apelido com `AS`, e ordenar o resultado final com `ORDER BY coluna DESC` (maior primeiro) antes do `LIMIT`.',
      '**Mini-exemplo:** `SELECT nome, ROUND(preco * 1.23, 2) AS preco_com_iva FROM produtos ORDER BY preco DESC LIMIT 5;` devolve o Top 5 mais caro já arredondado a 2 casas.',
      '**Armadilha:** Trocar a ordem das cláusulas (pôr `LIMIT` antes de `ORDER BY` dá `syntax error`) ou dividir dois inteiros no SQLite (`7 / 2` dá `3`! Multiplica por `1.0` para obter `3.5`).',
      '**Na prática:** Nunca entregues números com 8 casas decimais num relatório: usa `ROUND(..., 2)` e aliases descritivos (`faturacao_eur`, `preco_com_iva`) para qualquer colega ler sem dúvidas.',
    ],
    errorDemo: {
      code: 'SELECT nome, preco FROM produtos LIMIT 5 ORDER BY preco DESC;',
      message: 'syntax error',
      fix: '`LIMIT` é sempre a última cláusula da query. Escreve primeiro `ORDER BY preco DESC` e só no fim `LIMIT 5;`.',
    },
  },
  'sql-04-groupby': {
    explained: [
      '**Ideia em 10s:** `GROUP BY` muda o **grão** da tabela: transforma 5 078 vendas individuais em 1 linha-resumo por grupo (ex.: 15 produtos ou 365 dias) usando `SUM`, `COUNT`, `AVG`, `MIN` ou `MAX`.',
      '**Mini-exemplo:** Com 4 vendas — Azeite (7,50 € e 15,00 €) e Pão (0,50 € e 0,25 €) — `GROUP BY produto` devolve 2 linhas: Azeite (`COUNT = 2`, `SUM = 22.50 €`) e Pão (`COUNT = 2`, `SUM = 0.75 €`).',
      '**Armadilha:** Passar dois argumentos a `SUM(quantidade, preco)` em vez de multiplicar `SUM(quantidade * preco)`, ou pôr no `SELECT` uma coluna solta fora do `GROUP BY`.',
      '**Na prática:** Cruza sempre os teus totais com números-âncora conhecidos (**26 902,89 €** anuais e **2025-09-14** com **217,97 €**) para garantir que nenhuma linha foi perdida ou duplicada.',
    ],
    errorDemo: {
      code: 'SELECT produto, SUM(quantidade, preco)\nFROM vendas\nGROUP BY produto;',
      message: 'wrong number of arguments to function SUM()',
      fix: '`SUM()` aceita apenas uma expressão numérica. Multiplica primeiro lá dentro: `SUM(quantidade * preco)`.',
    },
  },
  'sql-05-having': {
    explained: [
      '**Ideia em 10s:** O SQL corre por ordem fixa: `FROM` → `WHERE` (filtra **linhas**) → `GROUP BY` (forma **grupos**) → `HAVING` (filtra **totais dos grupos**). Por isso agregações só podem entrar no `HAVING`.',
      "**Mini-exemplo:** `WHERE data >= '2025-07-01'` corta logo o 1.º semestre antes de somar; depois `GROUP BY produto HAVING SUM(quantidade) > 880` fica só com os 4 campeões de rotação.",
      '**Armadilha:** Escrever `WHERE SUM(quantidade) > 880` — nessa fase os grupos ainda nem existem e o motor pára com `misuse of aggregate: SUM()`.',
      '**Na prática:** Usa `HAVING COUNT(*) > 1` como teste relâmpago de auditoria para apanhar IDs duplicados antes de ligar uma tabela a um dashboard.',
    ],
    errorDemo: {
      code: 'SELECT produto, SUM(quantidade) AS unidades\nFROM vendas\nWHERE SUM(quantidade) > 880\nGROUP BY produto;',
      message: 'misuse of aggregate: SUM()',
      fix: '`WHERE` corre antes do `GROUP BY`, quando `SUM(quantidade)` ainda não existe. Move essa regra para `HAVING SUM(quantidade) > 880` depois do `GROUP BY`.',
    },
  },
  'sql-06-joins': {
    explained: [
      '**Ideia em 10s:** `JOIN` liga duas tabelas através de uma chave partilhada (`v.cliente_id = c.id`): `INNER JOIN` traz só quem tem par nos dois lados; `LEFT JOIN` guarda **todos** os registos da tabela da esquerda.',
      '**Mini-exemplo:** Com 3 clientes (Ana, Bruno, Carla) e 2 compras da Ana: `INNER JOIN` devolve 2 linhas (só Ana); `LEFT JOIN` devolve 4 linhas (Ana + Bruno e Carla com `NULL` — ouro puro para achar inativos!).',
      '**Armadilha:** Esquecer o prefixo `v.id` ou `c.id` quando ambas as tabelas têm coluna `id` (`ambiguous column name`), ou pôr um filtro da tabela da direita no `WHERE` de um `LEFT JOIN` (anula os `NULL`!).',
      '**Na prática:** Compara sempre `COUNT(*)` e `SUM(quantidade * preco)` **antes e depois** de um `JOIN`: se a soma aumentou, há chaves duplicadas a multiplicar vendas (fan-out).',
    ],
    errorDemo: {
      code: 'SELECT id, nome, produto\nFROM vendas v\nINNER JOIN clientes c ON c.id = v.cliente_id\nLIMIT 5;',
      message: 'ambiguous column name: id',
      fix: 'Tanto `vendas` como `clientes` têm uma coluna chamada `id`. Qualifica sempre com o alias: `v.id` ou `c.id`.',
    },
  },
  'sql-07-case-coalesce': {
    explained: [
      '**Ideia em 10s:** `CASE WHEN ... THEN ... ELSE ... END` é o `if / elif / else` do SQL para criar escalões; `COALESCE(x, 0)` substitui `NULL` por um valor seguro e `NULLIF(x, 0)` evita divisões por zero.',
      "**Mini-exemplo:** Para clientes com 450 €, 210 € e 80 €, `CASE WHEN gasto >= 300 THEN 'Ouro' WHEN gasto >= 150 THEN 'Prata' ELSE 'Bronze' END` testa de cima para baixo e pára no 1.º ramo verdadeiro.",
      '**Armadilha:** Esquecer a palavra `END` no fecho do `CASE` (`syntax error`), inverter a ordem dos escalões, ou esquecer que qualquer conta com `NULL` devolve `NULL` (`10 + NULL = NULL`).',
      "**Na prática:** Usa `SUM(CASE WHEN cidade = 'Porto' THEN 1 ELSE 0 END)` para comparar vários segmentos lado a lado numa única query limpa.",
    ],
    errorDemo: {
      code: "SELECT nome,\n  CASE WHEN preco > 5 THEN 'Caro' ELSE 'Normal'\nFROM produtos;",
      message: 'syntax error',
      fix: "Todo o bloco `CASE WHEN` tem de fechar obrigatoriamente com `END` (ex.: `... ELSE 'Normal' END AS escalao`).",
    },
  },
  'sql-08-cte-windows': {
    explained: [
      '**Ideia em 10s:** Enquanto `GROUP BY` esmaga linhas, uma **Window Function** (`OVER (...)`) calcula acumulados e rankings **mantendo todas as linhas visíveis**; a CTE (`WITH passo AS (...)`) organiza etapas intermédias.',
      '**Mini-exemplo:** Para Jan (100 €), Fev (150 €) e Mar (200 €), `SUM(fat) OVER (ORDER BY mes)` devolve 3 linhas com acumulados `100`, `250` e `450`. `PARTITION BY categoria` reinicia a conta por grupo.',
      '**Armadilha:** Tentar filtrar `WHERE RANK() OVER (...) <= 3` na mesma query (`misuse of window function`) — calcula o ranking dentro de uma CTE e filtra `WHERE pos <= 3` cá fora!',
      '**Na prática:** `ROW_NUMBER()` (1, 2, 3) numa CTE filtrada por `WHERE rn = 1` é o padrão número 1 de entrevistas para deduplicar tabelas mantendo só o registo mais recente.',
    ],
    errorDemo: {
      code: 'SELECT nome, preco,\n  RANK() OVER (ORDER BY preco DESC) AS pos\nFROM produtos\nWHERE RANK() OVER (ORDER BY preco DESC) <= 3;',
      message: 'misuse of window function RANK()',
      fix: 'Window functions só correm depois do `WHERE`. Calcula `pos` dentro de uma CTE (`WITH r AS (...)`) e filtra `WHERE pos <= 3` na consulta final.',
    },
  },
  'sql-09-subqueries-exists-union': {
    explained: [
      '**Ideia em 10s:** Uma **subquery** entre `()` calcula um valor dinâmico (como a média da loja) para usar no `WHERE`; `EXISTS` testa presença sem risco de `NULL`; `UNION ALL` empilha duas tabelas com as mesmas colunas.',
      '**Mini-exemplo:** `WHERE preco > (SELECT AVG(preco) FROM produtos)` encontra automaticamente os 5 produtos acima da média (`2.09 €`) sem escreveres o número à mão.',
      '**Armadilha:** Usar `NOT IN (SELECT ...)` quando pode existir um `NULL` (devolve **0 linhas em silêncio** — usa `NOT EXISTS`!) ou empilhar com `UNION ALL` duas queries com número diferente de colunas.',
      '**Na prática:** Prefere `UNION ALL` a `UNION` quando sabes que não há duplicados para remover: evita uma ordenação pesada em tabelas grandes e corre muito mais depressa.',
    ],
    errorDemo: {
      code: 'SELECT nome, preco FROM produtos\nUNION ALL\nSELECT nome FROM clientes;',
      message: 'do not have the same number of result columns',
      fix: 'Em `UNION` / `UNION ALL` todos os `SELECT` empilhados têm de devolver exatamente o mesmo número de colunas (aqui 2 vs 1).',
    },
  },
  'sql-10-medias-moveis-rfm': {
    explained: [
      '**Ideia em 10s:** Uma **média móvel** (`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`) suaviza picos pontuais tirando a média do mês atual com os 2 anteriores; a matriz **RFM** pontua clientes por Recência, Frequência e Valor.',
      '**Mini-exemplo:** Para Jan (100 €), Fev (140 €), Mar (120 €), Abr (180 €), a média móvel de 3 meses dá `100`, `120`, `120` e `146.67` — revelando a subida real sem ruído de feriados.',
      '**Armadilha:** Inverter os limites (`CURRENT ROW AND 2 PRECEDING` dá `unsupported frame specification`), ou esquecer que `ROWS BETWEEN` conta **linhas** — se faltar um mês na tabela, a janela salta o buraco!',
      '**Na prática:** Médias móveis de 3 meses ou 7 dias guiam reuniões executivas sem falsos alarmes, e o RFM separa clientes **Campeões** (fidelizar) de clientes **Em Risco** (reativar já).',
    ],
    errorDemo: {
      code: 'SELECT data,\n  AVG(preco) OVER (ORDER BY data ROWS BETWEEN CURRENT ROW AND 2 PRECEDING) AS mm3\nFROM vendas\nLIMIT 5;',
      message: 'unsupported frame specification',
      fix: 'Em `ROWS BETWEEN`, o limite mais antigo vem sempre primeiro: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.',
    },
  },
  'sql-11-revisao': {
    explained: [
      '**Ideia em 10s:** Num relatório executivo completo, constróis a query **por camadas**: primeiro `JOIN` (testa com `LIMIT 5`), depois `GROUP BY`, depois `HAVING` para filtrar grupos e só no fim `CASE WHEN` e `ORDER BY`.',
      '**Mini-exemplo:** Numa cidade com 300 vendas feitas por 20 clientes: `COUNT(*)` devolve **300** (vendas), mas `COUNT(DISTINCT v.cliente_id)` devolve **20** (clientes reais) — mudar isso muda o valor por cliente!',
      '**Armadilha:** Colocar o filtro de grupo `COUNT(DISTINCT v.cliente_id) >= 15` no `WHERE` em vez do `HAVING`, ou usar `AVG(quantidade * preco)` (média por linha) quando a direção pediu valor médio por cliente.',
      '**Na prática:** Escreve sempre a definição exata da métrica ao lado do número (*"Clientes = clientes distintos com ≥ 1 compra no período"*) para ninguém interpretar o relatório ao contrário.',
    ],
    errorDemo: {
      code: 'SELECT c.cidade, COUNT(DISTINCT v.cliente_id)\nFROM vendas v\nJOIN clientes c ON c.id = v.cliente_id\nWHERE COUNT(DISTINCT v.cliente_id) >= 15\nGROUP BY c.cidade;',
      message: 'misuse of aggregate: COUNT()',
      fix: 'Filtros sobre contagens ou somas de grupo vão sempre no `HAVING` depois do `GROUP BY`, nunca no `WHERE`.',
    },
  },
};
