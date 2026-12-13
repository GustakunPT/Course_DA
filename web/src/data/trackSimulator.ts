import { simulatorIndex } from './simulatorIndex';
import type { Lesson, SqlChallengeSpec, Track, MissionSpec } from './types';

type Cell = string | number;

function exercise(
  description: string,
  table: string,
  solutionSql: string,
  expected: Cell[][],
  hints: string[],
): SqlChallengeSpec {
  return {
    description,
    starterSql: 'SELECT * FROM ' + table + ' LIMIT 5;',
    solutionSql,
    hints,
    hint: 'Confere o formato pedido. Abre uma pista se precisares de ajuda.',
    validate(columns, rows) {
      const fail = (message: string) => ({ passed: false, message });
      if (columns.length !== expected[0].length)
        return fail('Devolve ' + expected[0].length + ' colunas, pela ordem do enunciado.');
      if (rows.length !== expected.length)
        return fail('Verifica a granularidade. São esperadas ' + expected.length + ' linhas.');
      for (const [i, row] of expected.entries()) {
        for (const [j, value] of row.entries()) {
          const actual = rows[i][j];
          if (
            typeof value === 'number'
              ? typeof actual !== 'number' || !Number.isFinite(actual) || Math.abs(actual - value) > 0.00001
              : actual !== value
          )
            return fail('Confere a linha ' + (i + 1) + ', coluna ' + (j + 1) + '. Revê filtros, cálculos e ordenação.');
        }
      }
      return { passed: true, message: 'Resultado confirmado para os dados desta missão.' };
    },
  };
}

const orders = 'encomendas(pedido, dia, canal, zona, euros) · Uma linha por pedido. O dia é o da encomenda.';
const payments =
  'pagamentos(evento, pedido, estado) · Cada evento é uma tentativa. Estados possíveis: pago, pendente e falhou.';
const refunds =
  'devolucoes(id, pedido, euros) · Cada registo é uma devolução parcial ou total, imputada ao dia da encomenda.';
const net = `WITH reembolsos AS (
  SELECT pedido, SUM(euros) AS total FROM devolucoes GROUP BY pedido
), base AS (
  SELECT e.*, e.euros - COALESCE(r.total, 0) AS liquido
  FROM encomendas e LEFT JOIN reembolsos r USING (pedido)
  WHERE EXISTS (SELECT 1 FROM pagamentos p WHERE p.pedido=e.pedido AND estado='pago')
)`;

function day(
  index: number,
  lede: string,
  concepts: string[],
  mission: MissionSpec,
  main: SqlChallengeSpec,
  control: SqlChallengeSpec,
  question: string,
  options: string[],
  explanation: string,
): Lesson {
  const meta = simulatorIndex.lessons[index];
  return {
    ...meta,
    lede,
    concepts,
    mission,
    analogyTitle: 'Pedido da equipa',
    analogyBody: lede,
    referenceTitle: 'Dados',
    referenceRows: [],
    exampleCode: concepts.map((s) => 'SELECT * FROM ' + s.split('(')[0] + ' LIMIT 5;').join('\n'),
    sqlChallenge: main,
    practiceSql: [{ ...control, title: 'Controlo de qualidade' }],
    quiz: { question, options, correctIndex: meta.quiz.correctIndex, explanation },
  };
}

