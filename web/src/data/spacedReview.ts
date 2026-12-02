import type { LessonProgressRecord, UserProgressMap } from './progress';
import type { TrackIndexEntry } from './trackIndex';

export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

/** Limite diário gentil de revisões para evitar fadiga e sensação de dívida acumulada. */
export const DAILY_REVIEW_CAP = 4;

/**
 * Mapa leve apenas com os `correctIndex` de `moreQuiz.json` para manter o bundle principal
 * pequeno (sem importar os textos completos das perguntas fora de `trackLoaders.ts`).
 */
export const MORE_QUIZ_CORRECT_INDICES: Record<string, readonly number[]> = {
  'sql-01-select': [0, 1],
  'sql-02-where': [2, 3],
  'sql-03-orderby-calculos': [0, 1],
  'sql-04-groupby': [2, 3],
  'sql-05-having': [0, 1],
  'sql-06-joins': [2, 3],
  'sql-07-case-coalesce': [0, 1],
  'sql-08-cte-windows': [2, 3],
  'sql-09-subqueries-exists-union': [0, 1],
  'sql-10-medias-moveis-rfm': [2, 3],
  'pd-01-dataframes': [0, 1],
  'pd-02-filtros': [2, 3],
  'pd-03-texto-datas': [0, 1],
  'pd-04-ordenacao-contagens': [2, 3],
  'pd-05-groupby-merge': [0, 1],
  'pd-06-limpeza-sujas': [2, 3],
  'pd-07-pivot-transform': [0, 1],
  'pd-08-numpy-estatistica': [2, 3],
  'pf-01-limpeza-bicicletas': [0, 1],
  'py-00-pensamento': [2, 3],
  'py-01-sintaxe': [0, 1],
  'py-02-variaveis': [2, 3],
  'py-03-strings-conversoes': [0, 1],
  'py-04-condicoes': [2, 3],
  'py-05-ciclo-for': [0, 1],
  'py-06-while': [2, 3],
  'py-07-listas-colecoes': [0, 1],
  'py-08-dicionarios': [2, 3],
  'py-09-funcoes': [0, 1],
  'py-10-caixa-csv': [2, 3],
  'git-01-init-status': [0, 1],
  'git-02-add-commit': [2, 3],
  'git-03-gitignore': [0, 1],
  'git-04-branches': [2, 3],
  'git-05-github-portfolio': [0, 1],
  'bi-03-curva-abc': [2, 3],
  'bi-06-storytelling': [0, 1],
  'bi-07-graficos-matplotlib': [2, 3],
  'bi-04-star-schema': [0, 1],
  'bi-05-excel-dax': [2, 3],
  'bi-10-pratica-excel-powerbi': [0, 1],
  'bi-20-excel-powerquery-limpeza': [2, 3],
  'bi-21-excel-dinamicas-procx': [0, 1],
  'bi-22-powerbi-dax-relatorio': [2, 3],
  'bi-18-inteligencia-tempo': [0, 1],
  'bi-01-media-mediana': [2, 3],
  'bi-02-quartis-outliers': [0, 1],
  'bi-12-probabilidade-simpson': [2, 3],
  'bi-09-correlacao-confianca': [0, 1],
  'bi-17-simulacao-bootstrap': [2, 3],
  'bi-08-teste-ab': [0, 1],
  'bi-11-ab-proporcoes': [2, 3],
  'bi-15-qui-quadrado-anova': [0, 1],
  'bi-13-regressao-linear': [2, 3],
  'bi-16-regressao-multipla': [0, 1],
  'bi-19-series-temporais': [2, 3],
  'bi-14-perguntas-entrevista': [0, 1],
  'pro-01-pipeline-etl': [2, 3],
  'pro-02-data-quality-tests': [0, 1],
  'pro-10-rgpd-anonimizacao': [2, 3],
  'pro-03-coortes-retencao': [0, 1],
  'pro-04-sql-performance': [2, 3],
  'pro-05-entrevista-sql': [0, 1],
  'pro-06-caso-executivo': [2, 3],
  'pro-07-json-exceptions': [0, 1],
  'pro-08-python-sqlite-dbapi': [2, 3],
  'pro-09-projeto-final': [0, 1],
  'pro-11-portefolio-readme': [2, 3],
  'pro-12-desafio-recrutamento': [0, 1],
};

