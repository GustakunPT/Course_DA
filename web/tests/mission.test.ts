// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import { simulatorTrack } from '../src/data/trackSimulator';
import { missionStatus } from '../src/data/mission';
import { generatePortfolioMarkdown } from '../src/data/progress';
import { renderMission, attachMissionListeners } from '../src/app/missionPanel';
import { state } from '../src/app/store';
import { ensureTrackLoaded } from '../src/data/trackLoaders';
import { createWorkbenchRunner } from '../src/ui/workbenchRunner';

const lesson = simulatorTrack.lessons[0];
const key = lesson.id + ':';
const correct = lesson.quiz.correctIndex;
const memo = 'A loja faturou 235 € no segundo dia.';
const response = 'Confirmar com operações.';
const sql = lesson.sqlChallenge!.solutionSql;
const control = lesson.practiceSql![0].solutionSql;
const drafts = { [key + 'memo']: memo, [key + 'response']: response, [key + 'sql0']: sql, [key + 'sql1']: control };

describe('semana simulada', () => {
  it('exige as duas consultas, o quiz e a revisão de cada resposta', () => {
    expect(missionStatus(lesson, {}, undefined).score).toBe(0);
    expect(missionStatus(lesson, drafts, correct).score).toBe(70);
    const all = { ...drafts, [key + 'clear']: '1', [key + 'action']: '1' };
    expect(missionStatus(lesson, all, correct)).toMatchObject({ score: 100, ready: true });
    expect(missionStatus(lesson, all, 0)).toMatchObject({ score: 75, ready: false });
    for (const name of ['memo', 'response', 'sql0', 'sql1', 'clear', 'action']) {
      expect(missionStatus(lesson, { ...all, [key + name]: '' }, correct).ready).toBe(false);
    }
  });
  it('rejeita resultados trocados, nulos e totais duplicados', () => {
    const validate = lesson.sqlChallenge!.validate;
    for (const n of [null, 440, '220']) {
      expect(
        validate(
          ['d', 'n', 'v'],
          [
            ['2026-05-04', 4, n],
            ['2026-05-05', 5, 235],
          ],
        ).passed,
      ).toBe(false);
    }
    expect(
      validate(
        ['d', 'n', 'v'],
        [
          ['2026-05-05', 5, 235],
          ['2026-05-04', 4, 220],
        ],
      ).passed,
    ).toBe(false);
  });
  it('não revela a referência antes da revisão e preserva o texto do aluno', () => {
    state.editorDrafts = { [key + 'memo']: '</textarea><b>teste</b>' };
    const html = renderMission(lesson, 'Quiz pendente');
    expect(html).not.toContain('Quiz pendente');
    expect(html).not.toContain(lesson.mission!.review);
    expect(html).toContain('&lt;b&gt;teste&lt;/b&gt;');
  });
  it('guarda SQL, entrega e portefólio em fases distintas', async () => {
    await ensureTrackLoaded('simulador');
    Object.assign(state, {
      lessonId: lesson.id,
      trackId: 'simulador',
      wbTab: 'challenge',
      practiceIdx: 0,
      editorDrafts: {},
      completedLessons: {},
      quizSelection: {},
      practiceDone: new Set(),
    });
    const engine = await import('../src/engines/sqlEngine');
    const run = vi.spyOn(engine, 'runSqlQuery');
    const mark = vi.fn();
    const runner = createWorkbenchRunner({
      state,
      currentTrackOrNull: () => simulatorTrack,
      currentLesson: () => lesson,
      activeEngine: () => 'sql',
      getEditorValue: () => (state.practiceIdx ? control : sql),
      activePythonChallenge: () => undefined,
      activeGitChallenge: () => undefined,
      activeSqlChallenge: () => (state.practiceIdx ? lesson.practiceSql![0] : lesson.sqlChallenge),
      markLessonCompleted: mark,
      savePracticeDone: vi.fn(),
      renderApp: vi.fn(),
    });
    run.mockResolvedValueOnce({
      columns: ['d', 'n', 'v'],
      rows: [
        ['2026-05-04', 4, 220],
        ['2026-05-05', 5, 235],
      ],
      elapsedMs: 1,
    });
    await runner.execute();
    expect(state.editorDrafts[key + 'sql0']).toBe(sql);
    state.practiceIdx = 1;
    run.mockResolvedValueOnce({ columns: ['eventos', 'pedidos'], rows: [[15, 12]], elapsedMs: 1 });
    await runner.execute();
    run.mockRestore();
    expect(mark).not.toHaveBeenCalled();
    expect(state.editorDrafts[key + 'sql1']).toBe(control);
    state.quizSelection[lesson.id] = correct;
    state.editorDrafts[key + 'helped'] = '1';
    document.body.innerHTML = renderMission(lesson, 'Quiz');
    attachMissionListeners();
    for (const [field, value] of [
      ['memo', memo],
      ['response', response],
    ]) {
      const el = document.querySelector<HTMLTextAreaElement>('[data-memo="' + field + '"]')!;
      el.value = value;
      el.dispatchEvent(new Event('input'));
    }
    for (const field of ['clear', 'action'])
      document.querySelector<HTMLInputElement>('[data-assess="' + field + '"]')!.click();
    document.querySelector<HTMLButtonElement>('[data-submit-mission]')!.click();
    expect(state.completedLessons[lesson.id]?.status).toBe('helped');
    state.editorDrafts[key + 'memo'] = 'alteração sem entrega';
    const md = generatePortfolioMarkdown(state.completedLessons, state.editorDrafts, [simulatorTrack]);
    for (const value of [memo, response, sql, control, 'Com apoio da solução']) expect(md).toContain(value);
    expect(md).not.toContain('alteração sem entrega');
  });
});