export const simulatorTrack: Track = {
  ...simulatorIndex,
  lessons: [
    day(
      0,
      'A responsável de operações quer atualizar o relatório de 4 e 5 de maio. Quanto foi efetivamente pago em cada dia, antes de devoluções? Conta uma venda quando existe pelo menos um pagamento bem-sucedido.',
      [orders, payments],
      {
        recipient: 'Operações',
        prompt: 'Que dia teve mais vendas pagas? Explica o que ficou de fora do fecho.',
        objection: 'O diretor quer somar todas as tentativas para medir vendas. Que risco há nessa conta?',
        review:
          'O fecho passa de 4 para 5 vendas e de 220 € para 235 €. Há tentativas repetidas. O valor bruto pago ainda não desconta devoluções.',
      },
      exercise(
        'Apresenta dia, número de encomendas pagas e euros brutos pagos. Ordena por dia crescente.',
        'encomendas',
        `SELECT dia, COUNT(*), SUM(euros)
FROM encomendas
WHERE pedido IN (SELECT pedido FROM pagamentos WHERE estado='pago')
GROUP BY dia ORDER BY dia;`,
        [
          ['2026-05-04', 4, 220],
          ['2026-05-05', 5, 235],
        ],
        [
          'Define a unidade de venda.',
          'Uma encomenda pode ter várias tentativas.',
          'Usa IN com os pedidos pagos antes de agrupar por dia.',
        ],
      ),
      exercise(
        'Devolve uma linha com o número de eventos de pagamento e o número de pedidos distintos nesses eventos.',
        'pagamentos',
        'SELECT COUNT(*), COUNT(DISTINCT pedido) FROM pagamentos;',
        [[15, 12]],
        [
          'Compara linhas com identificadores.',
          'Ambas as contagens usam pagamentos.',
          'Experimenta COUNT(DISTINCT pedido).',
        ],
      ),
      'Que unidade deve aparecer numa linha da base usada para somar vendas?',
      ['Uma tentativa de pagamento', 'Uma encomenda paga', 'Um cliente por dia', 'Uma linha por montante distinto'],
      'Uma encomenda pode originar vários eventos. Somar todas as linhas após um JOIN pode inflacionar a faturação.',
    ),
    day(
      1,
      'Finanças apurou 380 € líquidos nos dois dias. A equipa comercial apresenta 455 € brutos. Reconcilia os valores e recomenda qual publicar no relatório de receita líquida.',
      [orders, payments, refunds],
      {
        recipient: 'Finanças',
        prompt: 'Explica a diferença em euros e decide se o fecho líquido pode avançar.',
        objection: 'Porque não basta usar SUM(DISTINCT euros) depois de juntar as tabelas?',
        review:
          '455 € pagos menos 75 € devolvidos dão 380 €. O pedido 102 tem duas devoluções. Pedidos distintos podem ter o mesmo preço.',
      },
      exercise(
        'Devolve por dia crescente o dia, euros brutos pagos, euros devolvidos e euros líquidos. Usa apenas pedidos pagos.',
        'devolucoes',
        net + '\nSELECT dia, SUM(euros), SUM(euros-liquido), SUM(liquido) FROM base GROUP BY dia ORDER BY dia;',
        [
          ['2026-05-04', 220, 15, 205],
          ['2026-05-05', 235, 60, 175],
        ],
        [
          'Compara a unidade de cada tabela.',
          'Preserva as vendas sem devolução.',
          'Agrupa as devoluções por pedido antes de LEFT JOIN e usa COALESCE.',
        ],
      ),
      exercise(
        'Lista só pedidos com mais de uma devolução, com pedido, número de devoluções e total devolvido, por pedido crescente.',
        'devolucoes',
        'SELECT pedido, COUNT(*), SUM(euros) FROM devolucoes GROUP BY pedido HAVING COUNT(*)>1 ORDER BY pedido;',
        [[102, 2, 15]],
        ['Conta registos por pedido.', 'O filtro aplica-se ao grupo.', 'Usa HAVING COUNT(*) > 1.'],
      ),
      'Se dois pedidos pagos tiverem o mesmo montante, como preservas as duas vendas?',
      [
        'Somo só valores distintos',
        'Escolho o primeiro pedido',
        'Agrego por identificador antes de somar',
        'Uso a média do dia',
      ],
      'A identidade é dada pelo pedido. Um valor repetido pode corresponder a duas compras legítimas.',
    ),
    day(
      2,
      'Marketing quer interromper uma campanha porque a conversão semanal baixou. Investiga a mudança no agregado semanal do site, independente da amostra de encomendas. Que informação pedirias antes de mudar o orçamento?',
      [
        'visitas(semana, origem, sessoes, compras) · Totais por semana e fonte de tráfego. Conversão em % = 100 × compras / sessões.',
      ],
      {
        recipient: 'Marketing',
        prompt: 'Quantifica a mudança da conversão em pontos percentuais e propõe uma hipótese alternativa.',
        objection: 'Podemos culpar a campanha com estes dados? Que comparação está em falta?',
        review:
          'A conversão cai de 7,5% para 5,6% (−1,9 pontos percentuais). Pesquisa desce de 5% para 3% e ganha peso. Falta distinguir campanha, público e alterações de medição antes de cortar investimento.',
      },
      exercise(
        'Devolve semana, sessões totais, compras totais e conversão percentual a duas casas, por semana crescente.',
        'visitas',
        'SELECT semana, SUM(sessoes), SUM(compras), ROUND(100.0*SUM(compras)/SUM(sessoes),2) FROM visitas GROUP BY semana ORDER BY semana;',
        [
          [18, 800, 60, 7.5],
          [19, 1000, 56, 5.6],
        ],
        ['Pensa no peso de cada origem.', 'Calcula a taxa depois de somar.', 'Usa 100.0 para evitar divisão inteira.'],
      ),
      exercise(
        'Compara as origens. Devolve origem, conversão % na semana 18 e na 19, arredondadas a duas casas, por origem crescente.',
        'visitas',
        `SELECT origem, ROUND(MAX(CASE WHEN semana=18 THEN 100.0*compras/sessoes END),2),
 ROUND(MAX(CASE WHEN semana=19 THEN 100.0*compras/sessoes END),2)
FROM visitas GROUP BY origem ORDER BY origem;`,
        [
          ['Direto', 10, 10],
          ['Email', 15, 15],
          ['Pesquisa', 5, 3],
        ],
        [
          'Cada par origem e semana é único.',
          'Coloca as duas semanas lado a lado.',
          'Usa MAX(CASE WHEN semana=18 THEN ... END).',
        ],
      ),
      'Que conclusão é defensável com um agregado por origem?',
      [
        'Localizar a quebra e pedir dados por campanha',
        'Provar que o anúncio causou a quebra',
        'Atribuir a queda a uma falha no pagamento',
        'Excluir sazonalidade sem histórico',
      ],
      'A fonte de tráfego permite segmentar o resultado. Não identifica por si só o efeito de uma campanha.',
    ),
    day(
      3,
      'Um painel de BI vai ser enviado ao conselho. Testa os filtros de dia e canal contra os pagamentos líquidos de devoluções. Indica à equipa de BI onde a publicação precisa de correção.',
      [orders, payments, refunds, 'painel(dia, canal, liquido) · Exportação do painel que recebeste, em euros.'],
      {
        recipient: 'Equipa de BI',
        prompt: 'Identifica o filtro afetado, a dimensão do desvio e uma verificação antes de republicar.',
        objection: 'Se o total global batesse certo, poderíamos dispensar os testes por filtro?',
        review:
          'Na Web de 4 de maio o painel mostra 160 € em vez de 145 €. A diferença corresponde às devoluções desse dia, mas é preciso inspecionar a medida e os filtros antes de atribuir a causa.',
      },
      exercise(
        'Mostra só divergências. Devolve dia, canal, valor do painel, líquido calculado e desvio (painel menos calculado), por dia e canal crescentes.',
        'painel',
        net +
          `, apurado AS (SELECT dia, canal, SUM(liquido) AS valor FROM base GROUP BY dia, canal)
SELECT dia, canal, p.liquido, a.valor, p.liquido-a.valor
FROM painel p JOIN apurado a USING(dia,canal)
WHERE p.liquido<>a.valor ORDER BY dia, canal;`,
        [['2026-05-04', 'Web', 160, 145, 15]],
        [
          'Identifica a chave de cada célula do painel.',
          'Compara valores com os mesmos filtros.',
          'Junta a receita líquida por dia e canal ao painel pelas duas colunas.',
        ],
      ),
      exercise(
        'Confere a exportação original. Mostra canal e soma dos valores publicados nos dois dias, por canal crescente.',
        'painel',
        'SELECT canal, SUM(liquido) FROM painel GROUP BY canal ORDER BY canal;',
        [
          ['App', 135],
          ['Web', 260],
        ],
        ['Usa apenas a exportação.', 'Agrupa por canal.', 'Soma painel.liquido.'],
      ),
      'O que farias se o total estivesse certo mas dois filtros apresentassem desvios opostos?',
      [
        'Publicaria apenas com uma nota no rodapé',
        'Eliminaria um canal',
        'Suspenderia a publicação e reconciliaria os dois filtros',
        'Repartiria a diferença pelos canais',
      ],
      'Erros de sinais opostos podem anular-se no agregado e levar a decisões erradas por canal.',
    ),
    day(
      4,
      'Em entrevista, a direção pergunta em que zona deve testar uma nova oferta. Compara o valor líquido e a taxa de pagamento das duas zonas nos dois dias. Defende a proposta em 120 segundos. Podes ativar o sprint de 15 minutos para a parte SQL.',
      [orders, payments, refunds],
      {
        recipient: 'Direção',
        prompt:
          'Escolhe uma zona para um teste, explica a incerteza e escreve uma frase de CV honesta sobre este caso simulado.',
        objection: 'A direção quer extrapolar os dois dias para o próximo trimestre. Como responderias?',
        review:
          'Norte tem 250 € líquidos e 5 de 6 pedidos pagos. Sul tem 130 € e 4 de 6. Só há 12 pedidos e dois dias. A escolha depende do objetivo e precisa de validação numa amostra maior.',
      },
      exercise(
        'Devolve zona, pedidos pagos e euros líquidos, por zona crescente. Inclui os pagamentos integralmente devolvidos na contagem.',
        'encomendas',
        net + '\nSELECT zona, COUNT(*), SUM(liquido) FROM base GROUP BY zona ORDER BY zona;',
        [
          ['Norte', 5, 250],
          ['Sul', 4, 130],
        ],
        [
          'Define o tratamento das devoluções totais.',
          'O número de pedidos pagos e o líquido são métricas diferentes.',
          'Subtrai as devoluções agregadas por pedido e agrupa por zona.',
        ],
      ),
      exercise(
        'Por zona crescente, mostra zona, total de encomendas e percentagem paga a duas casas. Inclui todas as encomendas no denominador.',
        'encomendas',
        `SELECT zona, COUNT(*), ROUND(100.0*AVG(CASE WHEN pedido IN
 (SELECT pedido FROM pagamentos WHERE estado='pago') THEN 1 ELSE 0 END),2)
FROM encomendas GROUP BY zona ORDER BY zona;`,
        [
          ['Norte', 6, 83.33],
          ['Sul', 6, 66.67],
        ],
        [
          'Conta cada encomenda uma vez.',
          'Marca os pedidos pagos com 1 e os restantes com 0.',
          'Calcula 100.0 * AVG(CASE WHEN ...).',
        ],
      ),
      'Como defenderias uma recomendação com apenas dois dias de dados?',
      [
        'Garantia de vendas trimestrais',
        'Proposta de teste limitado, métrica e data de revisão',
        'Omissão do tamanho da amostra',
        'Aplicação imediata a todas as lojas',
      ],
      'Um teste permite decidir com risco limitado e comparar os resultados antes de alargar a oferta.',
    ),
  ],
};
