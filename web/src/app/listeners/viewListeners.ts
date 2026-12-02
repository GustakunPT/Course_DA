// Filtros do Explorador CSV, pesquisa da Referência Rápida e atalho de Modo Foco.

import { renderApp } from '../rerender';
import { state } from '../store';

let focusShortcutInstalled = false;

function installFocusShortcutOnce(): void {
  if (focusShortcutInstalled) return;
  focusShortcutInstalled = true;
  window.addEventListener('keydown', (ev) => {
    if (ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.key.toLowerCase() === 'f') {
      if (state.view !== 'academia') return;
      ev.preventDefault();
      state.focusMode = !state.focusMode;
      state.sidebarOpenMobile = false;
      renderApp();
    }
  });
}

function onChange<T extends HTMLSelectElement | HTMLInputElement>(el: T | null, handler: (el: T) => void): void {
  el?.addEventListener('change', () => handler(el));
}

export function attachViewListeners(): void {
  installFocusShortcutOnce();

  onChange(document.querySelector<HTMLSelectElement>('select[data-filter="serie"]'), (sel) => {
    state.explorerSerie = sel.value === 'base' ? 'base' : 'sazonal';
    renderApp();
  });
  onChange(document.querySelector<HTMLSelectElement>('select[data-filter="cidade"]'), (sel) => {
    state.explorerCidade = sel.value;
    renderApp();
  });
  onChange(document.querySelector<HTMLSelectElement>('select[data-filter="categoria"]'), (sel) => {
    state.explorerCategoria = sel.value;
    renderApp();
  });

  const refSearch = document.getElementById('ref-search') as HTMLInputElement | null;
  refSearch?.addEventListener('input', () => {
    // Pesquisa ao escrever: redesenha e devolve o foco e o cursor ao campo novo.
    const pos = refSearch.selectionStart ?? refSearch.value.length;
    state.refQuery = refSearch.value;
    renderApp();
    const nextInput = document.getElementById('ref-search') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  });

  onChange(document.getElementById('ref-cat') as HTMLSelectElement | null, (sel) => {
    state.refCategory = sel.value;
    renderApp();
  });
}
