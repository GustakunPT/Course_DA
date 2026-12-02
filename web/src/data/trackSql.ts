import type { Track } from './types';

export const sqlTrack: Track = {
  id: 'sql',
  shortTitle: '2. SQL',
  fullTitle: 'SQL para Analistas de Dados',
  summary:
    'Consultas relacionais ao vivo sobre produtos (15), clientes (120) e vendas (5 078): filtros, agregações, JOINs, CTEs e Window Functions.',
  engineLabel: 'SQLite WebAssembly (5 078 vendas)',
  lessons: [
    {
      id: 'sql-01-select',
      code: '01',
      title: 'SELECT, DISTINCT e LIMIT: explorar tabelas',
      estimatedMinutes: 15,
      hookQuestion:
        'A base de dados da Mercearia tem 15 produtos, 120 clientes e 5 078 vendas — como descobres em 3 segundos quantas categorias únicas existem sem despejar a tabela toda no ecrã?',
      tldr: 'Escolhe colunas com **`SELECT`**, remove repetidos com **`DISTINCT`**, indica a tabela em **`FROM`** e trava a amostra com **`LIMIT`**.',
      lede: 'Em SQL pedes exatamente as colunas de que precisas, espreitas as primeiras linhas com `LIMIT` e removes repetidos com `DISTINCT`.',
      analogyTitle: 'Pedir ao fiel de armazém apenas as colunas necessárias',
      analogyBody:
        'Em vez de despejar os 5 078 talões todos em cima do balcão (`SELECT *`), dizes exatamente que colunas queres ver e limitas a amostra às primeiras 5 ou 10 linhas.',
      concepts: [
        '`SELECT` escolhe colunas específicas; `FROM` indica a tabela (`produtos`, `clientes` ou `vendas`).',
        '`SELECT DISTINCT` devolve apenas os valores únicos de uma coluna (por exemplo, as 6 categorias da loja).',
        '`LIMIT` restringe o número de linhas devolvidas para explorar tabelas grandes com segurança.',
        'Em relatórios escreve as colunas pelo nome em vez de `SELECT *`: a consulta fica mais rápida e previsível.',
      ],
      referenceTitle: 'Sintaxe base de consulta SQL',
      referenceRows: [
        {
          syntax: 'SELECT col1, col2 FROM tab;',
          meaning: 'Lê apenas as colunas indicadas',
          example: 'SELECT nome, preco FROM produtos;',
        },
        {
          syntax: 'SELECT DISTINCT col FROM tab;',
          meaning: 'Lista valores sem duplicados',
          example: 'SELECT DISTINCT categoria FROM produtos;',
        },
        {
          syntax: 'LIMIT n;',
          meaning: 'Devolve apenas as primeiras n linhas',
          example: 'SELECT * FROM vendas LIMIT 5;',
        },
      ],
      engine: 'sql',
      exampleCode: `SELECT nome, categoria, preco
FROM produtos
LIMIT 8;`,
      sqlChallenge: {
        description:
          'Lista as categorias únicas existentes na tabela `produtos` (uma coluna chamada `categoria`), ordenadas alfabeticamente.',
        starterSql: `-- Devolve as categorias únicas da tabela produtos por ordem alfabética
SELECT categoria
FROM produtos;`,
        solutionSql: `SELECT DISTINCT categoria
FROM produtos
ORDER BY categoria ASC;`,
        hint: 'Usa SELECT DISTINCT categoria FROM produtos ORDER BY categoria;',
        hints: [
          'Precisas de remover valores repetidos na coluna `categoria` e ordenar o resultado de A a Z.',
          'Acrescenta `DISTINCT` logo a seguir a `SELECT` e termina a query com `ORDER BY categoria ASC;`.',
          'SELECT DISTINCT categoria\nFROM produtos\nORDER BY categoria ASC;',
        ],
        validate: (cols, rows) => {
          const ok = rows.length === 6 && cols.length === 1 && rows[0][0] === 'Bebidas';
          return {
            passed: ok,
            message: ok
              ? 'Encontraste as 6 categorias únicas ordenadas de A a Z.'
              : `Obtiveste ${rows.length} categorias. Dica: usa DISTINCT e ORDER BY categoria (existem exatamente 6 categorias no catálogo).`,
          };
        },
      },
      quiz: {
        question: 'Qual cláusula SQL impede que a mesma cidade apareça repetida 20 vezes no resultado?',
        options: ['UNIQUE', 'GROUP', 'DISTINCT', 'LIMIT'],
        correctIndex: 2,
        explanation: '`SELECT DISTINCT cidade FROM clientes` devolve apenas uma linha por cada cidade distinta.',
      },
    },
    {
      id: 'sql-02-where',
      code: '02',
      title: 'WHERE, IN, BETWEEN e LIKE: filtrar registos',
      estimatedMinutes: 20,
      hookQuestion:
        'A loja quer enviar uma campanha local só aos clientes **Santos** do **Porto** ou de **Matosinhos** — como pescas esses 9 registos exatos no meio de 120 fichas?',
      tldr: "Filtra linha a linha com **`WHERE`**, listas com **`IN (...)`**, intervalos com **`BETWEEN`** e padrões de texto com **`LIKE '%fim'`**.",
      lede: 'A cláusula `WHERE` filtra linha a linha, combinando comparações numéricas, intervalos de datas, listas com `IN` e padrões de texto com `LIKE`.',
      analogyTitle: 'A peneira à entrada da contabilidade',
      analogyBody:
        'O `WHERE` funciona linha a linha: cada registo passa pela peneira; se cumprir a regra segue para o resultado, se não cumprir fica de fora.',
      concepts: [
        '`BETWEEN` inclui ambos os extremos: `preco BETWEEN 1.00 AND 3.00` apanha `1.00` e `3.00`.',
        "`IN ('Porto', 'Gaia')` substitui vários `OR` repetidos. Em SQL o texto vai sempre entre **aspas simples**.",
        "`LIKE` usa `%` como joker para qualquer sequência de caracteres (ex.: `nome LIKE '%Silva'`).",
        '`NULL` quer dizer "valor desconhecido": usa sempre `IS NULL` ou `IS NOT NULL` (nunca `= NULL`).',
        'O `AND` é avaliado antes do `OR`: usa parênteses sempre que misturares os dois.',
      ],
      referenceTitle: 'Operadores de filtro em WHERE',
      referenceRows: [
        {
          syntax: 'WHERE col IN (v1, v2)',
          meaning: 'Corresponde a qualquer valor da lista',
          example: "WHERE cidade IN ('Porto', 'Braga')",
        },
        {
          syntax: 'WHERE col BETWEEN a AND b',
          meaning: 'Intervalo inclusivo [a, b]',
          example: "WHERE data BETWEEN '2025-12-01' AND '2025-12-31'",
        },
        { syntax: "WHERE col LIKE 'P%'", meaning: 'Pesquisa por padrão de texto', example: "WHERE nome LIKE '%(kg)%'" },
      ],
      engine: 'sql',
      exampleCode: `SELECT id, nome, categoria, preco
FROM produtos
WHERE categoria = 'Mercearia' AND preco >= 1.20;`,
      sqlChallenge: {
        description:
          'Seleciona `id`, `nome` e `cidade` de todos os clientes das cidades `"Porto"` ou `"Matosinhos"` cujo nome termina em `"Santos"`.',
        starterSql: `SELECT id, nome, cidade
FROM clientes
WHERE cidade IN ('Porto', 'Matosinhos');`,
        solutionSql: `SELECT id, nome, cidade
FROM clientes
WHERE cidade IN ('Porto', 'Matosinhos')
  AND nome LIKE '%Santos';`,
        hint: "Junta AND nome LIKE '%Santos' à condição WHERE.",
        hints: [
          'A condição da cidade já está escrita — falta juntar uma segunda condição com `AND` para filtrar o apelido.',
          "Para texto que termina em `Santos`, usa o operador `LIKE` com `%` antes do apelido: `nome LIKE '%Santos'`.",
          "SELECT id, nome, cidade\nFROM clientes\nWHERE cidade IN ('Porto', 'Matosinhos')\n  AND nome LIKE '%Santos';",
        ],
        validate: (_cols, rows) => {
          const certas = rows.every(
            (r) => ['Porto', 'Matosinhos'].includes(String(r[2])) && String(r[1]).endsWith('Santos'),
          );
          const cidades = new Set(rows.map((r) => String(r[2])));
          const ok = certas && rows.length === 9 && cidades.has('Porto') && cidades.has('Matosinhos');
          let message = 'Certo: encontraste os 9 clientes Santos (6 do Porto e 3 de Matosinhos).';
          if (!certas)
            message =
              "Há linhas a mais: confirma o filtro de cidade IN ('Porto', 'Matosinhos') e o nome LIKE '%Santos'.";
          else if (!cidades.has('Matosinhos') || !cidades.has('Porto'))
            message = 'Falta uma das cidades: devem aparecer clientes do Porto e de Matosinhos.';
          else if (!ok) message = `Encontraste ${rows.length} clientes, mas são 9 no total. Tiraste algum LIMIT?`;
          return { passed: ok, message };
        },
      },
      quiz: {
        question: 'Se misturares AND e OR num WHERE sem parênteses, qual operador tem precedência em SQL?',
        options: [
          'O AND é avaliado primeiro',
          'O OR é avaliado primeiro',
          'São avaliados da esquerda para a direita',
          'Têm a mesma precedência, por isso dá erro',
        ],
        correctIndex: 0,
        explanation:
          'Tal como a multiplicação precede a soma, o `AND` liga mais forte do que o `OR`. Usa sempre parênteses quando combinas ambos.',
      },
    },
    {
      id: 'sql-03-orderby-calculos',
      code: '03',
      title: 'ORDER BY e colunas calculadas com AS',
      estimatedMinutes: 20,
      hookQuestion:
        'A gerência quer ver o Top 5 dos produtos mais caros da Mercearia já com IVA a 23% incluído — como calculas e ordenas o pódio numa só consulta?',
      tldr: 'Cria colunas derivadas com **`ROUND(expr, 2) AS alias`** no `SELECT` e ordena o topo com **`ORDER BY col DESC LIMIT 5`**.',
      lede: 'Cria métricas por linha como `quantidade * preco`, atribui-lhes nomes claros com `AS` e ordena o ranking com `ORDER BY`.',
      analogyTitle: 'Arrumar as faturas da mais alta para a mais baixa',
      analogyBody:
        'Em `vendas.csv` não existe coluna `subtotal`: tens `quantidade` e `preco` separados. O SQL calcula o valor da linha em tempo real e ordena o pódio.',
      concepts: [
        '`quantidade * preco AS subtotal` cria uma coluna derivada legível no relatório.',
        '`ORDER BY coluna DESC` ordena do maior para o menor; `ASC` (padrão) ordena do menor para o maior.',
        'Podes ordenar por várias colunas para desempatar (`ORDER BY subtotal DESC, data ASC`).',
        'Em SQLite, dividir dois inteiros dá um inteiro (`7 / 2 = 3`): multiplica por `1.0` (`7 * 1.0 / 2`) para obter `3.5`.',
      ],
      referenceTitle: 'Cálculos e ordenação',
      referenceRows: [
        {
          syntax: 'expr AS alias',
          meaning: 'Dá nome a uma coluna calculada',
          example: 'ROUND(quantidade * preco, 2) AS subtotal',
        },
        { syntax: 'ORDER BY col DESC', meaning: 'Ordena por ordem decrescente', example: 'ORDER BY preco DESC' },
        {
          syntax: 'ORDER BY c1 DESC, c2 ASC',
          meaning: 'Ordenação com critério de desempate',
          example: 'ORDER BY subtotal DESC, id ASC',
        },
      ],
      engine: 'sql',
      exampleCode: `SELECT
  data,
  produto,
  quantidade,
  preco,
  ROUND(quantidade * preco, 2) AS subtotal
FROM vendas
ORDER BY subtotal DESC, data ASC
LIMIT 6;`,
      sqlChallenge: {
        description:
          'Lista os 5 produtos mais caros da tabela `produtos` mostrando `nome`, `preco` e `preco_com_iva` (`preco * 1.23` arredondado a 2 casas com `ROUND`), do mais caro para o mais barato.',
        starterSql: `SELECT
  nome,
  preco
FROM produtos;`,
        solutionSql: `SELECT
  nome,
  preco,
  ROUND(preco * 1.23, 2) AS preco_com_iva
FROM produtos
ORDER BY preco DESC
LIMIT 5;`,
        hint: 'Calcula ROUND(preco * 1.23, 2) AS preco_com_iva e termina com ORDER BY preco DESC LIMIT 5.',
        hints: [
          'Acrescenta uma 3.ª coluna calculada no `SELECT` e depois ordena por preço do maior para o menor limitando a 5 linhas.',
          'Usa `ROUND(preco * 1.23, 2) AS preco_com_iva` e fecha a query com `ORDER BY preco DESC` e `LIMIT 5`.',
          'SELECT nome, preco, ROUND(preco * 1.23, 2) AS preco_com_iva\nFROM produtos\nORDER BY preco DESC\nLIMIT 5;',
        ],
        validate: (cols, rows) => {
          const ok =
            rows.length === 5 &&
            cols.length === 3 &&
            rows[0][0] === 'Azeite' &&
            Math.abs(Number(rows[0][2]) - 9.23) < 0.02;
          return {
            passed: ok,
            message: ok
              ? 'Certo: Azeite lidera a 7.50 € (9.23 € com IVA a 23%).'
              : 'Confirma que devolves 3 colunas (nome, preco, preco_com_iva), ordenadas por preco DESC com LIMIT 5.',
          };
        },
      },
      quiz: {
        question: 'Qual a ordem exata das cláusulas numa query SQL com filtro, ordenação e limite?',
        options: [
          'SELECT -> FROM -> ORDER BY -> WHERE -> LIMIT',
          'SELECT -> WHERE -> FROM -> LIMIT -> ORDER BY',
          'SELECT -> FROM -> WHERE -> LIMIT -> ORDER BY',
          'SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT',
        ],
        correctIndex: 3,
        explanation:
          'Em SQL a ordem gramatical fixa é: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` e por fim `LIMIT`.',
      },
    },
    {
      id: 'sql-04-groupby',
      code: '04',
      title: 'GROUP BY e funções de agregação',
      estimatedMinutes: 25,
      hookQuestion:
        'Em Python descobriste que o dia recorde da Mercearia foi `2025-09-14` (217,97 €) — consegues provar esse mesmo Top 3 de dias em 6 linhas de SQL?',
      tldr: '**`GROUP BY`** comprime linhas por chave (produto, data…) para somar com **`SUM`**, contar com **`COUNT`** ou tirar médias com **`AVG`**.',
      lede: 'Confirma em SQL os números da Caixa Registadora usando `COUNT`, `SUM`, `AVG`, `MIN` e `MAX` com `GROUP BY`.',
      analogyTitle: 'Separar os talões em caixas por artigo e somar cada caixa',
      analogyBody:
        'No fecho da loja, imagina despejar os 5 078 talões na mesa e abrir uma caixa para cada produto ("Azeite", "Leite", "Pão"). Depois de distribuíres todos os talões pelas caixas, fechas cada caixa numa única folha-resumo com o total de euros — é exatamente isso que o `GROUP BY` faz.',
      concepts: [
        '`COUNT(*)` conta linhas, `COUNT(coluna)` ignora `NULL` e `COUNT(DISTINCT coluna)` conta valores únicos: são três perguntas distintas.',
        '`SUM()` soma valores, `AVG()` calcula a média e `MIN()`/`MAX()` devolvem extremos dentro de cada grupo.',
        'Regra de ouro do SQL: toda a coluna no `SELECT` fora de uma agregação tem de estar no `GROUP BY`.',
        'Mudança de grão: de 1 linha por venda passas a 1 linha por produto ou por data.',
        'Prova real: a faturação total é **26 902,89 €** e o dia recorde é **2025-09-14** (**217,97 €**).',
      ],
      referenceTitle: 'Funções de agregação SQL',
      referenceRows: [
        {
          syntax: 'COUNT(*) / COUNT(DISTINCT c)',
          meaning: 'Conta linhas / valores distintos',
          example: 'COUNT(DISTINCT cliente_id)',
        },
        { syntax: 'SUM(expr)', meaning: 'Soma todos os valores do grupo', example: 'SUM(quantidade * preco)' },
        { syntax: 'AVG(expr)', meaning: 'Calcula a média do grupo', example: 'ROUND(AVG(quantidade * preco), 2)' },
        { syntax: 'MIN(c) / MAX(c)', meaning: 'Valor mínimo e máximo', example: 'MIN(data), MAX(data)' },
      ],
      engine: 'sql',
      exampleCode: `SELECT
  produto,
  SUM(quantidade) AS total_unidades,
  ROUND(SUM(quantidade * preco), 2) AS faturacao_eur
FROM vendas
GROUP BY produto
ORDER BY faturacao_eur DESC
LIMIT 5;`,
      sqlChallenge: {
        description:
          'Descobre os 3 dias com maior faturação em 2025: devolve as colunas `data` e `faturacao_dia` (arredondada a 2 casas), ordenadas da maior para a menor.',
        starterSql: `SELECT
  data,
  ROUND(SUM(quantidade * preco), 2) AS faturacao_dia
FROM vendas
-- Agrupa por data, ordena e limite a 3 linhas
`,
        solutionSql: `SELECT
  data,
  ROUND(SUM(quantidade * preco), 2) AS faturacao_dia
FROM vendas
GROUP BY data
ORDER BY faturacao_dia DESC
LIMIT 3;`,
        hint: 'Adiciona GROUP BY data ORDER BY faturacao_dia DESC LIMIT 3;',
        hints: [
          'As duas colunas já estão no `SELECT` — falta agrupar todas as vendas do mesmo dia, ordenar pelo total e limitar ao pódio.',
          'Acrescenta `GROUP BY data`, depois `ORDER BY faturacao_dia DESC` e por fim `LIMIT 3;`.',
          'GROUP BY data\nORDER BY faturacao_dia DESC\nLIMIT 3;',
        ],
        validate: (_cols, rows) => {
          const ok = rows.length === 3 && rows[0][0] === '2025-09-14' && Math.abs(Number(rows[0][1]) - 217.97) < 0.02;
          return {
            passed: ok,
            message: ok
              ? 'Exato! O dia 2025-09-14 faturou 217.97 €, igualzinho ao resultado da Caixa Registadora em Python.'
              : 'Verifica se agrupaste por data, ordenaste por faturacao_dia DESC e usaste LIMIT 3.',
          };
        },
      },
      quiz: {
        question: 'Qual a diferença entre COUNT(*) e COUNT(coluna)?',
        options: [
          'São sempre iguais, em qualquer tabela.',
          'COUNT(*) conta todas as linhas; COUNT(coluna) ignora os NULL.',
          'COUNT(coluna) conta todas as linhas; COUNT(*) ignora os NULL.',
          'COUNT(coluna) conta só os valores diferentes dessa coluna.',
        ],
        correctIndex: 1,
        explanation: 'Detalhe crucial em entrevistas de análise de dados: `COUNT(coluna)` ignora valores `NULL`.',
      },
    },
    {
      id: 'sql-05-having',
      code: '05',
      title: 'HAVING vs WHERE: filtrar grupos agregados',
      estimatedMinutes: 20,
      hookQuestion:
        'Quais são os únicos 4 produtos de alta rotação da Mercearia que ultrapassaram as **880 unidades** num ano — e porque é que `WHERE SUM(quantidade) > 880` dá erro?',
      tldr: '**`WHERE`** filtra **linhas** antes de agrupar; **`HAVING`** filtra **grupos** depois do `GROUP BY` (usando `SUM`, `COUNT`, `AVG`).',
      lede: 'O `WHERE` não consegue ver o resultado de um `SUM()` porque corre antes do agrupamento; para filtrar totais por grupo existe o `HAVING`.',
      analogyTitle: 'Peneirar antes de pesar vs escolher só os sacos pesados',
      analogyBody:
        '`WHERE` retira maçãs estragadas antes de encher os sacos; `HAVING` pesa os sacos já fechados pelo `GROUP BY` e fica apenas com os sacos acima de 2 500 €.',
      concepts: [
        '`WHERE` corre antes do `GROUP BY` e filtra linhas individuais (não conhece `SUM`, `COUNT` nem `AVG`).',
        '`HAVING` corre depois do `GROUP BY` e é o único sítio onde podes filtrar totais, contagens ou médias de cada grupo.',
        'Podes combinar os dois: `WHERE` escolhe o período; `HAVING` escolhe os grupos acima da meta.',
        'Uso clássico de auditoria: `GROUP BY chave HAVING COUNT(*) > 1` encontra imediatamente registos duplicados.',
      ],
      referenceTitle: 'Pipeline de filtragem em SQL',
      referenceRows: [
        {
          syntax: "WHERE data >= '2025-07-01'",
          meaning: 'Filtra linhas brutas antes de agrupar',
          example: 'Só 2.º semestre',
        },
        { syntax: 'GROUP BY produto', meaning: 'Agrega linhas por chave', example: 'Um grupo por artigo' },
        {
          syntax: 'HAVING SUM(quantidade) > 850',
          meaning: 'Filtra os grupos pelo agregado',
          example: 'Artigos de alta rotação',
        },
      ],
      engine: 'sql',
      exampleCode: `SELECT
  produto,
  SUM(quantidade) AS unidades,
  ROUND(SUM(quantidade * preco), 2) AS faturacao
FROM vendas
GROUP BY produto
HAVING SUM(quantidade * preco) > 2000
ORDER BY faturacao DESC;`,
      sqlChallenge: {
        description:
          'Encontra todos os produtos que venderam mais de 880 unidades no total do ano: mostra `produto` e `unidades`, ordenados por `unidades DESC`.',
        starterSql: `SELECT
  produto,
  SUM(quantidade) AS unidades
FROM vendas
GROUP BY produto;`,
        solutionSql: `SELECT
  produto,
  SUM(quantidade) AS unidades
FROM vendas
GROUP BY produto
HAVING SUM(quantidade) > 880
ORDER BY unidades DESC;`,
        hint: 'Usa HAVING SUM(quantidade) > 880 seguido de ORDER BY unidades DESC.',
        hints: [
          'Como o filtro depende da soma de cada produto, tem de vir **depois** do `GROUP BY` usando `HAVING`.',
          'Substitui o `;` final por `HAVING SUM(quantidade) > 880` e `ORDER BY unidades DESC;`.',
          'SELECT produto, SUM(quantidade) AS unidades\nFROM vendas\nGROUP BY produto\nHAVING SUM(quantidade) > 880\nORDER BY unidades DESC;',
        ],
        validate: (_cols, rows) => {
          const ok = rows.length === 4 && rows[0][0] === 'Leite' && Number(rows[0][1]) === 960;
          return {
            passed: ok,
            message: ok
              ? 'Certo: Leite (960), Açúcar (909), Queijo (906) e Fiambre (891) superaram as 880 unidades.'
              : 'Usa HAVING SUM(quantidade) > 880 e ordena por unidades DESC.',
          };
        },
      },
      quiz: {
        question:
          'Porque falha a query SELECT cliente_id, COUNT(*) FROM vendas WHERE COUNT(*) > 50 GROUP BY cliente_id?',
        options: [
          'Porque agregações não podem ir no WHERE; vão no HAVING.',
          'Porque COUNT(*) não pode ser usado com cliente_id.',
          'Porque o GROUP BY tem de ser escrito sempre antes do WHERE.',
          'Porque falta dar um nome à contagem com AS.',
        ],
        correctIndex: 0,
        explanation:
          'No momento em que o `WHERE` é executado os grupos ainda não existem; filtros sobre agregações pertencem ao `HAVING`.',
      },
    },
    {
      id: 'sql-06-joins',
      code: '06',
      title: 'INNER JOIN e LEFT JOIN: cruzar tabelas',
      estimatedMinutes: 25,
      hookQuestion:
        'A tabela `vendas` não tem a cidade do cliente — só `cliente_id`. Qual das 6 cidades (Lisboa, Porto, Braga…) traz mais euros para a caixa da Mercearia?',
      tldr: 'Liga tabelas com **`INNER JOIN`** (só correspondências) ou **`LEFT JOIN`** (mantém todos os registos da esquerda, mesmo sem compras) usando **`ON`**.',
      lede: 'A tabela `vendas` guarda apenas `cliente_id` e `produto_id`; com `JOIN` ligamos esses códigos às cidades dos clientes e às categorias dos produtos.',
      analogyTitle: 'Cruzar o número do cartão de cliente com o ficheiro de moradas',
      analogyBody:
        'O talão só imprime "Cliente #107" para não repetir nome e cidade 50 vezes. Com `JOIN` juntamos o talão à ficha #107 através da chave em comum.',
      concepts: [
        '`INNER JOIN` devolve apenas linhas que têm correspondência nas duas tabelas.',
        '`LEFT JOIN` mantém todas as linhas da tabela da esquerda, preenchendo com `NULL` se não houver par à direita (perfeito para achar clientes sem compras!).',
        'Usa sempre aliases curtos (`vendas v`, `clientes c`, `produtos p`) para qualificar `v.cliente_id = c.id`.',
        'Compara sempre `COUNT(*)` antes e depois de um `JOIN`: chaves duplicadas na tabela da direita multiplicam linhas e inflacionam somas.',
        'Num `LEFT JOIN`, pôr um filtro da tabela da direita no `WHERE` apaga os `NULL` e transforma-o num `INNER JOIN`. Põe esse filtro no `ON`.',
      ],
      referenceTitle: 'Tipos de JOIN em SQL',
      referenceRows: [
        {
          syntax: 'INNER JOIN t2 ON t1.fk = t2.id',
          meaning: 'Interseção entre duas tabelas',
          example: 'INNER JOIN produtos p ON p.id = v.produto_id',
        },
        {
          syntax: 'LEFT JOIN t2 ON t1.id = t2.fk',
          meaning: 'Preserva tudo da esquerda (mesmo sem par)',
          example: 'LEFT JOIN vendas v ON v.cliente_id = c.id',
        },
        {
          syntax: 'WHERE t2.fk IS NULL',
          meaning: 'Anti-join: encontra registos sem par',
          example: 'Clientes com zero compras',
        },
      ],
      engine: 'sql',
      exampleCode: `SELECT
  p.categoria,
  COUNT(*) AS transacoes,
  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao_eur
FROM vendas v
INNER JOIN produtos p ON p.id = v.produto_id
GROUP BY p.categoria
ORDER BY faturacao_eur DESC;`,
      sqlChallenge: {
        description:
          'Cruza `vendas` com `clientes` para calcular a faturação total por cidade: devolve `cidade` e `faturacao_eur` (arredondada a 2 casas), ordenadas da maior faturação para a menor.',
        starterSql: `SELECT
  c.cidade,
  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao_eur
FROM vendas v
-- Junta a tabela clientes e agrupa por cidade
`,
        solutionSql: `SELECT
  c.cidade,
  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao_eur
FROM vendas v
INNER JOIN clientes c ON c.id = v.cliente_id
GROUP BY c.cidade
ORDER BY faturacao_eur DESC;`,
        hint: 'INNER JOIN clientes c ON c.id = v.cliente_id GROUP BY c.cidade ORDER BY faturacao_eur DESC;',
        hints: [
          'Liga a chave `v.cliente_id` ao `c.id` da tabela `clientes`, depois agrupa por `c.cidade`.',
          'Adiciona `INNER JOIN clientes c ON c.id = v.cliente_id`, seguido de `GROUP BY c.cidade` e `ORDER BY faturacao_eur DESC;`.',
          'INNER JOIN clientes c ON c.id = v.cliente_id\nGROUP BY c.cidade\nORDER BY faturacao_eur DESC;',
        ],
        validate: (_cols, rows) => {
          const total = rows.reduce((acc, r) => acc + Number(r[1]), 0);
          const ok = rows.length === 6 && Math.abs(total - 26902.89) < 0.1 && Number(rows[0][1]) >= Number(rows[5][1]);
          return {
            passed: ok,
            message: ok
              ? `Certo: as 6 cidades somam os 26 902,89 € totais, lideradas por ${rows[0][0]}.`
              : 'Confirma o INNER JOIN clientes c ON c.id = v.cliente_id, GROUP BY c.cidade e ORDER BY faturacao_eur DESC.',
          };
        },
      },
      quiz: {
        question:
          'Queres listar todos os 120 clientes, incluindo os que nunca compraram nada (mostrando 0 €). Que JOIN deves usar a partir de clientes?',
        options: ['INNER JOIN vendas', 'CROSS JOIN vendas', 'LEFT JOIN vendas', 'RIGHT JOIN vendas'],
        correctIndex: 2,
        explanation:
          '`LEFT JOIN` a partir de `clientes` preserva os 120 clientes mesmo que algum não tenha linhas correspondentes em `vendas`.',
      },
    },
    {
      id: 'sql-07-case-coalesce',
      code: '07',
      title: 'CASE WHEN, COALESCE e limpeza em SQL',
      estimatedMinutes: 25,
      hookQuestion:
        'A Mercearia quer saber quantos dos seus 15 produtos são **Económicos** (`< 1 €`), **Intermédios** (`<= 3 €`) ou **Premium** (`> 3 €`) — sem exportar nada para Excel!',
      tldr: 'Cria faixas com **`CASE WHEN ... THEN ... ELSE ... END AS nome`** e protege nulos/zeros com **`COALESCE`** e **`NULLIF`**.',
      lede: 'Nem toda a limpeza exige Python: o SQL permite criar segmentos de valor com `CASE WHEN` e tratar vazios com `COALESCE` e `NULLIF`.',
      analogyTitle: 'Carimbar clientes Ouro, Prata e Bronze na própria consulta',
      analogyBody:
        '`CASE WHEN` é o `if / elif / else` do SQL: avalia condições por ordem e devolve uma etiqueta nova para cada linha ou cliente.',
      concepts: [
        '`CASE WHEN cond THEN valor ELSE outro END` cria colunas categóricas ou bandeiras binárias (`1`/`0`).',
        '`NULLIF(coluna, "")` transforma texto vazio `""` num verdadeiro `NULL`.',
        '`COALESCE(valor, padrao)` devolve o primeiro argumento não nulo.',
        'O `CASE WHEN` pára na primeira condição verdadeira: põe as condições mais específicas primeiro.',
        '`total / NULLIF(clientes, 0)` transforma `0` em `NULL` para evitar divisões por zero.',
      ],
      referenceTitle: 'Expressões condicionais e nulos',
      referenceRows: [
        {
          syntax: 'CASE WHEN ... THEN ... ELSE ... END',
          meaning: 'Lógica condicional em SQL',
          example: "CASE WHEN preco >= 3 THEN 'Premium' ELSE 'Base' END",
        },
        {
          syntax: 'COALESCE(x, 0)',
          meaning: 'Substitui NULL por valor padrão',
          example: 'COALESCE(NULLIF(quantidade, ""), "1")',
        },
        { syntax: 'TRIM(col)', meaning: 'Remove espaços nas extremidades', example: 'TRIM(produto)' },
      ],
      engine: 'sql',
      exampleCode: `SELECT
  linha,
  TRIM(COALESCE(NULLIF(produto, ''), 'Desconhecido')) AS produto_limpo,
  COALESCE(NULLIF(quantidade, ''), '1') AS qtd_limpa,
  REPLACE(preco, ',', '.') AS preco_ponto
FROM vendas_sujas;`,
      sqlChallenge: {
        description:
          'Classifica os 15 artigos de `produtos` nas faixas `"Económico"` (`preco < 1.00`), `"Intermédio"` (`preco <= 3.00`) e `"Premium"` (acima de `3.00`): conta quantos produtos há em cada faixa (colunas `faixa` e `qtd_produtos`, ordenadas por `qtd_produtos DESC`).',
        starterSql: `SELECT
  CASE
    WHEN preco < 1.00 THEN 'Económico'
    WHEN preco <= 3.00 THEN 'Intermédio'
    ELSE 'Premium'
  END AS faixa,
  COUNT(*) AS qtd_produtos
FROM produtos
-- Agrupa pela faixa e ordena
`,
        solutionSql: `SELECT
  CASE
    WHEN preco < 1.00 THEN 'Económico'
    WHEN preco <= 3.00 THEN 'Intermédio'
    ELSE 'Premium'
  END AS faixa,
  COUNT(*) AS qtd_produtos
FROM produtos
GROUP BY faixa
ORDER BY qtd_produtos DESC;`,
        hint: 'Acrescenta GROUP BY faixa ORDER BY qtd_produtos DESC;',
        hints: [
          'O `CASE WHEN ... END AS faixa` e o `COUNT(*)` já estão prontos — só falta agrupar pelo alias criado e ordenar.',
          'Escreve `GROUP BY faixa` seguido de `ORDER BY qtd_produtos DESC;`.',
          'GROUP BY faixa\nORDER BY qtd_produtos DESC;',
        ],
        validate: (_cols, rows) => {
          const sum = rows.reduce((a, r) => a + Number(r[1]), 0);
          const ok = rows.length === 3 && sum === 15 && Number(rows[0][1]) >= Number(rows[2][1]);
          return {
            passed: ok,
            message: ok
              ? 'Certo: os 15 produtos do catálogo ficaram classificados nas 3 faixas de preço.'
              : 'Agrupa por faixa e ordena por qtd_produtos DESC.',
          };
        },
      },
      quiz: {
        question: 'Qual é o resultado de COALESCE(NULL, NULL, "Porto", "Lisboa")?',
        options: ['NULL', '"Lisboa"', '"Porto, Lisboa"', '"Porto"'],
        correctIndex: 3,
        explanation:
          '`COALESCE` avalia os argumentos da esquerda para a direita e devolve o primeiro que não seja `NULL`.',
      },
    },
    {
      id: 'sql-08-cte-windows',
      code: '08',
      title: 'CTEs (WITH) e Window Functions (OVER)',
      estimatedMinutes: 30,
      hookQuestion:
        'A gerência quer ver os 12 meses de 2025 lado a lado com o **acumulado do ano** a crescer até fechar nos 26 902,89 € — sem perder nenhum mês no `GROUP BY`!',
      tldr: 'Organiza passos com **`WITH cte AS (...)`** e calcula acumulados/rankings sem colapsar linhas com **`SUM(x) OVER (ORDER BY mes)`**.',
      lede: 'O nível profissional do analista SQL: organizar consultas em etapas legíveis com `WITH` e calcular acumulados e rankings sem colapsar linhas.',
      analogyTitle: 'A coluna de saldo acumulado no extrato bancário',
      analogyBody:
        'Um `GROUP BY` esmaga os 12 meses numa linha só. Uma Window Function com `OVER (ORDER BY mes)` mantém cada mês visível e acrescenta ao lado o acumulado do ano até àquele mês.',
      concepts: [
        '`WITH nome_cte AS (...)` divide queries complexas em blocos limpos e fáceis de auditar.',
        '`SUM(valor) OVER (ORDER BY mes)` calcula o total acumulado (*running total*) linha a linha sem colapsar a tabela.',
        '`RANK() OVER (PARTITION BY categoria ORDER BY faturacao DESC)` cria rankings independentes dentro de cada categoria.',
        '`ROW_NUMBER` (1, 2, 3), `RANK` (1, 1, 3) e `DENSE_RANK` (1, 1, 2) tratam empates de formas diferentes.',
        'Deduplicação profissional: `ROW_NUMBER() OVER (PARTITION BY chave ORDER BY data DESC, id DESC) AS rn` numa CTE + `WHERE rn = 1`.',
      ],
      referenceTitle: 'CTEs e funções de janela',
      referenceRows: [
        {
          syntax: 'WITH cte AS (SELECT ...) SELECT ...',
          meaning: 'Tabela temporária nomeada para a query',
          example: 'WITH mensal AS (...)',
        },
        {
          syntax: 'SUM(x) OVER (ORDER BY data)',
          meaning: 'Soma acumulada ordenada',
          example: 'Acumulado anual mês a mês',
        },
        {
          syntax: 'RANK() OVER (PARTITION BY g ORDER BY x DESC)',
          meaning: 'Posição no ranking por grupo',
          example: 'Top produto por categoria',
        },
        {
          syntax: 'ROW_NUMBER() OVER (PARTITION BY id ORDER BY data DESC) = 1',
          meaning: 'Deduplica mantendo o registo mais recente por chave',
          example: 'Última compra de cada cliente',
        },
      ],
      engine: 'sql',
      exampleCode: `WITH por_produto AS (
  SELECT
    p.categoria,
    p.nome AS produto,
    ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao
  FROM vendas v
  INNER JOIN produtos p ON p.id = v.produto_id
  GROUP BY p.categoria, p.nome
)
SELECT
  categoria,
  produto,
  faturacao,
  RANK() OVER (PARTITION BY categoria ORDER BY faturacao DESC) AS pos_na_categoria
FROM por_produto
ORDER BY categoria, pos_na_categoria;`,
      sqlChallenge: {
        description:
          'Calcula a faturação mensal de 2025 (`SUBSTR(data, 1, 7) AS mes`) e o acumulado anual mês a mês: devolve 12 linhas com `mes`, `faturacao_mes` e `acumulado_ano`.',
        starterSql: `WITH mensal AS (
  SELECT
    SUBSTR(data, 1, 7) AS mes,
    ROUND(SUM(quantidade * preco), 2) AS faturacao_mes
  FROM vendas
  GROUP BY SUBSTR(data, 1, 7)
)
SELECT
  mes,
  faturacao_mes
  -- Acrescenta a coluna acumulado_ano usando SUM(...) OVER (ORDER BY mes)
FROM mensal
ORDER BY mes;`,
        solutionSql: `WITH mensal AS (
  SELECT
    SUBSTR(data, 1, 7) AS mes,
    ROUND(SUM(quantidade * preco), 2) AS faturacao_mes
  FROM vendas
  GROUP BY SUBSTR(data, 1, 7)
)
SELECT
  mes,
  faturacao_mes,
  ROUND(SUM(faturacao_mes) OVER (ORDER BY mes), 2) AS acumulado_ano
FROM mensal
ORDER BY mes;`,
        hint: 'Usa ROUND(SUM(faturacao_mes) OVER (ORDER BY mes), 2) AS acumulado_ano.',
        hints: [
          'A CTE `mensal` já te entrega os 12 meses — só precisas de adicionar uma 3.ª coluna no `SELECT` final com vírgula após `faturacao_mes`.',
          'Aplica `SUM(faturacao_mes) OVER (ORDER BY mes)` dentro de `ROUND(..., 2)` com alias `acumulado_ano`.',
          'ROUND(SUM(faturacao_mes) OVER (ORDER BY mes), 2) AS acumulado_ano',
        ],
        validate: (cols, rows) => {
          const ok =
            rows.length === 12 &&
            cols.length === 3 &&
            rows[0][0] === '2025-01' &&
            Math.abs(Number(rows[11][2]) - 26902.89) < 0.1;
          return {
            passed: ok,
            message: ok
              ? 'O acumulado de dezembro fecha exatamente nos 26 902,89 € anuais.'
              : 'Confirma que devolves 3 colunas para os 12 meses e que o último acumulado fecha em 26902.89.',
          };
        },
      },
      quiz: {
        question: 'Qual cláusula dentro de OVER (...) reinicia o ranking ou a soma para cada categoria separadamente?',
        options: ['GROUP BY categoria', 'PARTITION BY categoria', 'ORDER BY categoria', 'SPLIT BY categoria'],
        correctIndex: 1,
        explanation:
          '`PARTITION BY` divide a janela por grupos (como categorias ou cidades) sem reduzir o número de linhas.',
      },
    },
    {
      id: 'sql-09-subqueries-exists-union',
      code: '09',
      title: 'Subqueries, EXISTS vs IN e UNION ALL',
      estimatedMinutes: 25,
      hookQuestion:
        'Quais artigos da Mercearia custam **acima da média do catálogo** — sem teres de calcular a média à mão nem atualizar o número quando o Azeite subir de preço?',
      tldr: 'Calcula valores dinâmicos com **`(SELECT AVG(...))`**, verifica existência com **`EXISTS`** / **`NOT EXISTS`** e empilha tabelas com **`UNION ALL`**.',
      lede: 'Domina subconsultas escalares, verificação rápida de existência com `EXISTS` e consolidação de múltiplas tabelas com `UNION ALL`.',
      analogyTitle: 'O post-it no balcão antes de percorrer as prateleiras',
      analogyBody:
        'Antes de assinalares que produtos custam acima da média da loja, calculas o preço médio e escreves esse número num post-it colado no balcão — essa consulta pequena entre parênteses é a **subquery**. Já o `UNION ALL` é empilhar duas pastas com a mesma capa numa só pilha.',
      concepts: [
        'Subquery escalar: devolve 1 único valor que entra numa comparação (ex.: `WHERE preco > (SELECT AVG(preco) FROM produtos)`).',
        '`EXISTS (SELECT 1 FROM vendas v WHERE v.cliente_id = c.id)` pára na primeira correspondência, sendo mais rápido e seguro do que `IN`/`NOT IN`.',
        '`NOT IN` falha silenciosamente se a subquery devolver um único `NULL` (resultado vazio sem erro); prefere sempre `NOT EXISTS`.',
        '`UNION ALL` empilha resultados de duas queries com as mesmas colunas tal como estão; `UNION` faz um passo extra pesado para remover duplicados.',
      ],
      beginnerSteps: [
        'Testa primeiro a query interior sozinha (`SELECT AVG(preco) FROM produtos`) para confirmar o que devolve.',
        'Coloca a query interior entre parênteses curvos `()` dentro do `WHERE`.',
        'Usa `UNION ALL` quando quiseres juntar duas listas de resultados com as mesmas colunas.',
      ],
      proPractice:
        'Em bases de dados de produção com milhões de registos, `NOT EXISTS` é muito mais seguro do que `NOT IN` porque `NOT IN` devolve zero linhas silenciosamente se houver um único `NULL`.',
      commonPitfall:
        'Usar `UNION` simples por hábito quando não há duplicados para remover, desperdiçando memória num sort desnecessário (prefere `UNION ALL`).',
      referenceTitle: 'Subconsultas e Operadores de Conjunto',
      referenceRows: [
        {
          syntax: 'WHERE col > (SELECT AVG(col) FROM t)',
          meaning: 'Subquery escalar de comparação dinâmica',
          example: 'Artigos acima do preço médio',
        },
        {
          syntax: 'WHERE EXISTS (SELECT 1 FROM t2 WHERE ...)',
          meaning: 'Filtra se existir pelo menos 1 registo relacionado',
          example: 'Clientes com compras de Azeite',
        },
        {
          syntax: 'SELECT ... UNION ALL SELECT ...',
          meaning: 'Empilha duas consultas com as mesmas colunas',
          example: 'Comparar série Base vs Sazonal',
        },
      ],
      engine: 'sql',
      exampleCode: `-- Compara num único resultado a série Base e a série Sazonal com UNION ALL:
SELECT 'Base Uniforme' AS serie, COUNT(*) AS linhas, ROUND(SUM(quantidade * preco), 2) AS faturacao
FROM vendas
UNION ALL
SELECT 'Sazonal Realista' AS serie, COUNT(*) AS linhas, ROUND(SUM(quantidade * preco), 2) AS faturacao
FROM vendas_sazonais;`,
      sqlChallenge: {
        description:
          'Usando uma subquery no `WHERE`, seleciona `nome`, `categoria` e `preco` de todos os produtos cujo `preco` seja estritamente superior ao preço médio de todos os produtos da tabela `produtos`, ordenados por `preco DESC`.',
        starterSql: `SELECT
  nome,
  categoria,
  preco
FROM produtos
-- Filtra onde preco > (subquery com a média de preco de produtos) e ordena por preco DESC
`,
        solutionSql: `SELECT
  nome,
  categoria,
  preco
FROM produtos
WHERE preco > (SELECT AVG(preco) FROM produtos)
ORDER BY preco DESC;`,
        hint: 'Usa WHERE preco > (SELECT AVG(preco) FROM produtos) ORDER BY preco DESC;',
        hints: [
          'Em vez de escreveres `2.09` à mão, coloca entre parênteses a query que calcula `AVG(preco)` em `produtos`.',
          'Escreve `WHERE preco > (SELECT AVG(preco) FROM produtos)` e ordena com `ORDER BY preco DESC;`.',
          'WHERE preco > (SELECT AVG(preco) FROM produtos)\nORDER BY preco DESC;',
        ],
        validate: (cols, rows) => {
          const ok = rows.length === 5 && cols.length === 3 && rows[0][0] === 'Azeite' && rows[4][0] === 'Ovos (dúzia)';
          return {
            passed: ok,
            message: ok
              ? 'Certo! O preço médio do catálogo é 2.09 € e encontraste os 5 produtos acima dessa média.'
              : 'Filtra com WHERE preco > (SELECT AVG(preco) FROM produtos) e ordena por preco DESC.',
          };
        },
      },
      quiz: {
        question: 'Qual é o grande perigo de usar WHERE id NOT IN (SELECT id_pai FROM tabela) em SQL profissional?',
        options: [
          'Se a subquery devolver um NULL, não sai nenhuma linha.',
          'Fica lento, mas o resultado está sempre certo.',
          'Só funciona se a subquery devolver um único valor.',
          'Repete linhas do resultado quando a subquery tem ids duplicados.',
        ],
        correctIndex: 0,
        explanation:
          '`X NOT IN (1, 2, NULL)` dá `UNKNOWN` para todas as linhas e o resultado vem vazio, sem erro nenhum. Por isso prefere-se `NOT EXISTS` ou `LEFT JOIN ... IS NULL`.',
      },
    },
    {
      id: 'sql-10-medias-moveis-rfm',
      code: '10',
      title: 'Médias móveis (ROWS BETWEEN) e matriz RFM de clientes',
      estimatedMinutes: 30,
      hookQuestion:
        'As vendas sazonais da Mercearia sobem e descem todos os meses — como suavizas o ruído com uma **média móvel de 3 meses** para ver a verdadeira aceleração de Natal?',
      tldr: 'Usa **`AVG(x) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`** para médias móveis de 3 meses e **RFM** nos treinos.',
      lede: 'Calcula médias móveis de 3 meses em SQL usando frames de janela (`ROWS BETWEEN`) no desafio e, nos dois treinos, constrói e segmenta a tabela RFM (Recência, Frequência, Valor Monetário).',
      analogyTitle: 'A média das últimas 3 contas da luz e a caderneta de 3 carimbos',
      analogyBody:
        'Uma conta da luz alta num mês de frio não quer dizer que gastas demais o ano todo: olhas para a média das últimas 3 contas (**média móvel**) para ver a tendência real. Já o **RFM** é a caderneta do merceeiro com três carimbos por cliente: veio há pouco tempo (R)? Vem muitas vezes (F)? Deixa muito dinheiro na caixa (M)?',
      concepts: [
        '`AVG(faturacao) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` calcula a média móvel trimestral.',
        '`JULIANDAY("2025-12-31") - JULIANDAY(MAX(data))` calcula há quantos dias o cliente fez a última compra (Recência).',
        'A análise **RFM** é o modelo padrão na indústria para segmentar clientes em Campeões, Fiéis e Em Risco.',
        '`ROWS BETWEEN` conta **linhas**, não meses de calendário: confirma sempre que não há meses em falta na série.',
      ],
      beginnerSteps: [
        'Prepara primeiro uma CTE com a faturação de cada mês (`mensal_saz`).',
        'Usa `AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` para a média móvel de 3 meses.',
        'Arredonda com `ROUND(..., 2)` e dá o alias `media_movel_3m`.',
      ],
      proPractice:
        'Em dashboards financeiros, acompanha-se sempre a média móvel de 7 dias (MM7) ou 3 meses (MM3) para isolar a tendência estrutural do ruído de feriados.',
      commonPitfall:
        'Esquecer a cláusula `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`, o que calcula a média acumulada desde janeiro em vez da janela móvel de 3 meses.',
      referenceTitle: 'Janelas Móveis e RFM em SQL',
      referenceRows: [
        {
          syntax: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
          meaning: 'Janela de 3 linhas (2 anteriores + atual)',
          example: 'Média móvel trimestral',
        },
        { syntax: 'MAX(data)', meaning: 'Data da compra mais recente do cliente', example: 'Base da Recência (R)' },
        {
          syntax: 'COUNT(DISTINCT data)',
          meaning: 'Número de dias em que o cliente visitou a loja',
          example: 'Frequência de visitas (F)',
        },
      ],
      engine: 'sql',
      exampleCode: `-- Média móvel de 3 meses sobre a tabela base vendas (padrão ROWS BETWEEN):
WITH mensal AS (
  SELECT
    SUBSTR(data, 1, 7) AS mes,
    ROUND(SUM(quantidade * preco), 2) AS faturacao_mes
  FROM vendas
  GROUP BY SUBSTR(data, 1, 7)
)
SELECT
  mes,
  faturacao_mes,
  ROUND(AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3m
FROM mensal
ORDER BY mes;`,
      sqlChallenge: {
        description:
          'Sobre a tabela `vendas_sazonais`, calcula para os 12 meses de 2025: `mes`, `faturacao_mes` e `media_movel_3m` (média móvel do mês atual e dos 2 meses anteriores usando `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`, arredondada a 2 casas).',
        starterSql: `WITH mensal_saz AS (
  SELECT
    SUBSTR(data, 1, 7) AS mes,
    ROUND(SUM(quantidade * preco), 2) AS faturacao_mes
  FROM vendas_sazonais
  GROUP BY SUBSTR(data, 1, 7)
)
SELECT
  mes,
  faturacao_mes
  -- Acrescenta media_movel_3m usando AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
FROM mensal_saz
ORDER BY mes;`,
        solutionSql: `WITH mensal_saz AS (
  SELECT
    SUBSTR(data, 1, 7) AS mes,
    ROUND(SUM(quantidade * preco), 2) AS faturacao_mes
  FROM vendas_sazonais
  GROUP BY SUBSTR(data, 1, 7)
)
SELECT
  mes,
  faturacao_mes,
  ROUND(AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3m
FROM mensal_saz
ORDER BY mes;`,
        hint: 'Usa ROUND(AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3m.',
        hints: [
          'A CTE `mensal_saz` já agrega os 12 meses — só precisas de acrescentar a 3.ª coluna com `AVG(...) OVER (...)`.',
          'Dentro do `OVER (...)`, ordena por `mes` e limita a janela com `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`, envolvendo tudo em `ROUND(..., 2)`.',
          'ROUND(AVG(faturacao_mes) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3m',
        ],
        validate: (cols, rows) => {
          const formaCerta = rows.length === 12 && cols.length === 3;
          const valoresCertos =
            formaCerta &&
            [
              [0, 2185.21],
              [1, 1889.22],
              [11, 4267.66],
            ].every(([i, v]) => Math.abs(Number(rows[i][2]) - v) < 0.011);
          return {
            passed: valoresCertos,
            message: valoresCertos
              ? 'A média móvel do 4.º trimestre mostra claramente a aceleração de Natal.'
              : !formaCerta
                ? 'Confirma que tens 3 colunas (mes, faturacao_mes, media_movel_3m) para os 12 meses de vendas_sazonais.'
                : 'A forma está certa, mas a média móvel não: confirma ROWS BETWEEN 2 PRECEDING AND CURRENT ROW, ORDER BY mes e ROUND(..., 2).',
          };
        },
      },
      quiz: {
        question:
          'Na janela ROWS BETWEEN 6 PRECEDING AND CURRENT ROW sobre uma tabela diária ordenada por data, quantos dias entram no cálculo de cada linha?',
        options: [
          '6 dias (o dia atual não conta)',
          '13 dias (6 antes, o atual e 6 depois)',
          '7 dias (os 6 anteriores e o atual)',
          '7 dias (o atual e os 6 seguintes)',
        ],
        correctIndex: 2,
        explanation: '6 anteriores + 1 atual = janela móvel exata de 7 dias (1 semana completa).',
      },
    },
    {
      id: 'sql-11-revisao',
      code: '11',
      title: 'Revisão geral: o relatório por cidade',
      estimatedMinutes: 30,
      hookQuestion:
        'Reunião de segunda-feira: Lisboa fatura mais no total, mas que cidade tem o **cliente mais valioso** da Mercearia — e qual cidade pequena fica de fora do relatório?',
      tldr: 'Constrói por camadas: **`JOIN`** → **`GROUP BY`** → **`COUNT(DISTINCT ...)`** + **`CASE WHEN`** → **`HAVING`** → **`ORDER BY DESC`**.',
      lede: 'O dono quer saber, cidade a cidade, quantos clientes compraram, quanto faturou cada cidade e quanto vale em média cada cliente. Respondes com uma só query que junta quase tudo o que aprendeste na trilha.',
      analogyTitle: 'A reunião de segunda-feira',
      analogyBody:
        'Até aqui cada etapa treinava uma peça: filtrar, agrupar, juntar tabelas, classificar. Num pedido real as peças vêm todas juntas. Antes de escrever, separa a pergunta em passos: de onde vêm os dados, como se juntam, por que coluna se agrupa, que grupos ficam de fora e como se ordena.',
      beginnerSteps: [
        '`FROM vendas v JOIN clientes c ON c.id = v.cliente_id`: junta a cidade a cada venda.',
        '`GROUP BY c.cidade`: uma linha por cidade.',
        '`COUNT(DISTINCT v.cliente_id)` conta clientes, não vendas; `ROUND(SUM(v.quantidade * v.preco), 2)` dá a faturação.',
        '`HAVING` filtra as cidades com pelo menos 15 clientes; `CASE WHEN` classifica cada cidade.',
        '`ORDER BY faturacao DESC` põe a cidade mais forte em cima.',
      ],
      concepts: [
        'Ordem de escrita: `SELECT`, `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.',
        '`COUNT(*)` conta vendas e `COUNT(DISTINCT cliente_id)` conta clientes diferentes — confundir os dois distorce o valor por cliente.',
        'Valor médio por cliente = faturação total ÷ clientes distintos (não `AVG` da linha).',
        "`CASE WHEN` pode usar agregações: `CASE WHEN SUM(...) >= 4500 THEN 'Alta' ELSE 'Normal' END`.",
        'Escreve e corre a query por camadas: primeiro o `JOIN`, depois o `GROUP BY`, depois o `HAVING`.',
      ],
      proPractice:
        'Num relatório para a direção, cada número precisa de uma definição clara. "Clientes" quer dizer clientes distintos que compraram no período, e isso deve estar escrito ao lado da tabela.',
      commonPitfall:
        'Usar `COUNT(*)` para contar clientes: dá o número de vendas, e uma cidade com poucos clientes muito assíduos parece maior do que é.',
      referenceTitle: 'As peças da query, por ordem de execução',
      referenceRows: [
        {
          syntax: 'FROM vendas v JOIN clientes c ON c.id = v.cliente_id',
          meaning: 'Junta as tabelas',
          example: 'Cada venda ganha a cidade do cliente',
        },
        {
          syntax: "WHERE v.data >= '2025-07-01'",
          meaning: 'Filtra linhas antes de agrupar',
          example: 'Só o 2.º semestre',
        },
        { syntax: 'GROUP BY c.cidade', meaning: 'Uma linha por cidade', example: '6 cidades' },
        {
          syntax: 'HAVING COUNT(DISTINCT v.cliente_id) >= 15',
          meaning: 'Filtra grupos',
          example: 'Tira cidades com poucos clientes',
        },
        { syntax: 'ORDER BY faturacao DESC', meaning: 'Ordena o resultado final', example: 'A maior em cima' },
      ],
      engine: 'sql',
      exampleCode: `-- Primeira camada: juntar e espreitar antes de agrupar
SELECT v.data, c.nome, c.cidade, v.produto, v.quantidade * v.preco AS subtotal
FROM vendas v
JOIN clientes c ON c.id = v.cliente_id
LIMIT 5;`,
      sqlChallenge: {
        description:
          "Mostra, por cidade: `cidade`, `clientes` (clientes diferentes que compraram), `faturacao` (arredondada a 2 casas), `valor_por_cliente` (`faturacao / clientes`, 2 casas) e `escalao` (`'Alta'` se a faturação for 4500 € ou mais, `'Normal'` nos outros casos). Deixa de fora as cidades com menos de 15 clientes e ordena por `faturacao`, da maior para a menor.",
        starterSql: `SELECT
  c.cidade,
  COUNT(*) AS clientes,
  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao
FROM vendas v
JOIN clientes c ON c.id = v.cliente_id
GROUP BY c.cidade;`,
        solutionSql: `SELECT
  c.cidade,
  COUNT(DISTINCT v.cliente_id) AS clientes,
  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao,
  ROUND(SUM(v.quantidade * v.preco) / COUNT(DISTINCT v.cliente_id), 2) AS valor_por_cliente,
  CASE WHEN SUM(v.quantidade * v.preco) >= 4500 THEN 'Alta' ELSE 'Normal' END AS escalao
FROM vendas v
JOIN clientes c ON c.id = v.cliente_id
GROUP BY c.cidade
HAVING COUNT(DISTINCT v.cliente_id) >= 15
ORDER BY faturacao DESC;`,
        hint: "Conta clientes com COUNT(DISTINCT v.cliente_id), filtra com HAVING COUNT(DISTINCT v.cliente_id) >= 15 e classifica com CASE WHEN SUM(v.quantidade * v.preco) >= 4500 THEN 'Alta' ELSE 'Normal' END.",
        hints: [
          'Troca `COUNT(*)` por `COUNT(DISTINCT v.cliente_id)` para contar clientes reais, e acrescenta as colunas `valor_por_cliente` e `escalao`.',
          'Depois do `GROUP BY c.cidade`, filtra as cidades com `HAVING COUNT(DISTINCT v.cliente_id) >= 15` e ordena com `ORDER BY faturacao DESC;`.',
          "SELECT c.cidade,\n  COUNT(DISTINCT v.cliente_id) AS clientes,\n  ROUND(SUM(v.quantidade * v.preco), 2) AS faturacao,\n  ROUND(SUM(v.quantidade * v.preco) / COUNT(DISTINCT v.cliente_id), 2) AS valor_por_cliente,\n  CASE WHEN SUM(v.quantidade * v.preco) >= 4500 THEN 'Alta' ELSE 'Normal' END AS escalao\nFROM vendas v\nJOIN clientes c ON c.id = v.cliente_id\nGROUP BY c.cidade\nHAVING COUNT(DISTINCT v.cliente_id) >= 15\nORDER BY faturacao DESC;",
        ],
        validate: (cols, rows) => {
          const col = (nome: string) => cols.indexOf(nome);
          const [iC, iN, iF, iV, iE] = ['cidade', 'clientes', 'faturacao', 'valor_por_cliente', 'escalao'].map(col);
          if ([iC, iN, iF, iV, iE].some((i) => i < 0)) {
            return {
              passed: false,
              message: 'Faltam colunas: o resultado deve ter cidade, clientes, faturacao, valor_por_cliente e escalao.',
            };
          }
          const linha = (cidade: string) => rows.find((r) => r[iC] === cidade);
          const lisboa = linha('Lisboa');
          const braga = linha('Braga');
          const porto = linha('Porto');
          if (rows.length !== 5 || linha('Maia')) {
            return {
              passed: false,
              message: `Devem ficar 5 cidades (a Maia, com 10 clientes, sai no HAVING). Obtive ${rows.length}.`,
            };
          }
          if (!lisboa || Number(lisboa[iN]) !== 26) {
            return {
              passed: false,
              message:
                'Lisboa deve ter 26 clientes. Conta clientes diferentes com COUNT(DISTINCT v.cliente_id), não vendas.',
            };
          }
          const ordenado = rows.every((r, i) => i === 0 || Number(rows[i - 1][iF]) >= Number(r[iF]));
          const ok =
            ordenado &&
            rows[0][iC] === 'Lisboa' &&
            Math.abs(Number(lisboa[iF]) - 5885.34) < 0.01 &&
            !!braga &&
            Math.abs(Number(braga[iV]) - 254.18) < 0.01 &&
            braga[iE] === 'Alta' &&
            !!porto &&
            porto[iE] === 'Normal';
          return {
            passed: ok,
            message: ok
              ? 'Certo: Lisboa lidera com 5 885,34 €, mas é Braga que tem o maior valor por cliente (254,18 €). Porto e Matosinhos ficam abaixo dos 4 500 €.'
              : 'Confirma a ordem (faturacao DESC), o valor_por_cliente (faturação / clientes) e o CASE com o limite de 4500.',
          };
        },
      },
      quiz: {
        question:
          'Uma cidade tem 300 vendas feitas por 20 clientes. O que dá COUNT(*) e o que dá COUNT(DISTINCT cliente_id) para essa cidade?',
        options: ['20 e 300', '300 nos dois casos', '20 nos dois casos', '300 e 20'],
        correctIndex: 3,
        explanation:
          '`COUNT(*)` conta linhas, ou seja, vendas (300). `COUNT(DISTINCT cliente_id)` conta clientes diferentes (20).',
      },
    },
  ],
};
