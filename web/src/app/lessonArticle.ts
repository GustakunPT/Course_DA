// Coluna da lição: teoria, referência, exemplo, quiz e navegação entre etapas.

import { TOTAL_LESSONS_COUNT, TRACK_INDEX, type TrackIndexEntry } from '../data/trackIndex';
import { formatHoursApproxPt, getLessonMinutes, getTrackMinutes } from '../data/studyPlan';
import type { Lesson, Track } from '../data/types';
import { highlightCode } from '../ui/codeEditor';
import { escapeHtml, formatInlineMarkdown } from '../ui/html';
import { ESTADO_PROJETO, linkGithubValido } from '../ui/projectPanel';
import { quizDisplayOrder } from '../ui/quizOrder';
import { formatCalmLessonClock, formatCalmSprintRemaining } from '../ui/studyTimer';
import { renderMission } from './missionPanel';
import { quizKey } from './lessonContext';
import { state } from './store';

// Vista da Academia: índice lateral, lição e bancada.

function renderLessonProgressRail(lesson: Lesson): string {
  const isDone = Boolean(state.completedLessons[lesson.id]);
  const exampleDone =
    lesson.engine === 'projeto' || isDone || state.wbTab === 'example' || state.examplesRunInSession.has(lesson.id);
  const quizDone = state.quizSelection[lesson.id] === lesson.quiz.correctIndex;
  const steps = [
    { label: 'Ideia', done: true },
    { label: 'Exemplo', done: exampleDone },
    { label: 'Quiz', done: quizDone },
    { label: 'Prática', done: isDone },
  ];

  return `
    <ol class="lesson-progress-rail" aria-label="Etapas desta lição">
      ${steps
        .map(
          (step, i) => `
        <li class="lesson-progress-step ${step.done ? 'is-done' : ''}">
          <span class="lesson-progress-dot" aria-hidden="true">${step.done ? '✓' : i + 1}</span>
          <span>${step.label}</span>
        </li>`,
        )
        .join('')}
    </ol>
  `;
}

function renderCalmTimerAndSprint(lesson: Lesson): string {
  const estMins = getLessonMinutes(lesson);
  const elapsedSecs = state.lessonTimes[lesson.id] ?? 0;
  const clockLabel = state.hideTimer ? 'Tempo oculto' : formatCalmLessonClock(elapsedSecs, estMins);
  const sprint = state.sprint;

  const sprintChip =
    sprint && !sprint.completed
      ? `<span class="status-chip is-sprint-active">
          <span aria-hidden="true">🎯</span>
          <span id="sprint-timer-label">${escapeHtml(formatCalmSprintRemaining(sprint.remainingSeconds))}</span>
          <button type="button" class="sprint-stop-link" data-action="stop-sprint" aria-label="Parar sprint">✕</button>
        </span>`
      : '';

  const controlsDrawer = state.showTimerControls
    ? `<div class="calm-timer-panel" role="region" aria-label="Opções do relógio calmo e sprint">
        <span class="measured">Tempo em pausa automática fora do separador (sem segundos a ticar).</span>
        <div class="action-pair" style="flex-wrap:wrap;gap:6px;">
          <button type="button" class="btn" data-action="toggle-lesson-timer">
            ${state.timerPaused ? '▶ Retomar contagem' : '⏸ Pausar contagem'}
          </button>
          <button type="button" class="btn" data-action="toggle-hide-timer">
            ${state.hideTimer ? '👁 Mostrar tempo' : '🙈 Ocultar tempo'}
          </button>
          <button type="button" class="btn" data-action="start-sprint-10">🎯 Sprint 10 min</button>
          <button type="button" class="btn" data-action="start-sprint-15">🎯 Sprint 15 min</button>
        </div>
      </div>`
    : '';

  return `
    <button
      type="button"
      class="status-chip lesson-timer-pill ${state.timerPaused ? 'is-paused' : 'is-running'}"
      data-action="toggle-timer-controls"
      aria-expanded="${state.showTimerControls}"
      title="Tempo calmo em minutos (sem segundos a ticar). Clica para pausar, ocultar ou iniciar um sprint opcional de 10/15 min."
    >
      <span aria-hidden="true">${state.timerPaused ? '⏸' : '⏱'}</span>
      <span id="lesson-timer-clock" data-est-mins="${estMins}">${escapeHtml(clockLabel)}</span>
      ${state.timerPaused ? '<span class="measured">(pausa)</span>' : ''}
    </button>
    ${sprintChip}
    ${controlsDrawer}
  `;
}