export interface SpacedReviewItem {
  trackId: string;
  trackShortTitle: string;
  lessonId: string;
  lessonCode: string;
  lessonTitle: string;
  reviewCount: number;
  intervalDays: number;
  daysSinceAnchor: number;
  daysUntilDue: number;
  dueNow: boolean;
  priority: number;
  reason: string;
}

export interface SpacedReviewSummary {
  dueNow: SpacedReviewItem[];
  /** Meta diária gentil: no máximo DAILY_REVIEW_CAP etapas sugeridas para hoje. */
  todayQueue: SpacedReviewItem[];
  /** Etapas prontas para rever que ficam reservadas para os próximos dias (além do limite diário). */
  hiddenDueCount: number;
  upcoming: SpacedReviewItem[];
  consolidatedCount: number;
  totalTracked: number;
}

export type ReviewSummary = SpacedReviewSummary;

const MS_PER_DAY = 86_400_000;

function parseNowMs(now?: number | string | Date): number {
  if (typeof now === 'number' && Number.isFinite(now)) return now;
  if (now instanceof Date && Number.isFinite(now.getTime())) return now.getTime();
  if (typeof now === 'string') {
    const parsed = Date.parse(now);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

function getBaseIntervalDays(rec: LessonProgressRecord, reviewCount: number): number {
  return rec.status === 'helped' && reviewCount === 0
    ? 1
    : REVIEW_INTERVALS_DAYS[Math.min(reviewCount, REVIEW_INTERVALS_DAYS.length - 1)];
}

/**
 * Calcula a fila de revisão espaçada a partir das datas de conclusão (completedAt),
 * revisões anteriores (lastReviewedAt/reviewCount), apoio usado e estado dos quizzes
 * (incluindo perguntas extra de moreQuiz em `${lessonId}#2`, `${lessonId}#3`, ...).
 */
export function buildSpacedReviewSummary(
  tracks: TrackIndexEntry[],
  progress: UserProgressMap,
  quizSelection: Record<string, number> = {},
  nowMs: number = Date.now(),
): SpacedReviewSummary {
  const dueNow: SpacedReviewItem[] = [];
  const upcoming: SpacedReviewItem[] = [];
  let consolidatedCount = 0;
  let totalTracked = 0;

  for (const tr of tracks) {
    for (const le of tr.lessons) {
      if (le.engine === 'projeto') continue;
      const rec = progress[le.id];
      if (!rec) continue;
      totalTracked++;

      const reviewCount = Math.max(0, Math.floor(rec.reviewCount ?? 0));
      const anchorStr = rec.lastReviewedAt || rec.completedAt;
      const anchorMs = Date.parse(anchorStr);
      const safeAnchorMs = Number.isFinite(anchorMs) ? anchorMs : nowMs;
      const daysSinceAnchor = Math.max(0, Math.floor((nowMs - safeAnchorMs) / MS_PER_DAY));

      const baseInterval = getBaseIntervalDays(rec, reviewCount);

      const sel = quizSelection[le.id];
      const mainQuizWrong = sel !== undefined && sel !== le.quiz.correctIndex;

      const extraCorrectIndices: readonly number[] | undefined =
        'moreQuiz' in le && Array.isArray((le as { moreQuiz?: { correctIndex: number }[] }).moreQuiz)
          ? (le as { moreQuiz: { correctIndex: number }[] }).moreQuiz.map((q) => q.correctIndex)
          : MORE_QUIZ_CORRECT_INDICES[le.id];

      let extraQuizWrongCount = 0;
      if (extraCorrectIndices && extraCorrectIndices.length > 0) {
        for (let i = 0; i < extraCorrectIndices.length; i++) {
          const extraKey = `${le.id}#${i + 2}`;
          const extraSel = quizSelection[extraKey];
          if (extraSel !== undefined && extraSel !== extraCorrectIndices[i]) {
            extraQuizWrongCount++;
          }
        }
      }

      const quizWrong = mainQuizWrong || extraQuizWrongCount > 0;

      let daysUntilDue = baseInterval - daysSinceAnchor;
      let reason =
        daysUntilDue <= 0
          ? 'Bom momento para refrescar a memória'
          : `Próximo lembrete leve (ciclo de ${baseInterval}d)`;
      let priority = daysSinceAnchor - baseInterval;

      if (quizWrong) {
        daysUntilDue = Math.min(daysUntilDue, 0);
        reason = mainQuizWrong
          ? 'Quiz ainda incorreto — bom momento para rever o conceito'
          : 'Quiz de revisão incorreto — bom momento para reforçar';
        priority += 100 + extraQuizWrongCount * 10;
      } else if (rec.status === 'helped' && reviewCount === 0) {
        reason = 'Bom momento para refrescar sem pistas';
        priority += 20;
      }

      const item: SpacedReviewItem = {
        trackId: tr.id,
        trackShortTitle: tr.shortTitle,
        lessonId: le.id,
        lessonCode: le.code,
        lessonTitle: le.title,
        reviewCount,
        intervalDays: baseInterval,
        daysSinceAnchor,
        daysUntilDue,
        dueNow: daysUntilDue <= 0,
        priority,
        reason,
      };

      if (item.dueNow) {
        dueNow.push(item);
      } else if (daysUntilDue <= 3) {
        upcoming.push(item);
      } else {
        consolidatedCount++;
      }
    }
  }

  dueNow.sort((a, b) => b.priority - a.priority || a.lessonId.localeCompare(b.lessonId));
  upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue || a.lessonId.localeCompare(b.lessonId));

  const todayQueue = dueNow.slice(0, DAILY_REVIEW_CAP);
  const hiddenDueCount = Math.max(0, dueNow.length - todayQueue.length);

  return {
    dueNow,
    todayQueue,
    hiddenDueCount,
    upcoming,
    consolidatedCount,
    totalTracked,
  };
}

/**
 * Reancora suavemente revisões vencidas após uma pausa ("Voltei de pausa — reagendar suavemente"),
 * preservando o histórico (reviewCount e completedAt) sem punir o aluno.
 */
export function rescheduleOverdueReviews(records: UserProgressMap, now?: number | string | Date): UserProgressMap {
  const nowMs = parseNowMs(now);
  const nowIso = new Date(nowMs).toISOString();
  const next: UserProgressMap = {};

  for (const [id, rec] of Object.entries(records)) {
    const reviewCount = Math.max(0, Math.floor(rec.reviewCount ?? 0));
    const baseInterval = getBaseIntervalDays(rec, reviewCount);
    const anchorStr = rec.lastReviewedAt || rec.completedAt;
    const anchorMs = Date.parse(anchorStr);
    const safeAnchorMs = Number.isFinite(anchorMs) ? anchorMs : nowMs;
    const daysSinceAnchor = Math.max(0, Math.floor((nowMs - safeAnchorMs) / MS_PER_DAY));

    if (daysSinceAnchor >= baseInterval) {
      next[id] = {
        ...rec,
        lastReviewedAt: nowIso,
      };
    } else {
      next[id] = rec;
    }
  }

  return next;
}

/**
 * Avança o contador de revisão espaçada de uma etapa para o próximo intervalo
 * e promove etapas concluídas inicialmente com pistas ('helped') para 'autonomous'.
 */
export function markLessonReviewedRecord(
  existing: LessonProgressRecord,
  nowIso: string = new Date().toISOString(),
): LessonProgressRecord {
  return {
    ...existing,
    status: existing.status === 'helped' ? 'autonomous' : existing.status,
    reviewCount: Math.max(0, Math.floor(existing.reviewCount ?? 0)) + 1,
    lastReviewedAt: nowIso,
  };
}
