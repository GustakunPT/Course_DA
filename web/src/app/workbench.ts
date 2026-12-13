// Executar o código da bancada e atualizar o resultado sem redesenhar a página toda.

import { saveDrafts } from '../data/progress';
import { TOTAL_LESSONS_COUNT } from '../data/trackIndex';
import { createWorkbenchRunner } from '../ui/workbenchRunner';
import { savePreferirEditorNormal } from '../ui/mobileEditor';
import {
  activeEngine,
  activeGitChallenge,
  activePythonChallenge,
  activeSqlChallenge,
  currentLesson,
  currentTrackOrNull,
  draftKey,
  getEditorValue,
} from './lessonContext';
import {
  abrirEcraDeEscrita,
  fecharEcraDeEscrita,
  irParaProximaEtapaDoEcra,
  renderEcraEnunciadoPainel,
  renderEcraResultadoHtml,
} from './mobileWriting';
import { markLessonCompleted, savePracticeDone } from './progressSync';
import { renderApp } from './rerender';
import { state } from './store';
import { getChallengeHints } from './workbenchParts';
import {
  getActiveCheckpoint,
  recordChallengeAttempt,
  setActiveCheckpoint,
  setPassedCheckIndices,
  setSessionHintLevel,
} from './workbenchState';

export const workbenchRunner = createWorkbenchRunner({
  state,
  currentTrackOrNull,
  currentLesson,
  activeEngine,
  getEditorValue,
  activePythonChallenge,
  activeSqlChallenge,
  activeGitChallenge,
  markLessonCompleted,
  savePracticeDone,
  renderApp,
  updateOutputInPlace: updateWorkbenchOutputInPlace,
});

/** Executa o código ativo na bancada, registando a tentativa de sessão no desafio guiado. */
export function executeWorkbench(): Promise<void> {
  const track = currentTrackOrNull();
  if (track && state.wbTab === 'challenge') {
    const lesson = currentLesson();
    if (lesson.engine !== 'projeto') {
      recordChallengeAttempt(lesson.id, state.practiceIdx);
    }
  }
  return workbenchRunner.execute();
}

/** Pára a execução em curso (ou mostra que foi interrompida, se já não havia nada a correr). */
export function stopWorkbench(): void {
  const stopped = workbenchRunner.cancelExecution();
  if (!stopped) {
    state.output = { kind: 'error', errorText: 'Execução interrompida pelo utilizador.' };
    updateWorkbenchOutputInPlace();
  }
}

/** Sincroniza micro-checkpoints e `successInsight` a partir do último resultado de execução. */
function syncExecutionStateFromOutput(): void {
  if (state.output.kind !== 'full' || state.wbTab !== 'challenge' || !currentTrackOrNull()) return;
  const lesson = currentLesson();
  const pyChallenge = activePythonChallenge(lesson);

  if (state.output.checks && state.output.checks.length > 0) {
    const passedSet = new Set<number>();
    state.output.checks.forEach((c, idx) => {
      if (c.passed) passedSet.add(idx);
    });
    setPassedCheckIndices(lesson.id, state.practiceIdx, passedSet);

    if (pyChallenge?.checkpoints && pyChallenge.checkpoints.length > 0) {
      const checkpoints = pyChallenge.checkpoints;
      const activeIdx = Math.min(getActiveCheckpoint(lesson.id, state.practiceIdx), checkpoints.length - 1);
      const currentDone =
        checkpoints[activeIdx].checkIndices.length > 0 &&
        checkpoints[activeIdx].checkIndices.every((ci) => passedSet.has(ci));
      if (currentDone) {
        const nextPending = checkpoints.findIndex(
          (cp) => cp.checkIndices.length > 0 && !cp.checkIndices.every((ci) => passedSet.has(ci)),
        );
        if (nextPending !== -1 && nextPending !== activeIdx) {
          setActiveCheckpoint(lesson.id, state.practiceIdx, nextPending);
        }
      }
    }
  }

  if (state.output.bannerOk === true && pyChallenge?.successInsight && !state.output.successInsight) {
    state.output = { ...state.output, successInsight: pyChallenge.successInsight };
  }
}

/** Mostra a pista seguinte no painel Enunciado do ecrã de escrita, sem o redesenhar. */
function mostrarPistaNoEcra(ecra: HTMLElement): void {
  const lesson = currentTrackOrNull() ? currentLesson() : null;
  const maxLevel = lesson ? getChallengeHints(lesson).maxLevel : 2;
  state.hintLevel = Math.min(maxLevel, state.hintLevel + 1);
  if (lesson) setSessionHintLevel(lesson.id, state.practiceIdx, state.hintLevel);
  atualizarEnunciadoDoEcra(ecra);
}

function atualizarEnunciadoDoEcra(ecra: HTMLElement): void {
  const enunciadoPanel = ecra.querySelector<HTMLElement>('.ecra-painel[data-painel="enunciado"]');
  const lesson = currentTrackOrNull() ? currentLesson() : null;
  if (enunciadoPanel && lesson) {
    enunciadoPanel.innerHTML = renderEcraEnunciadoPainel(lesson);
    bindEcraInteractiveElements(ecra);
  }
}