function renderCalmNotices(): string {
  const parts: string[] = [];

  if (state.sprint?.completed) {
    const mins = Math.round(state.sprint.totalSeconds / 60);
    parts.push(`
      <div class="study-calm-notice is-sprint-done" role="status">
        <div>
          <strong>Sprint de ${mins} min concluído!</strong>
          <span>Boa sessão de foco — faz uma pausa breve de 2 min, bebe água e volta quando quiseres.</span>
        </div>
        <div class="action-pair" style="flex-wrap:wrap;gap:6px;">
          <button type="button" class="btn btn-primary" data-action="dismiss-sprint-notice">Fazer pausa</button>
          <button type="button" class="btn" data-action="start-sprint-10">Outro sprint (10 min)</button>
        </div>
      </div>
    `);
  }

  if (state.welcomeBackMessage) {
    parts.push(`
      <div class="study-calm-notice" role="status">
        <span>${escapeHtml(state.welcomeBackMessage)}</span>
        <button type="button" class="btn" data-action="dismiss-welcome-back">Continuar</button>
      </div>
    `);
  }

  return parts.join('');
}

function renderQuizzes(lesson: Lesson): string {
  const perguntas = [lesson.quiz, ...(lesson.moreQuiz ?? [])];
  const total = perguntas.length;
  const varias = total > 1;
  const activeIdx = Math.min(total - 1, Math.max(0, state.quizIndexByLesson[lesson.id] ?? 0));
  const certas = perguntas.filter((q, n) => state.quizSelection[quizKey(lesson.id, n)] === q.correctIndex).length;
  const q = perguntas[activeIdx];
  const key = quizKey(lesson.id, activeIdx);
  const sel = state.quizSelection[key];

  const stepperNav = varias
    ? `
      <div class="quiz-stepper" aria-label="Navegação entre perguntas do quiz">
        <button type="button" class="btn quiz-nav-btn" data-quiz-step="prev" ${activeIdx === 0 ? 'disabled' : ''}>
          ← Anterior
        </button>
        <div class="quiz-step-dots" role="group" aria-label="Escolher pergunta">
          ${perguntas
            .map((item, idx) => {
              const itemSel = state.quizSelection[quizKey(lesson.id, idx)];
              const stateCls = itemSel === undefined ? '' : itemSel === item.correctIndex ? 'is-ok' : 'is-wrong';
              return `<button
                type="button"
                class="quiz-dot-btn ${idx === activeIdx ? 'is-current' : ''} ${stateCls}"
                data-quiz-goto="${idx}"
                aria-label="Pergunta ${idx + 1} de ${total}"
                ${idx === activeIdx ? 'aria-current="step"' : ''}
              >${idx + 1}</button>`;
            })
            .join('')}
        </div>
        <button
          type="button"
          class="btn quiz-nav-btn ${sel !== undefined && activeIdx < total - 1 ? 'btn-primary' : ''}"
          data-quiz-step="next"
          ${activeIdx >= total - 1 ? 'disabled' : ''}
        >
          Próxima →
        </button>
      </div>
    `
    : '';

  return `
        <div class="quiz-well" role="group" aria-labelledby="quiz-title">
          <div class="quiz-well-head">
            <h3 id="quiz-title">Verificação rápida de conceito${varias ? ` <span class="quiz-score">${activeIdx + 1}/${total} · ${certas} de ${total} certas</span>` : ''}</h3>
          </div>
          <div class="quiz-item">
            <p>${varias ? `<strong>${activeIdx + 1}.</strong> ` : ''}${formatInlineMarkdown(q.question)}</p>
            <div class="quiz-options">
              ${quizDisplayOrder(key, q.options.length)
                .map((idx) => {
                  let cls = '';
                  if (sel !== undefined) {
                    if (idx === q.correctIndex) cls = 'is-correct';
                    else if (idx === sel) cls = 'is-wrong';
                  }
                  return `
                  <label class="quiz-option ${cls}">
                    <input type="radio" name="quiz-${escapeHtml(key)}" value="${idx}" class="quiz-radio"
                      data-quiz-idx="${idx}" data-quiz-key="${escapeHtml(key)}" ${sel === idx ? 'checked' : ''} />
                    <span>${formatInlineMarkdown(q.options[idx])}</span>
                  </label>`;
                })
                .join('')}
            </div>
            <div class="helper-slot ${sel !== undefined ? (sel === q.correctIndex ? 'is-ok' : 'is-bad') : ''}">
              ${
                sel === undefined
                  ? 'Seleciona uma opção para testar a tua compreensão.'
                  : sel === q.correctIndex
                    ? `Correto! ${formatInlineMarkdown(q.explanation)}`
                    : `Ainda não: ${formatInlineMarkdown(q.explanation)}`
              }
            </div>
          </div>
          ${stepperNav}
        </div>`;
}

