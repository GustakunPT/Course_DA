// Estado de sessão da bancada e do painel de projeto (isolado de store.ts).

import type { PitchTimerSnapshot } from '../ui/projectPanel';

export type { PitchTimerSnapshot };

const attemptsByKey = new Map<string, number>();
const hintLevelByKey = new Map<string, number>();
const activeCheckpointByKey = new Map<string, number>();
const passedCheckIndicesByKey = new Map<string, Set<number>>();

const selectedKitByLesson = new Map<string, number>();
let copiedKitFeedback: { lessonId: string; kitIdx: number } | null = null;
const microStepDoneByLesson = new Map<string, Set<string>>();

let pitchState: PitchTimerSnapshot | null = null;
let pitchIntervalId: ReturnType<typeof setInterval> | null = null;

export function challengeSessionKey(lessonId: string, practiceIdx: number): string {
  return `${lessonId}:${practiceIdx}`;
}

/** Regista mais uma tentativa de execução num desafio da sessão atual. */
export function recordChallengeAttempt(lessonId: string, practiceIdx: number): number {
  const key = challengeSessionKey(lessonId, practiceIdx);
  const next = (attemptsByKey.get(key) ?? 0) + 1;
  attemptsByKey.set(key, next);
  return next;
}

export function getChallengeAttempts(lessonId: string, practiceIdx: number): number {
  return attemptsByKey.get(challengeSessionKey(lessonId, practiceIdx)) ?? 0;
}

export function hasAttemptedChallenge(lessonId: string, practiceIdx: number): boolean {
  return getChallengeAttempts(lessonId, practiceIdx) > 0;
}

export function getSessionHintLevel(lessonId: string, practiceIdx: number): number {
  return hintLevelByKey.get(challengeSessionKey(lessonId, practiceIdx)) ?? 0;
}

export function setSessionHintLevel(lessonId: string, practiceIdx: number, level: number): void {
  const key = challengeSessionKey(lessonId, practiceIdx);
  hintLevelByKey.set(key, Math.max(0, Math.min(3, level)));
}

export function resetSessionHintLevel(lessonId: string, practiceIdx: number): void {
  hintLevelByKey.delete(challengeSessionKey(lessonId, practiceIdx));
}

export function getActiveCheckpoint(lessonId: string, practiceIdx: number): number {
  return activeCheckpointByKey.get(challengeSessionKey(lessonId, practiceIdx)) ?? 0;
}

export function setActiveCheckpoint(lessonId: string, practiceIdx: number, checkpointIdx: number): void {
  activeCheckpointByKey.set(challengeSessionKey(lessonId, practiceIdx), Math.max(0, checkpointIdx));
}

export function getPassedCheckIndices(lessonId: string, practiceIdx: number): Set<number> {
  return passedCheckIndicesByKey.get(challengeSessionKey(lessonId, practiceIdx)) ?? new Set<number>();
}

export function setPassedCheckIndices(lessonId: string, practiceIdx: number, passed: Set<number>): void {
  passedCheckIndicesByKey.set(challengeSessionKey(lessonId, practiceIdx), new Set(passed));
}

export function clearPassedCheckIndices(lessonId: string, practiceIdx: number): void {
  passedCheckIndicesByKey.delete(challengeSessionKey(lessonId, practiceIdx));
}

/* --- Painel de Projeto: Kits Prontos --- */

export function getSelectedProjectKit(lessonId: string): number | null {
  return selectedKitByLesson.has(lessonId) ? selectedKitByLesson.get(lessonId)! : null;
}

export function setSelectedProjectKit(lessonId: string, kitIdx: number): void {
  selectedKitByLesson.set(lessonId, kitIdx);
}

export function markProjectKitCopied(lessonId: string, kitIdx: number): void {
  copiedKitFeedback = { lessonId, kitIdx };
}

export function isProjectKitRecentlyCopied(lessonId: string, kitIdx: number): boolean {
  return copiedKitFeedback !== null && copiedKitFeedback.lessonId === lessonId && copiedKitFeedback.kitIdx === kitIdx;
}

