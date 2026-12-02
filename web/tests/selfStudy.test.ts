import { describe, expect, it } from 'vitest';
import { moreQuiz } from '../src/data/moreQuiz';
import type { UserProgressMap } from '../src/data/progress';
import { TRACK_INDEX } from '../src/data/trackIndex';
import {
  buildSpacedReviewSummary,
  DAILY_REVIEW_CAP,
  markLessonReviewedRecord,
  MORE_QUIZ_CORRECT_INDICES,
  rescheduleOverdueReviews,
} from '../src/data/spacedReview';
import { buildStudyTimeReport } from '../src/data/studyStats';
import { evaluatePlacementAnswers, PLACEMENT_QUESTIONS } from '../src/data/placementQuiz';
import { handleTablistArrowKeys } from '../src/ui/modalFocus';

describe('revisão espaçada (spacedReview)', () => {
  const now = Date.parse('2026-11-20T12:00:00Z');

  it('coloca etapas vencidas na fila de hoje com copy gentil e prioriza quizzes errados e etapas c/ apoio', () => {
    const progress = {
      'py-01-sintaxe': { status: 'autonomous' as const, completedAt: '2026-11-18T10:00:00Z' }, // 2d -> vence (1d)
      'py-02-variaveis': { status: 'helped' as const, completedAt: '2026-11-19T10:00:00Z' }, // 1d -> vence (1d c/ apoio)
      'py-03-strings-conversoes': {
        status: 'autonomous' as const,
        completedAt: '2026-11-10T10:00:00Z',
        reviewCount: 2,
        lastReviewedAt: '2026-11-18T10:00:00Z', // intervalo 7d -> faltam 5d -> consolidada
      },
      'sql-01-select': {
        status: 'autonomous' as const,
        completedAt: '2026-11-20T10:00:00Z', // hoje mas quiz errado -> prioridade máxima
      },
    };
    const sqlQuizWrong = (TRACK_INDEX[1].lessons[0].quiz.correctIndex + 1) % 4;
    const summary = buildSpacedReviewSummary(TRACK_INDEX, progress, { 'sql-01-select': sqlQuizWrong }, now);

    expect(summary.totalTracked).toBe(4);
    expect(summary.dueNow.map((x) => x.lessonId)).toEqual(['sql-01-select', 'py-02-variaveis', 'py-01-sintaxe']);
    expect(summary.todayQueue.map((x) => x.lessonId)).toEqual(['sql-01-select', 'py-02-variaveis', 'py-01-sintaxe']);
    expect(summary.hiddenDueCount).toBe(0);
    expect(summary.dueNow[0].reason).toContain('Quiz ainda incorreto');
    expect(summary.dueNow[2].reason).toContain('Bom momento para refrescar');
    expect(summary.dueNow[2].reason).not.toContain('desde a última prática');
    expect(summary.consolidatedCount).toBe(1);
  });

  it('limita todayQueue a DAILY_REVIEW_CAP (4) e contabiliza hiddenDueCount sem sobrecarregar', () => {
    expect(DAILY_REVIEW_CAP).toBe(4);
    const oldDate = '2026-11-01T10:00:00Z';
    const progress = {
      'py-00-pensamento': { status: 'autonomous' as const, completedAt: oldDate },
      'py-01-sintaxe': { status: 'autonomous' as const, completedAt: oldDate },
      'py-02-variaveis': { status: 'autonomous' as const, completedAt: oldDate },
      'py-03-strings-conversoes': { status: 'autonomous' as const, completedAt: oldDate },
      'py-04-condicoes': { status: 'autonomous' as const, completedAt: oldDate },
      'py-05-ciclo-for': { status: 'autonomous' as const, completedAt: oldDate },
    };
    const summary = buildSpacedReviewSummary(TRACK_INDEX, progress, {}, now);
    expect(summary.dueNow).toHaveLength(6);
    expect(summary.todayQueue).toHaveLength(DAILY_REVIEW_CAP);
    expect(summary.hiddenDueCount).toBe(2);
  });

  it('prioriza também respostas erradas de moreQuiz (${lessonId}#2, #3, ...)', () => {
    const progress = {
      'sql-02-where': { status: 'autonomous' as const, completedAt: '2026-11-20T11:00:00Z' }, // feita hoje
    };
    const extraQ = moreQuiz['sql-02-where'][0];
    const wrongExtra = (extraQ.correctIndex + 1) % extraQ.options.length;
    const summary = buildSpacedReviewSummary(TRACK_INDEX, progress, { 'sql-02-where#2': wrongExtra }, now);
    expect(summary.dueNow.map((x) => x.lessonId)).toEqual(['sql-02-where']);
    expect(summary.dueNow[0].reason).toContain('Quiz de revisão incorreto');
  });

  it('mantém MORE_QUIZ_CORRECT_INDICES sincronizado com moreQuiz.json', () => {
    const expected = Object.fromEntries(
      Object.entries(moreQuiz).map(([id, list]) => [id, list.map((q) => q.correctIndex)]),
    );
    expect(MORE_QUIZ_CORRECT_INDICES).toEqual(expected);
  });

  it('rescheduleOverdueReviews reancora revisões vencidas suavemente sem punir reviewCount nem alterar etapas em dia', () => {
    const records: UserProgressMap = {
      'py-01-sintaxe': {
        status: 'autonomous',
        completedAt: '2026-10-01T10:00:00Z',
        reviewCount: 2,
        lastReviewedAt: '2026-10-15T10:00:00Z', // vencida (intervalo 7d)
      },
      'py-02-variaveis': {
        status: 'helped',
        completedAt: '2026-10-10T10:00:00Z', // vencida (intervalo 1d)
      },
      'py-03-strings-conversoes': {
        status: 'autonomous',
        completedAt: '2026-11-20T11:00:00Z', // em dia
      },
    };
    const rescheduled = rescheduleOverdueReviews(records, now);
    // Não muta o objeto original
    expect(records['py-02-variaveis'].lastReviewedAt).toBeUndefined();
    // Preserva reviewCount e completedAt das vencidas, atualizando apenas lastReviewedAt
    expect(rescheduled['py-01-sintaxe'].reviewCount).toBe(2);
    expect(rescheduled['py-01-sintaxe'].completedAt).toBe('2026-10-01T10:00:00Z');
    expect(rescheduled['py-01-sintaxe'].lastReviewedAt).toBe('2026-11-20T12:00:00.000Z');
    expect(rescheduled['py-02-variaveis'].lastReviewedAt).toBe('2026-11-20T12:00:00.000Z');
    // Etapa em dia permanece intacta
    expect(rescheduled['py-03-strings-conversoes']).toBe(records['py-03-strings-conversoes']);

    const summaryAfter = buildSpacedReviewSummary(TRACK_INDEX, rescheduled, {}, now);
    expect(summaryAfter.dueNow).toHaveLength(0);
    expect(summaryAfter.todayQueue).toHaveLength(0);
    expect(summaryAfter.hiddenDueCount).toBe(0);
  });

  it('markLessonReviewedRecord avança reviewCount, promove helped para autonomous e retira a etapa da fila de hoje', () => {
    const base = { status: 'helped' as const, completedAt: '2026-11-10T10:00:00Z' };
    const updated = markLessonReviewedRecord(base, '2026-11-20T11:00:00Z');
    expect(updated.status).toBe('autonomous');
    expect(updated.reviewCount).toBe(1);
    expect(updated.lastReviewedAt).toBe('2026-11-20T11:00:00Z');

    const summary = buildSpacedReviewSummary(TRACK_INDEX, { 'py-01-sintaxe': updated }, {}, now);
    expect(summary.dueNow).toHaveLength(0);
    expect(summary.upcoming.map((x) => x.lessonId)).toEqual(['py-01-sintaxe']);
  });
});

