// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { attachActionListeners } from '../src/app/actions';
import { onBackdrop } from '../src/app/actions/types';
import { attachNavigationListeners } from '../src/app/listeners/navigationListeners';
import { setRenderer } from '../src/app/rerender';
import { state } from '../src/app/store';
import { workbenchRunner } from '../src/app/workbench';
import { getSessionHintLevel, resetWorkbenchSessionState } from '../src/app/workbenchState';
import { TRACK_INDEX } from '../src/data/trackIndex';
import { ensureTrackLoaded } from '../src/data/trackLoaders';

const render = vi.fn();
setRenderer(render);

/** Põe o HTML na página e liga os eventos. */
function montar(html: string, ligar: () => void = attachActionListeners): void {
  document.body.innerHTML = html;
  ligar();
}

function clicar(seletor: string): void {
  document.querySelector<HTMLElement>(seletor)!.click();
}

beforeEach(() => {
  render.mockClear();
  resetWorkbenchSessionState();
  Object.assign(state, {
    view: 'academia',
    trackId: TRACK_INDEX[0].id,
    lessonId: TRACK_INDEX[0].lessons[0].id,
    wbTab: 'challenge',
    mobileTab: 'lesson',
    practiceIdx: 0,
    hintLevel: 0,
    focusMode: false,
    showFontMenu: false,
    showThemeModal: false,
    showGuideModal: false,
    showProgressModal: false,
    progressModalFeedback: null,
    sidebarOpenMobile: false,
    confirmClearProgress: false,
    completedLessons: {},
    editorDrafts: {},
    examplesRunInSession: new Set<string>(),
    ganttCollapsedTracks: new Set<string>(),
  });
});