/* --- Painel de Projeto: Mini-Sprints (quando independentes de spec.lista) --- */

export function microStepItemKey(blockIdx: number, itemIdx: number): string {
  return `${blockIdx}:${itemIdx}`;
}

export function getMicroStepDoneSet(lessonId: string): Set<string> {
  let set = microStepDoneByLesson.get(lessonId);
  if (!set) {
    set = new Set<string>();
    microStepDoneByLesson.set(lessonId, set);
  }
  return set;
}

export function setMicroStepItemDone(lessonId: string, blockIdx: number, itemIdx: number, done: boolean): void {
  const set = getMicroStepDoneSet(lessonId);
  const key = microStepItemKey(blockIdx, itemIdx);
  if (done) set.add(key);
  else set.delete(key);
}

/* --- Painel de Projeto: Temporizador Opcional de Pitch --- */

export function stopAnyPitchTimer(): void {
  if (pitchIntervalId !== null) {
    clearInterval(pitchIntervalId);
    pitchIntervalId = null;
  }
  if (pitchState) {
    pitchState = { ...pitchState, running: false };
  }
}

export function getPitchTimerState(lessonId: string, totalSeconds: number): PitchTimerSnapshot {
  const safeTotal = Math.max(10, Math.round(totalSeconds));
  if (pitchState && pitchState.lessonId === lessonId && pitchState.totalSeconds === safeTotal) {
    return { ...pitchState };
  }
  return {
    lessonId,
    totalSeconds: safeTotal,
    elapsedSeconds: 0,
    running: false,
    finished: false,
  };
}

export function startPitchTimer(lessonId: string, totalSeconds: number, onTick: () => void): PitchTimerSnapshot {
  const current = getPitchTimerState(lessonId, totalSeconds);
  stopAnyPitchTimer();
  const elapsed = current.finished || current.elapsedSeconds >= current.totalSeconds ? 0 : current.elapsedSeconds;
  pitchState = {
    lessonId,
    totalSeconds: current.totalSeconds,
    elapsedSeconds: elapsed,
    running: true,
    finished: false,
  };
  pitchIntervalId = setInterval(() => {
    if (!pitchState || !pitchState.running) {
      stopAnyPitchTimer();
      return;
    }
    const nextElapsed = pitchState.elapsedSeconds + 1;
    if (nextElapsed >= pitchState.totalSeconds) {
      pitchState = {
        ...pitchState,
        elapsedSeconds: pitchState.totalSeconds,
        running: false,
        finished: true,
      };
      if (pitchIntervalId !== null) {
        clearInterval(pitchIntervalId);
        pitchIntervalId = null;
      }
    } else {
      pitchState = {
        ...pitchState,
        elapsedSeconds: nextElapsed,
      };
    }
    onTick();
  }, 1000);
  return { ...pitchState };
}

export function pausePitchTimer(lessonId: string, totalSeconds: number): PitchTimerSnapshot {
  const current = getPitchTimerState(lessonId, totalSeconds);
  stopAnyPitchTimer();
  pitchState = { ...current, running: false };
  return { ...pitchState };
}

export function resetPitchTimer(lessonId: string, totalSeconds: number): PitchTimerSnapshot {
  stopAnyPitchTimer();
  const safeTotal = Math.max(10, Math.round(totalSeconds));
  pitchState = {
    lessonId,
    totalSeconds: safeTotal,
    elapsedSeconds: 0,
    running: false,
    finished: false,
  };
  return { ...pitchState };
}

/** Limpa todo o estado de sessão da bancada (útil em testes). */
export function resetWorkbenchSessionState(): void {
  stopAnyPitchTimer();
  pitchState = null;
  attemptsByKey.clear();
  hintLevelByKey.clear();
  activeCheckpointByKey.clear();
  passedCheckIndicesByKey.clear();
  selectedKitByLesson.clear();
  copiedKitFeedback = null;
  microStepDoneByLesson.clear();
}
