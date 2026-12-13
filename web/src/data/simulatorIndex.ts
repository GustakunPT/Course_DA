import type { TrackIndexEntry } from './trackIndex';

export const simulatorIndex: TrackIndexEntry = {
  id: 'simulador',
  shortTitle: '9. Simulador',
  fullTitle: 'Simulador Profissional de Data Analyst',
  summary:
    'Uma semana na equipa de operações. Investiga pedidos, valida números e defende as tuas decisões numa entrevista.',
  engineLabel: 'Missão SQL',
  lessons: [
    {
      id: 'sim-01-fecho',
      code: '01',
      title: 'Segunda · O fecho das vendas',
      engine: 'sql',
      estimatedMinutes: 25,
      quiz: { correctIndex: 1 },
    },
    {
      id: 'sim-02-conciliacao',
      code: '02',
      title: 'Terça · Dois totais para a mesma loja',
      engine: 'sql',
      estimatedMinutes: 35,
      quiz: { correctIndex: 2 },
    },
    {
      id: 'sim-03-conversao',
      code: '03',
      title: 'Quarta · Mais visitas, menos vendas?',
      engine: 'sql',
      estimatedMinutes: 30,
      quiz: { correctIndex: 0 },
    },
    {
      id: 'sim-04-painel',
      code: '04',
      title: 'Quinta · Auditoria ao painel',
      engine: 'sql',
      estimatedMinutes: 40,
      quiz: { correctIndex: 2 },
    },
    {
      id: 'sim-05-entrevista',
      code: '05',
      title: 'Sexta · Entrevista com a direção',
      engine: 'sql',
      estimatedMinutes: 30,
      quiz: { correctIndex: 1 },
    },
  ],
};