function atualizarContadorDeProgresso(): void {
  const done = Object.keys(state.completedLessons).length;
  const progressFull = document.querySelector<HTMLElement>('.nav-progress-btn .progress-full');
  if (progressFull) progressFull.textContent = `Progresso ${done}/${TOTAL_LESSONS_COUNT}`;
  const progressCompact = document.querySelector<HTMLElement>('.nav-progress-btn .progress-compact');
  if (progressCompact) progressCompact.textContent = `${done}/${TOTAL_LESSONS_COUNT}`;
}

function bindEcraInteractiveElements(ecra: HTMLElement): void {
  ecra
    .querySelectorAll<HTMLElement>(
      '.ecra-painel[data-painel="resultado"] [data-action], .ecra-barra [data-action="stop-code"], .ecra-painel[data-painel="enunciado"] [data-action]',
    )
    .forEach((btn) => {
      if (btn.dataset.boundAction === '1') return;
      btn.dataset.boundAction = '1';
      btn.addEventListener('click', () => {
        const act = btn.dataset.action;
        if (act === 'stop-code') {
          stopWorkbench();
        } else if (act === 'run-code') {
          void executeWorkbench();
        } else if (act === 'next-hint') {
          mostrarPistaNoEcra(ecra);
        } else if (act === 'show-hint') {
          mostrarPistaNoEcra(ecra);
          abrirEcraDeEscrita('enunciado');
        } else if (act === 'load-example' || act === 'run-example' || act === 'load-example-tab') {
          if (!currentTrackOrNull()) return;
          const lesson = currentLesson();
          state.examplesRunInSession.add(lesson.id);
          state.wbTab = 'example';
          state.editorDrafts[draftKey(lesson, 'example')] = lesson.exampleCode;
          saveDrafts(state.editorDrafts, true);
          fecharEcraDeEscrita();
          void executeWorkbench();
        } else if (act === 'editar-codigo-ecra') {
          abrirEcraDeEscrita('codigo');
        } else if (act === 'return-to-mission') {
          state.mobileTab = 'lesson';
          fecharEcraDeEscrita();
        } else if (act === 'next-lesson-from-ecra') {
          irParaProximaEtapaDoEcra();
        } else if (act === 'usar-editor-normal') {
          savePreferirEditorNormal(true);
          fecharEcraDeEscrita();
        }
      });
    });

  ecra.querySelectorAll<HTMLElement>('.ecra-painel[data-painel="enunciado"] [data-checkpoint-idx]').forEach((pill) => {
    if (pill.dataset.boundCheckpoint === '1') return;
    pill.dataset.boundCheckpoint = '1';
    pill.addEventListener('click', () => {
      if (!currentTrackOrNull()) return;
      const idx = Number(pill.dataset.checkpointIdx);
      if (Number.isFinite(idx) && idx >= 0) {
        setActiveCheckpoint(currentLesson().id, state.practiceIdx, idx);
        atualizarEnunciadoDoEcra(ecra);
      }
    });
  });
}

/**
 * No ecrã de escrita o resultado é atualizado no sítio (redesenhar fechava o teclado).
 * Fora dele, redesenha a app.
 */
export function updateWorkbenchOutputInPlace(): void {
  syncExecutionStateFromOutput();

  const ecra = document.querySelector<HTMLElement>('.ecra-escrita');
  if (!ecra) {
    renderApp();
    return;
  }
  const engine = activeEngine();
  const resPanel = ecra.querySelector<HTMLElement>('.ecra-painel[data-painel="resultado"]');
  if (resPanel) {
    resPanel.innerHTML = renderEcraResultadoHtml(engine);
  }
  const aCorrer = state.output.kind === 'loading';
  const execBtn = ecra.querySelector<HTMLButtonElement>('[data-action="executar-ecra-escrita"]');
  if (execBtn) execBtn.disabled = aCorrer;

  const barra = ecra.querySelector<HTMLElement>('.ecra-barra');
  if (barra) {
    const existingStop = barra.querySelector<HTMLElement>('[data-action="stop-code"]');
    if (aCorrer && !existingStop && execBtn) {
      const stopBtn = document.createElement('button');
      stopBtn.type = 'button';
      stopBtn.className = 'btn btn-danger-outline';
      stopBtn.dataset.action = 'stop-code';
      stopBtn.textContent = 'Parar';
      barra.insertBefore(stopBtn, execBtn);
    } else if (!aCorrer && existingStop) {
      existingStop.remove();
    }
  }

  // Atualiza o progresso e o painel Enunciado se a execução terminou.
  if (state.output.kind === 'full') {
    atualizarEnunciadoDoEcra(ecra);
    atualizarContadorDeProgresso();
  }

  // Os botões acabados de inserir não passaram pelo attachDomListeners: liga-os aqui (uma vez).
  bindEcraInteractiveElements(ecra);
}