describe('estatísticas de tempo útil (studyStats)', () => {
  it('identifica etapas de maior imersão mantendo compatibilidade e rótulos anti-culpa', () => {
    const progress = {
      'py-01-sintaxe': { status: 'autonomous' as const, completedAt: '2026-11-18T10:00:00Z' },
      'sql-04-groupby': { status: 'helped' as const, completedAt: '2026-11-19T10:00:00Z' },
    };
    const times = {
      'py-01-sintaxe': 12 * 60, // rápido
      'sql-04-groupby': 90 * 60, // maior imersão
      'pd-01-dataframes': 75 * 60, // em curso com maior imersão
    };
    const report = buildStudyTimeReport(TRACK_INDEX, progress, times);
    expect(report.trackedLessonsCount).toBe(3);
    expect(report.hasOverBudget).toBe(true);
    expect(report.overBudgetCount).toBe(2);
    expect(report.topTimeDrains[0].lessonId).toBe('sql-04-groupby');
    expect(report.deepDiveLessons).toEqual(report.topTimeDrains);
    expect(report.sectionTitle).toContain('maior imersão');
    expect(report.summaryNote).toContain('maior imersão');
    expect(report.topTimeDrains[0].paceNote).toBe('Maior imersão');
    expect(report.fastestCompleted[0].lessonId).toBe('py-01-sintaxe');
    expect(report.fastestCompleted[0].paceNote).toBe('Ritmo fluido');
  });
});

