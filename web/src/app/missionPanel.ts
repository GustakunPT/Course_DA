import { missionReport, missionStatus } from '../data/mission';
import { saveDrafts } from '../data/progress';
import type { Lesson } from '../data/types';
import { simulatorSql } from '../engines/simulatorTables';
import { downloadTextFile, escapeHtml } from '../ui/html';
import { currentLesson } from './lessonContext';
import { markLessonCompleted, scheduleCloudSync } from './progressSync';
import { renderApp } from './rerender';
import { state } from './store';

function reviewPanel(lesson: Lesson): string {
  const key = lesson.id + ':';
  const drafts = state.editorDrafts;
  const { criteria, score, canReview, ready } = missionStatus(lesson, drafts, state.quizSelection[lesson.id]);
  const submitted = drafts[key + 'report'];
  const modified = submitted && submitted !== missionReport(lesson, drafts, drafts[key + 'helped'] === '1');
  const check = (field: string, label: string) =>
    `<label class="mission-check"><input type="checkbox" data-assess="${field}" ${drafts[key + field] === '1' ? 'checked' : ''}>${label}</label>`;
  return `
 <div class="mission-score"><strong>Grelha de revisão</strong><strong>${score} / 100</strong></div>
 <progress aria-label="Pontuação da missão" max="100" value="${score}"></progress>
 <ul class="mission-criteria">${criteria.map((c) => `<li class="${c.done ? 'is-done' : ''}"><span>${c.done ? '✓' : '○'} ${c.label}</span><span>${c.done ? c.points : 0} / ${c.points}</span></li>`).join('')}</ul>
 <p class="measured">70 pontos de correção automática e 30 de autoavaliação. A pontuação acompanha o treino e não prevê a contratação.</p>
 ${
   canReview
     ? `
 <details class="lesson-drawer"><summary>Comparar com a análise de referência</summary><p>${escapeHtml(lesson.mission!.review)}</p></details>
 ${check('clear', 'Expliquei o resultado com um número, em linguagem acessível e sem apresentar hipóteses como factos.')}
 ${check('action', 'Defendi uma decisão, reconheci um limite e indiquei o que faria a seguir.')}
 <button class="btn btn-primary" type="button" data-submit-mission ${ready ? '' : 'disabled'}>${drafts[key + 'report'] ? 'Atualizar entrega' : 'Concluir missão'}</button>
 `
     : '<p>Para rever a entrega, valida o Desafio e o Treino 1, acerta no quiz e preenche as duas respostas.</p>'
 }
 ${submitted ? `<p role="status">${modified ? 'Há alterações por entregar. O portefólio mantém a versão anterior.' : 'Entrega guardada no portefólio.'}</p><button class="btn" type="button" data-mission-file>Descarregar última entrega (.md)</button>` : ''}`;
}

export function renderMission(lesson: Lesson, quiz: string): string {
  const m = lesson.mission!;
  const field = (id: string, label: string) =>
    `<label class="mission-field">${escapeHtml(label)}<textarea data-memo="${id}" rows="4" maxlength="1600">${escapeHtml(state.editorDrafts[lesson.id + ':' + id] ?? '')}</textarea></label>`;
  return `<section class="mission" aria-label="Missão profissional">
 <div class="mission-order">
 <strong>Entrega para ${escapeHtml(m.recipient)}</strong>
 <p>Na bancada, resolve o <b>Desafio</b> e abre o <b>Treino 1</b> para conferir as contas. As pistas são opcionais. Depois responde à equipa aqui.</p>
 <div class="mobile-switch-wrap"><button type="button" class="btn btn-primary mobile-switch-btn" data-action="switch-to-workbench">Abrir bancada SQL</button></div>
 </div>
 <h2>Dados da missão</h2>
 ${lesson.concepts
   .map((c) => {
     const [schema, note] = c.split(' · ');
     return `<div><code>${escapeHtml(schema)}</code><p>${escapeHtml(note)}</p></div>`;
   })
   .join('')}
 <button type="button" class="btn" data-mission-data>Descarregar dados para SQLite (.sql)</button>
 <p class="measured">Caso fictício. A entrega usa a última consulta validada de cada exercício. Para a substituir, volta a executar.</p>
 ${state.editorDrafts[lesson.id + ':sql0'] && state.editorDrafts[lesson.id + ':sql1'] ? quiz : '<p class="measured">O quiz abre depois de validares as duas consultas.</p>'}
 <h2>Nota à equipa</h2>
 ${field('memo', m.prompt)}
 ${field('response', m.objection)}
 <p class="measured">Rascunho guardado com o progresso. Podes pedir a um colega que reveja a tua entrega em Markdown.</p>
 <section class="mission-review" data-review aria-label="Avaliação da missão">${reviewPanel(lesson)}</section>
 </section>`;
}

export function attachMissionListeners(): void {
  const panel = document.querySelector<HTMLElement>('[data-review]');
  if (!panel) return;
  document
    .querySelector('[data-mission-data]')
    ?.addEventListener('click', () =>
      downloadTextFile('dados-simulador.sql', simulatorSql, 'application/sql;charset=utf-8'),
    );
  const lesson = currentLesson();
  const drafts = state.editorDrafts;
  const key = lesson.id + ':';
  function persist() {
    saveDrafts(drafts, true);
    scheduleCloudSync();
  }
  document.querySelectorAll<HTMLTextAreaElement>('[data-memo]').forEach((field) => {
    field.addEventListener('input', () => {
      drafts[key + field.dataset.memo] = field.value;
      delete drafts[key + 'clear'];
      delete drafts[key + 'action'];
      persist();
      panel.innerHTML = reviewPanel(lesson);
    });
  });
  panel.addEventListener('change', (ev) => {
    const input = ev.target;
    if (!(input instanceof HTMLInputElement) || !input.dataset.assess) return;
    drafts[key + input.dataset.assess] = input.checked ? '1' : '0';
    persist();
    panel.innerHTML = reviewPanel(lesson);
    panel.querySelector<HTMLInputElement>('[data-assess="' + input.dataset.assess + '"]')?.focus();
  });
  panel.addEventListener('click', (ev) => {
    const target = ev.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.closest('[data-mission-file]')) {
      downloadTextFile(lesson.id + '.md', drafts[key + 'report'], 'text/markdown;charset=utf-8');
    }
    if (
      target.closest('[data-submit-mission]') &&
      missionStatus(lesson, drafts, state.quizSelection[lesson.id]).ready
    ) {
      const helped = drafts[key + 'helped'] === '1';
      if (helped) state.helpedInSession.add(lesson.id);
      drafts[key + 'report'] = missionReport(lesson, drafts, helped);
      persist();
      markLessonCompleted(lesson);
      renderApp();
      document.querySelector<HTMLButtonElement>('[data-mission-file]')?.focus();
    }
  });
}