function renderCompletionBanner(track: TrackIndexEntry): string {
  const doneCount = Object.keys(state.completedLessons).length;
  const trackDone = track.lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
  const isTrackFinished = trackDone === track.lessons.length;
  const trackIdx = TRACK_INDEX.findIndex((t) => t.id === track.id);
  const nextTrack = trackIdx >= 0 && trackIdx < TRACK_INDEX.length - 1 ? TRACK_INDEX[trackIdx + 1] : null;
  const isCourseFinished = TRACK_INDEX.every((t) => t.lessons.every((l) => state.completedLessons[l.id]));

  if (isCourseFinished) {
    const rawGithubUrl = (state.editorDrafts['pf-05-publicar:challenge'] ?? '').trim();
    const githubLink = linkGithubValido(rawGithubUrl) ? rawGithubUrl : '';
    return `
      <section class="completion-banner is-course-complete" aria-label="Conclusão do curso">
        <span class="status-chip is-ok">Percurso concluído · ${doneCount} / ${TOTAL_LESSONS_COUNT} etapas</span>
        <h2>Chegaste ao fim! O teu portefólio está pronto.</h2>
        <p>Fechaste Python, SQL, Pandas, Git, Visualização/BI, Estatística, o desafio de recrutamento simulado, o projeto próprio e a preparação para candidaturas e o simulador profissional.</p>
        ${
          githubLink
            ? `<p><strong>Projeto publicado no GitHub:</strong> <a href="${escapeHtml(githubLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(githubLink)}</a></p>`
            : ''
        }
        <ol class="prose-list">
          <li>Descarrega o teu portefólio em Markdown (<code>.md</code>) e junta o resumo ao teu CV em PDF.</li>
          <li>Confirma que o repositório do projeto próprio está fixado nos <strong>Destaques</strong> do LinkedIn.</li>
          <li>Usa o guião do pitch de 2 minutos e candidata-te esta semana às primeiras 5 vagas de Analista de Dados Júnior.</li>
        </ol>
        <div class="action-pair" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" data-action="export-portfolio-md">Descarregar Portfólio (.md)</button>
          <button type="button" class="btn" data-action="export-progress-json">Backup do Progresso (.json)</button>
          <button type="button" class="btn" data-action="open-progress-modal">Ver mapa e plano de 11 semanas</button>
        </div>
      </section>
    `;
  }

  if (isTrackFinished && !nextTrack) {
    const missing = TRACK_INDEX.flatMap((t) => t.lessons).find((l) => !state.completedLessons[l.id]);
    return `<section class="completion-banner"><h3>Semana concluída</h3><p>Terminaste as cinco missões. Podes rever as entregas no portefólio.</p><button class="btn" data-action="export-portfolio-md">Descarregar portefólio</button>${missing ? `<button class="btn" data-select-lesson="${missing.id}">Retomar curso · ${escapeHtml(missing.title)}</button>` : ''}</section>`;
  }
  if (isTrackFinished && nextTrack) {
    return `
      <section class="completion-banner" aria-label="Conclusão da trilha">
        <span class="status-chip is-ok">Trilha concluída · ${trackDone}/${track.lessons.length} etapas</span>
        <h3>Terminaste ${escapeHtml(track.shortTitle)}!</h3>
        <p>Todas as etapas desta trilha estão concluídas. Podes seguir diretamente para a próxima trilha (${escapeHtml(formatHoursApproxPt(getTrackMinutes(nextTrack)))} estimadas).</p>
        <div class="action-pair">
          <button type="button" class="btn btn-primary" data-select-track="${escapeHtml(nextTrack.id)}">
            Avançar para ${escapeHtml(nextTrack.shortTitle)} →
          </button>
        </div>
      </section>
    `;
  }

  return '';
}

/** Etapa anterior e seguinte (atravessa trilhas nas pontas). */
function etapasVizinhas(track: Track, lesson: Lesson) {
  const lessonIdx = track.lessons.findIndex((l) => l.id === lesson.id);
  const trackIdx = TRACK_INDEX.findIndex((t) => t.id === track.id);
  const prevTrack = trackIdx > 0 ? TRACK_INDEX[trackIdx - 1] : null;
  const nextTrack = trackIdx >= 0 && trackIdx < TRACK_INDEX.length - 1 ? TRACK_INDEX[trackIdx + 1] : null;
  const prevLesson =
    lessonIdx > 0 ? track.lessons[lessonIdx - 1] : prevTrack ? prevTrack.lessons[prevTrack.lessons.length - 1] : null;
  const nextLesson =
    lessonIdx < track.lessons.length - 1 ? track.lessons[lessonIdx + 1] : nextTrack ? nextTrack.lessons[0] : null;

  return { prevLesson, nextLesson };
}

export function renderLessonArticle(track: Track, trackMeta: TrackIndexEntry, lesson: Lesson): string {
  const { prevLesson, nextLesson } = etapasVizinhas(track, lesson);
  return `
      <!-- Center Lesson Column -->
      <article class="seam-panel lesson-article">
        <header class="lesson-header">
          <div class="workbench-toolbar">
            <div class="action-pair" style="flex-wrap:wrap;gap:6px;">
              <span class="status-chip is-person">Etapa ${escapeHtml(lesson.code)} de ${track.lessons.length}</span>
              ${renderCalmTimerAndSprint(lesson)}
            </div>
            ${
              state.completedLessons[lesson.id]
                ? lesson.engine === 'projeto'
                  ? `<span class="status-chip is-projeto">${escapeHtml(ESTADO_PROJETO)}</span>`
                  : state.completedLessons[lesson.id].status === 'helped'
                    ? `<span class="status-chip is-helped">Concluída c/ apoio</span>`
                    : `<span class="status-chip is-ok">Concluída</span>`
                : `<span class="status-chip">${escapeHtml(track.engineLabel)}</span>`
            }
          </div>
          <h1>${escapeHtml(lesson.title)}</h1>
          <p class="lesson-lede">${formatInlineMarkdown(lesson.lede)}</p>
          ${lesson.mission ? '' : renderLessonProgressRail(lesson)}
        </header>

        ${renderCalmNotices()}

        ${
          lesson.mission
            ? renderMission(lesson, renderQuizzes(lesson))
            : `
        ${
          lesson.id === 'py-00-pensamento' && !state.diagnostic
            ? `<div class="gantt-diag-strip">
                <div class="gantt-diag-info">
                  <strong>Novo na academia?</strong> <span class="measured">Vê como navegar pelas 3 janelas ou faz o diagnóstico de 30 s para ajustar o Cronograma Gantt ao teu ritmo.</span>
                </div>
                <div class="action-pair" style="flex-wrap:wrap;">
                  <button type="button" class="btn" data-action="open-guide-modal">? Como navegar</button>
                  <button type="button" class="btn btn-primary" data-action="open-diagnostic-modal">🎯 Fazer diagnóstico</button>
                </div>
              </div>`
            : ''
        }

        ${
          lesson.hookQuestion
            ? `
          <section class="lesson-hook" aria-label="Desafio da Mercearia">
            <span class="lesson-card-kicker">Pergunta da Mercearia</span>
            <p>${formatInlineMarkdown(lesson.hookQuestion)}</p>
          </section>
        `
            : ''
        }

        ${
          lesson.tldr
            ? `
          <section class="lesson-tldr" aria-label="Resumo rápido">
            <span class="lesson-card-kicker">Em 15 segundos</span>
            <p>${formatInlineMarkdown(lesson.tldr)}</p>
          </section>
        `
            : ''
        }

        <section class="analogy-box" aria-label="Analogia prática">
          <h2>${escapeHtml(lesson.analogyTitle)}</h2>
          <p>${formatInlineMarkdown(lesson.analogyBody)}</p>
        </section>

        <section class="prose-section">
          <h2>Conceitos essenciais</h2>
          <ul class="prose-list">
            ${lesson.concepts.map((c) => `<li>${formatInlineMarkdown(c)}</li>`).join('')}
          </ul>
        </section>

        <section class="prose-section">
          <div class="workbench-toolbar">
            <h2>Exemplo demonstrativo</h2>
            ${
              lesson.engine === 'projeto'
                ? ''
                : '<button type="button" class="btn btn-primary" data-action="run-example">▶ Correr exemplo agora</button>'
            }
          </div>
          <pre class="code-sample" tabindex="0" aria-label="Exemplo demonstrativo"><code>${highlightCode(lesson.exampleCode, lesson.engine)}</code></pre>
        </section>

        ${renderQuizzes(lesson)}

        <div class="lesson-drawers" aria-label="Aprofundamento opcional">
          ${
            lesson.explained && lesson.explained.length
              ? `
            <details class="lesson-drawer">
              <summary>📖 Quero aprofundar com calma</summary>
              <div class="lesson-drawer-body prose-section">
                ${lesson.explained.map((p) => `<p>${formatInlineMarkdown(p)}</p>`).join('')}
              </div>
            </details>
          `
              : ''
          }

          ${
            lesson.beginnerSteps && lesson.beginnerSteps.length
              ? `
            <details class="lesson-drawer">
              <summary>🪜 Passo a passo guiado (${lesson.beginnerSteps.length} passos)</summary>
              <div class="lesson-drawer-body prose-section">
                <ol class="prose-list">
                  ${lesson.beginnerSteps.map((s) => `<li>${formatInlineMarkdown(s)}</li>`).join('')}
                </ol>
              </div>
            </details>
          `
              : ''
          }

          ${
            lesson.proPractice || lesson.commonPitfall
              ? `
            <details class="lesson-drawer">
              <summary>💼 No trabalho real &amp; Armadilha a evitar</summary>
              <div class="lesson-drawer-body">
                <section class="pro-grid" aria-label="Prática profissional e erros comuns">
                  ${
                    lesson.proPractice
                      ? `
                    <div class="pro-box">
                      <h3>No trabalho real (Nível Profissional)</h3>
                      <p>${formatInlineMarkdown(lesson.proPractice)}</p>
                    </div>
                  `
                      : ''
                  }
                  ${
                    lesson.commonPitfall
                      ? `
                    <div class="pro-box is-pitfall">
                      <h3>Armadilha clássica a evitar</h3>
                      <p>${formatInlineMarkdown(lesson.commonPitfall)}</p>
                    </div>
                  `
                      : ''
                  }
                </section>
              </div>
            </details>
          `
              : ''
          }

          ${
            lesson.errorDemo
              ? `
            <details class="lesson-drawer">
              <summary>🧪 O que acontece se… (erro típico)</summary>
              <div class="lesson-drawer-body prose-section error-demo" aria-label="Exemplo de erro">
                <pre class="code-sample" tabindex="0" aria-label="Código com erro"><code>${highlightCode(lesson.errorDemo.code, lesson.engine)}</code></pre>
                <p class="error-demo-label">${
                  lesson.engine === 'sql'
                    ? 'O SQLite responde:'
                    : lesson.engine === 'git'
                      ? 'O Git responde:'
                      : 'O Python responde:'
                }</p>
                <pre class="error-demo-msg">${escapeHtml(lesson.errorDemo.message)}</pre>
                <p>${formatInlineMarkdown(lesson.errorDemo.fix)}</p>
              </div>
            </details>
          `
              : ''
          }

          ${
            lesson.referenceRows.length
              ? `
            <details class="lesson-drawer">
              <summary>📋 ${escapeHtml(lesson.referenceTitle)} (${lesson.referenceRows.length} itens)</summary>
              <div class="lesson-drawer-body prose-section">
                <div class="table-scroll" tabindex="0">
                  <table class="data-table">
                    <caption class="visually-hidden">${escapeHtml(lesson.referenceTitle)}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Sintaxe</th>
                        <th scope="col">O que faz</th>
                        <th scope="col">Exemplo prático</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${lesson.referenceRows
                        .map(
                          (r) => `
                        <tr>
                          <td class="mono-cell">${escapeHtml(r.syntax)}</td>
                          <td>${formatInlineMarkdown(r.meaning)}</td>
                          <td class="mono-cell">${escapeHtml(r.example)}</td>
                        </tr>
                      `,
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          `
              : ''
          }
        </div>

        `
        }
        <nav class="lesson-pager" aria-label="Navegação entre lições">
          <button type="button" class="btn" data-select-lesson="${prevLesson ? escapeHtml(prevLesson.id) : ''}" ${!prevLesson ? 'disabled' : ''}>
            Etapa anterior
          </button>
          <button type="button" class="btn" data-select-lesson="${nextLesson ? escapeHtml(nextLesson.id) : ''}" ${!nextLesson ? 'disabled' : ''}>
            Próxima etapa
          </button>
        </nav>

        ${renderCompletionBanner(trackMeta)}

        <div class="mobile-switch-wrap">
          <button type="button" class="btn btn-primary mobile-switch-btn" data-action="switch-to-workbench">
            Ir para a Bancada ⚡ ▶
          </button>
        </div>
      </article>
  `;
}