describe('ações data-action', () => {
  it('next-hint sobe a pista até 2 e redesenha', () => {
    montar('<button data-action="next-hint"></button>');
    clicar('[data-action="next-hint"]');
    clicar('[data-action="next-hint"]');
    clicar('[data-action="next-hint"]');
    expect(state.hintLevel).toBe(2);
    expect(render).toHaveBeenCalledTimes(3);
  });

  it('o fundo de um modal só fecha com um clique no próprio fundo', () => {
    state.showThemeModal = true;
    montar('<div data-action="close-theme-backdrop"><button id="dentro">x</button></div>');
    clicar('#dentro');
    expect(state.showThemeModal).toBe(true);
    clicar('[data-action="close-theme-backdrop"]');
    expect(state.showThemeModal).toBe(false);
  });

  it('abrir o guia fecha o modal de progresso', () => {
    state.showProgressModal = true;
    montar('<button data-action="open-guide-modal"></button>');
    clicar('button');
    expect(state).toMatchObject({ showGuideModal: true, showProgressModal: false });
  });

  it('limpar o progresso pede confirmação antes', () => {
    montar('<button data-action="ask-clear-progress"></button><button data-action="cancel-clear-progress"></button>');
    clicar('[data-action="ask-clear-progress"]');
    expect(state.confirmClearProgress).toBe(true);
    clicar('[data-action="cancel-clear-progress"]');
    expect(state.confirmClearProgress).toBe(false);
  });

  it('gantt-collapse-all recolhe todas as trilhas', () => {
    montar('<button data-action="gantt-collapse-all"></button>');
    clicar('button');
    expect(state.ganttCollapsedTracks.size).toBe(TRACK_INDEX.length);
  });

  it('reload-page guarda os rascunhos e recarrega', () => {
    const recarregar = vi.spyOn(location, 'reload').mockImplementation(() => {});
    montar('<button data-action="reload-page"></button>');
    clicar('button');
    expect(recarregar).toHaveBeenCalledOnce();
    recarregar.mockRestore();
  });

  it('uma ação desconhecida não faz nada', () => {
    montar('<button data-action="nao-existe"></button>');
    expect(() => clicar('button')).not.toThrow();
    expect(render).not.toHaveBeenCalled();
  });

  it('onBackdrop ignora cliques que vêm de dentro', () => {
    const fechar = vi.fn();
    const fundo = document.createElement('div');
    const handler = onBackdrop(fechar);
    handler(fundo, { target: document.createElement('span') } as unknown as MouseEvent);
    expect(fechar).not.toHaveBeenCalled();
    handler(fundo, { target: fundo } as unknown as MouseEvent);
    expect(fechar).toHaveBeenCalledOnce();
  });

  it('toggle-focus-mode alterna o modo foco e fecha menus auxiliares', () => {
    state.sidebarOpenMobile = true;
    state.showFontMenu = true;
    montar('<button data-action="toggle-focus-mode"></button>');
    clicar('button');
    expect(state).toMatchObject({ focusMode: true, sidebarOpenMobile: false, showFontMenu: false });
    clicar('button');
    expect(state.focusMode).toBe(false);
    expect(render).toHaveBeenCalledTimes(2);
  });

  it('reschedule-overdue-reviews reancora revisões vencidas e dá feedback calmo', () => {
    const agoraIso = new Date().toISOString();
    state.completedLessons = {
      'py-01-sintaxe': { status: 'autonomous', completedAt: '2020-01-01T00:00:00.000Z', reviewCount: 1 },
      'py-02-variaveis': { status: 'autonomous', completedAt: agoraIso, reviewCount: 0 },
    };
    montar('<button data-action="reschedule-overdue-reviews"></button>');
    clicar('button');
    expect(state.completedLessons['py-01-sintaxe'].lastReviewedAt).toBeDefined();
    expect(state.completedLessons['py-01-sintaxe'].completedAt).toBe('2020-01-01T00:00:00.000Z');
    expect(state.completedLessons['py-01-sintaxe'].reviewCount).toBe(1);
    expect(state.completedLessons['py-02-variaveis'].lastReviewedAt).toBeUndefined();
    expect(state.progressModalFeedback).toMatchObject({ ok: true });
    expect(state.progressModalFeedback?.text).toContain('reagendadas');
    expect(render).toHaveBeenCalledOnce();
  });

  it('show-hint volta ao separador challenge, sobe a pista na sessão e respeita o limite', async () => {
    const gitTrack = await ensureTrackLoaded('git');
    const lesson = gitTrack.lessons[0];
    state.trackId = gitTrack.id;
    state.lessonId = lesson.id;
    state.wbTab = 'example';

    montar('<button data-action="show-hint"></button>');
    clicar('button');
    expect(state.wbTab).toBe('challenge');
    expect(state.hintLevel).toBe(1);
    expect(getSessionHintLevel(lesson.id, 0)).toBe(1);

    clicar('button');
    clicar('button');
    clicar('button');
    expect(state.hintLevel).toBe(3);
    expect(render).toHaveBeenCalledTimes(4);
  });

  it('run-example abre o separador example, carrega o exemplo e dispara a execução', async () => {
    const gitTrack = await ensureTrackLoaded('git');
    const lesson = gitTrack.lessons[0];
    state.trackId = gitTrack.id;
    state.lessonId = lesson.id;

    const execSpy = vi.spyOn(workbenchRunner, 'execute').mockResolvedValue(undefined);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    try {
      montar('<button data-action="run-example"></button>');
      clicar('button');
      expect(state.wbTab).toBe('example');
      expect(state.mobileTab).toBe('workbench');
      expect(state.examplesRunInSession.has(lesson.id)).toBe(true);
      expect(state.editorDrafts[`${lesson.id}:example`]).toBe(lesson.exampleCode);
      expect(render).toHaveBeenCalledOnce();
      expect(execSpy).toHaveBeenCalledOnce();
    } finally {
      execSpy.mockRestore();
      scrollSpy.mockRestore();
    }
  });
});

describe('navegação', () => {
  it('escolher uma etapa de outra trilha muda também a trilha e repõe a bancada', () => {
    const destino = TRACK_INDEX[1].lessons[2];
    Object.assign(state, { wbTab: 'example', practiceIdx: 1, hintLevel: 2, sidebarOpenMobile: true });
    montar(`<button data-select-lesson="${destino.id}"></button>`, attachNavigationListeners);
    clicar('button');
    expect(state).toMatchObject({
      trackId: TRACK_INDEX[1].id,
      lessonId: destino.id,
      wbTab: 'challenge',
      practiceIdx: 0,
      hintLevel: 0,
      sidebarOpenMobile: false,
    });
  });

  it('mudar de trilha abre a 1.ª etapa quando a atual não é dessa trilha', () => {
    montar(`<button data-select-track="${TRACK_INDEX[1].id}"></button>`, attachNavigationListeners);
    clicar('button');
    expect(state.trackId).toBe(TRACK_INDEX[1].id);
    expect(state.lessonId).toBe(TRACK_INDEX[1].lessons[0].id);
  });

  it('os modos de painel mudam a proporção lição/bancada', () => {
    montar(
      '<button data-layout-preset="reading"></button><button data-layout-preset="coding"></button><button data-layout-preset="balanced"></button>',
      attachNavigationListeners,
    );
    clicar('[data-layout-preset="reading"]');
    expect(state.layout.lessonRatio).toBe(62);
    clicar('[data-layout-preset="coding"]');
    expect(state.layout.lessonRatio).toBe(36);
    clicar('[data-layout-preset="balanced"]');
    expect(state.layout.lessonRatio).toBe(48);
  });
});