describe('nivelamento prático (placementQuiz)', () => {
  it('tem 4 perguntas válidas com correctIndex equilibrado entre 0, 1, 2 e 3 e recomenda pontos de arranque coerentes', () => {
    expect(PLACEMENT_QUESTIONS).toHaveLength(4);
    expect(new Set(PLACEMENT_QUESTIONS.map((q) => q.correctIndex))).toEqual(new Set([0, 1, 2, 3]));
    expect(
      PLACEMENT_QUESTIONS.find((q) => q.id === 'negocio')!.options[
        PLACEMENT_QUESTIONS.find((q) => q.id === 'negocio')!.correctIndex
      ],
    ).toContain('mediana');
    expect(
      PLACEMENT_QUESTIONS.find((q) => q.id === 'sql')!.options[
        PLACEMENT_QUESTIONS.find((q) => q.id === 'sql')!.correctIndex
      ],
    ).toContain('HAVING');
    expect(
      PLACEMENT_QUESTIONS.find((q) => q.id === 'python')!.options[
        PLACEMENT_QUESTIONS.find((q) => q.id === 'python')!.correctIndex
      ],
    ).toContain('&');
    expect(
      PLACEMENT_QUESTIONS.find((q) => q.id === 'estatistica')!.options[
        PLACEMENT_QUESTIONS.find((q) => q.id === 'estatistica')!.correctIndex
      ],
    ).toContain('acaso');

    const allRight = Object.fromEntries(PLACEMENT_QUESTIONS.map((q) => [q.id, q.correctIndex]));
    const r4 = evaluatePlacementAnswers(allRight);
    expect(r4.complete).toBe(true);
    expect(r4.score).toBe(4);
    expect(r4.suggestedBackground).toBe('tech');
    expect(r4.suggestedTrackId).toBe('bi');

    const allWrong = Object.fromEntries(
      PLACEMENT_QUESTIONS.map((q) => [q.id, (q.correctIndex + 1) % q.options.length]),
    );
    const rZero = evaluatePlacementAnswers(allWrong);
    expect(rZero.score).toBe(0);
    expect(rZero.suggestedBackground).toBe('zero');
    expect(rZero.suggestedLessonId).toBe('py-00-pensamento');

    const qEstat = PLACEMENT_QUESTIONS.find((q) => q.id === 'estatistica')!;
    const rSqlPython = evaluatePlacementAnswers({
      negocio: PLACEMENT_QUESTIONS[0].correctIndex,
      sql: PLACEMENT_QUESTIONS[1].correctIndex,
      python: PLACEMENT_QUESTIONS[2].correctIndex,
      estatistica: (qEstat.correctIndex + 1) % qEstat.options.length,
    });
    expect(rSqlPython.score).toBe(3);
    expect(rSqlPython.suggestedTrackId).toBe('pandas');
    expect(rSqlPython.suggestedLessonId).toBe('pd-01-dataframes');
  });
});

describe('navegação por setas em role="tablist"', () => {
  it('move foco e ativa o separador seguinte/anterior em ciclo', () => {
    const clicked: string[] = [];
    const focused: string[] = [];
    const mkTab = (id: string) =>
      ({
        id,
        focus: () => focused.push(id),
        click: () => clicked.push(id),
      }) as unknown as HTMLElement;
    const tabs = [mkTab('t1'), mkTab('t2'), mkTab('t3')];
    const tablist = {
      querySelectorAll: () => tabs,
    } as unknown as HTMLElement;

    let prevented = false;
    const evRight = {
      key: 'ArrowRight',
      target: tabs[2],
      preventDefault: () => {
        prevented = true;
      },
    } as unknown as KeyboardEvent;
    expect(handleTablistArrowKeys(tablist, evRight)).toBe(true);
    expect(prevented).toBe(true);
    expect(focused).toEqual(['t1']);
    expect(clicked).toEqual(['t1']);
  });
});
