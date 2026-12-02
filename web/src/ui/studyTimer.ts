import { saveLessonTimes } from '../data/timeTracker';
import type { AppState } from './appState';

const INACTIVITY_PAUSE_MS = 180_000;
let registeredOnUiChange: (() => void) | null = null;

/** Regista o callback de redesenho da UI (ligado a partir de app/ para manter ui/ independente). */
export function registerStudyTimerRenderer(fn: () => void): void {
  registeredOnUiChange = fn;
}

/**
 * Formata o tempo de forma calma (apenas minutos, sem segundos a ticar na visão periférica).
 */
export function formatCalmLessonClock(elapsedSeconds: number, estimatedMinutes: number): string {
  const est = Math.max(1, Math.round(estimatedMinutes));
  const mins = Math.floor(Math.max(0, elapsedSeconds) / 60);
  if (mins <= 0) return `~${est} min`;
  return `${mins} min / ~${est} min`;
}

/** Formata o tempo restante de um sprint opcional em minutos calmos. */
export function formatCalmSprintRemaining(remainingSeconds: number): string {
  const s = Math.max(0, Math.floor(remainingSeconds));
  if (s <= 0) return 'Sprint concluído';
  const minsLeft = Math.ceil(s / 60);
  return minsLeft === 1 ? 'Último minuto' : `Faltam ${minsLeft} min`;
}

/**
 * Tracker discreto de tempo útil por etapa: só avança na vista Academia com o separador
 * visível, nenhuma modal bloqueante aberta e atividade nos últimos 3 minutos.
 * Atualiza o cabeçalho apenas em minutos calmos e gere sprints opcionais de 10/15 min.
 */
export function startStudyTimer(state: AppState, onUiChange?: () => void): void {
  let lastStudyActivityAt = Date.now();
  let timerTicksSinceSave = 0;
  let pausedByInactivity = false;
  const notifyUi = (): void => {
    (onUiChange ?? registeredOnUiChange)?.();
  };

  const touchStudyActivity = (): void => {
    const now = Date.now();
    const wasIdle = pausedByInactivity || now - lastStudyActivityAt > INACTIVITY_PAUSE_MS;
    lastStudyActivityAt = now;
    if (wasIdle && pausedByInactivity && state.view === 'academia') {
      pausedByInactivity = false;
      state.welcomeBackMessage =
        'Bem-vindo de volta! O tempo ficou em pausa enquanto estiveste fora — continua ao teu ritmo.';
      notifyUi();
    } else if (pausedByInactivity) {
      pausedByInactivity = false;
    }
  };

  window.addEventListener('pointerdown', touchStudyActivity, { passive: true });
  window.addEventListener('keydown', touchStudyActivity, { passive: true });
  window.addEventListener('scroll', touchStudyActivity, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      saveLessonTimes(state.lessonTimes);
    } else {
      touchStudyActivity();
    }
  });
  window.addEventListener('beforeunload', () => saveLessonTimes(state.lessonTimes));
  window.addEventListener('pagehide', () => saveLessonTimes(state.lessonTimes));

  window.setInterval(() => {
    const idle = Date.now() - lastStudyActivityAt > INACTIVITY_PAUSE_MS;
    if (idle) {
      if (!pausedByInactivity && state.view === 'academia' && !state.timerPaused) {
        pausedByInactivity = true;
        saveLessonTimes(state.lessonTimes);
      }
      return;
    }

    if (
      state.view !== 'academia' ||
      state.timerPaused ||
      document.visibilityState !== 'visible' ||
      state.showProgressModal ||
      state.showThemeModal ||
      state.showDiagnosticModal ||
      state.showGuideModal
    ) {
      return;
    }

    const prevSecs = state.lessonTimes[state.lessonId] ?? 0;
    const nextSecs = prevSecs + 1;
    state.lessonTimes[state.lessonId] = nextSecs;

    // Atualiza o relógio calmo apenas quando o minuto muda (sem segundos a ticar).
    if (!state.hideTimer && Math.floor(prevSecs / 60) !== Math.floor(nextSecs / 60)) {
      const clockEl = document.getElementById('lesson-timer-clock');
      if (clockEl) {
        const est = Number(clockEl.dataset.estMins) || 15;
        clockEl.textContent = formatCalmLessonClock(nextSecs, est);
      }
    }

    // Sprint opcional (opt-in de 10 ou 15 min)
    if (state.sprint && !state.sprint.completed) {
      const prevMinLeft = Math.ceil(state.sprint.remainingSeconds / 60);
      state.sprint.remainingSeconds = Math.max(0, state.sprint.remainingSeconds - 1);
      if (state.sprint.remainingSeconds <= 0) {
        state.sprint.completed = true;
        saveLessonTimes(state.lessonTimes);
        notifyUi();
      } else {
        const nextMinLeft = Math.ceil(state.sprint.remainingSeconds / 60);
        if (nextMinLeft !== prevMinLeft) {
          const sprintEl = document.getElementById('sprint-timer-label');
          if (sprintEl) sprintEl.textContent = formatCalmSprintRemaining(state.sprint.remainingSeconds);
        }
      }
    }

    timerTicksSinceSave++;
    if (timerTicksSinceSave >= 10) {
      timerTicksSinceSave = 0;
      saveLessonTimes(state.lessonTimes);
    }
  }, 1000);
}
