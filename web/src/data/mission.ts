import type { Lesson } from './types';

type Drafts = Record<string, string>;

export function missionStatus(lesson: Lesson, drafts: Drafts, answer: number | undefined) {
  const key = lesson.id + ':';
  const sql = !!drafts[key + 'sql0'];
  const control = !!drafts[key + 'sql1'];
  const reasoning = answer === lesson.quiz.correctIndex;
  const memo = (drafts[key + 'memo'] ?? '').trim();
  const response = (drafts[key + 'response'] ?? '').trim();
  const communication = !!memo && drafts[key + 'clear'] === '1';
  const recommendation = !!response && drafts[key + 'action'] === '1';
  const criteria = [
    { label: 'Consulta SQL', points: 25, done: sql },
    { label: 'Controlo de qualidade', points: 20, done: control },
    { label: 'Raciocínio · quiz', points: 25, done: reasoning },
    { label: 'Comunicação', points: 15, done: communication },
    { label: 'Recomendação', points: 15, done: recommendation },
  ];
  const score = criteria.reduce((sum, c) => sum + (c.done ? c.points : 0), 0);
  return { criteria, score, canReview: sql && control && reasoning && !!memo && !!response, ready: score === 100 };
}

// Guarda uma cópia da entrega. Editar o rascunho depois não altera o portefólio.
export function missionReport(lesson: Lesson, drafts: Drafts, helped: boolean): string {
  const key = lesson.id + ':';
  const mission = lesson.mission!;
  return [
    '### ' + lesson.title,
    '',
    lesson.lede,
    '',
    'Caso simulado · ' +
      (helped ? 'Com apoio da solução' : 'Sem consultar a solução') +
      ' · SQL e quiz validados · Textos autoavaliados',
    '',
    '**Nota para ' + mission.recipient + '**',
    '',
    drafts[key + 'memo'],
    '',
    '**' + mission.objection + '**',
    '',
    drafts[key + 'response'],
    '',
    'Para reproduzir, executa o ficheiro dados-simulador.sql numa base SQLite vazia antes das consultas. O ficheiro está disponível na trilha 9 da Academia Mercearia do Bairro.',
    '',
    '**Consulta validada**',
    '',
    '```sql',
    drafts[key + 'sql0'],
    '```',
    '',
    '**Controlo de qualidade**',
    '',
    '```sql',
    drafts[key + 'sql1'],
    '```',
    '',
    'Revisão por um colega — Conseguiste reproduzir o total? Que hipótese falta testar? Que decisão mudarias?',
    '',
  ].join('\n');
}
