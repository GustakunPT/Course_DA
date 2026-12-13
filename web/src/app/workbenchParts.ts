// Peças da bancada partilhadas pela vista normal e pelo ecrã de escrita do telemóvel.

import type { EngineKind, Lesson } from '../data/types';
import { highlightCode, renderLineNumbers } from '../ui/codeEditor';
import { escapeHtml, formatInlineMarkdown } from '../ui/html';
import {
  activeGitChallenge,
  activePythonChallenge,
  activeSqlChallenge,
  currentLesson,
  currentTrackOrNull,
} from './lessonContext';
import { state } from './store';
import { getActiveCheckpoint, getPassedCheckIndices, hasAttemptedChallenge } from './workbenchState';

export interface HintLayerItem {
  label: string;
  text: string;
  tier: 1 | 2 | 3;
}

const LAYER_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Pista 1 (Conceito)',
  2: 'Pista 2 (Direção)',
  3: 'Pista 3 (Sintaxe)',
};

/** Resolve as pistas do desafio ativo: 3 camadas explícitas (`hints`) ou fallback limpo em 2 camadas. */
export function getChallengeHints(lesson: Lesson): { items: HintLayerItem[]; maxLevel: number } {
  const py = activePythonChallenge(lesson);
  const sq = activeSqlChallenge(lesson);
  const gt = activeGitChallenge(lesson);
  const explicit = (py?.hints ?? sq?.hints ?? gt?.hints ?? []).filter((h) => h.trim().length > 0);

  if (explicit.length > 0) {
    const items: HintLayerItem[] = explicit.slice(0, 3).map((text, idx) => {
      const tier = (idx + 1) as 1 | 2 | 3;
      return { label: LAYER_LABELS[tier], text, tier };
    });
    return { items, maxLevel: items.length };
  }

  const hint1 =
    sq?.hint ??
    gt?.hint ??
    py?.checks[0]?.hint ??
    lesson.beginnerSteps?.[0] ??
    'Revê a sintaxe na tabela de referência à esquerda.';
  const hint2 =
    lesson.beginnerSteps && lesson.beginnerSteps.length > 0
      ? lesson.beginnerSteps.join(' · ')
      : (lesson.commonPitfall ?? 'Compara a tua lógica passo a passo com o exemplo demonstrativo.');

  return {
    items: [
      { label: 'Pista 1', text: hint1, tier: 1 },
      { label: 'Pista 2 (Passo a passo)', text: hint2, tier: 2 },
    ],
    maxLevel: 2,
  };
}

/** A solução de referência só se destranca depois de tentar correr 1 vez, abrir a Pista 1 ou concluir a etapa. */
export function isSolutionUnlocked(lesson: Lesson): boolean {
  return (
    hasAttemptedChallenge(lesson.id, state.practiceIdx) ||
    state.hintLevel >= 1 ||
    state.confirmSolutionLessonId === lesson.id ||
    Boolean(state.completedLessons[lesson.id])
  );
}

export function renderPracticeSwitcher(lesson: Lesson): string {
  const treinos: { title?: string }[] = lesson.practice ?? lesson.practiceSql ?? lesson.practiceGit ?? [];
  if (!treinos.length) return '';
  const feito = (i: number) =>
    i === 0
      ? lesson.mission
        ? Boolean(state.editorDrafts[lesson.id + ':sql0'])
        : Boolean(state.completedLessons[lesson.id])
      : state.practiceDone.has(`${lesson.id}:${i}`);
  const botoes = [lesson.pythonChallenge ?? lesson.sqlChallenge ?? lesson.gitChallenge, ...treinos].map((ch, i) => {
    const nome = i === 0 ? 'Desafio' : `Treino ${i}`;
    const dica = i === 0 ? 'Desafio principal da etapa (conta para o progresso)' : (ch?.title ?? nome);
    return `<button type="button" class="mode-btn" aria-pressed="${state.practiceIdx === i}" data-practice-idx="${i}" title="${escapeHtml(dica)}">${nome}${feito(i) ? ' ✓' : ''}</button>`;
  });
  return `<div class="practice-switcher" role="group" aria-label="Desafio principal e exercícios de treino">${botoes.join('')}</div>`;
}

/** Stepper compacto de micro-checkpoints internos para desafios Python multi-etapa. */
export function renderCheckpointStepper(lesson: Lesson): string {
  if (state.wbTab !== 'challenge') return '';
  const py = activePythonChallenge(lesson);
  const checkpoints = py?.checkpoints;
  if (!checkpoints || checkpoints.length === 0) return '';

  const total = checkpoints.length;
  const activeIdx = Math.min(getActiveCheckpoint(lesson.id, state.practiceIdx), total - 1);
  const passedSet = getPassedCheckIndices(lesson.id, state.practiceIdx);

  const pills = checkpoints
    .map((cp, idx) => {
      const done = cp.checkIndices.length > 0 && cp.checkIndices.every((ci) => passedSet.has(ci));
      const isActive = idx === activeIdx;
      const symbol = done ? '✓' : isActive ? '●' : '○';
      const cls = done ? 'is-done' : isActive ? 'is-active' : '';
      return `<button type="button" role="tab" class="checkpoint-pill ${cls}" aria-selected="${isActive}" data-checkpoint-idx="${idx}" title="${escapeHtml(cp.title)}">
        <span>Ronda ${idx + 1}/${total}</span>
        <span class="checkpoint-pill-icon" aria-hidden="true">${symbol}</span>
      </button>`;
    })
    .join('');

  const activeCp = checkpoints[activeIdx];
  const activePassed = activeCp.checkIndices.filter((ci) => passedSet.has(ci)).length;
  const activeTotal = activeCp.checkIndices.length;
  const activeDone = activeTotal > 0 && activePassed === activeTotal;

  return `
    <div class="checkpoint-stepper" role="region" aria-label="Rondas do desafio">
      <div class="checkpoint-pills" role="tablist" aria-label="Escolher ronda do desafio">
        ${pills}
      </div>
      <div class="checkpoint-active-card ${activeDone ? 'is-done' : ''}">
        <div class="checkpoint-active-head">
          <strong>Ronda ${activeIdx + 1}/${total}: ${escapeHtml(activeCp.title)}</strong>
          <span class="measured">${activePassed}/${activeTotal} critérios${activeDone ? ' ✓' : ''}</span>
        </div>
        <p class="checkpoint-active-desc">${formatInlineMarkdown(activeCp.description)}</p>
      </div>
    </div>
  `;
}

/** Atalhos da barra de símbolos no telemóvel, de acordo com o motor da bancada. */
export function simbolosRapidos(engine: EngineKind): [string, string][] {
  if (engine === 'sql') {
    return [
      ['SELECT', 'SELECT '],
      ['FROM', 'FROM '],
      ['WHERE', 'WHERE '],
      ['GROUP BY', 'GROUP BY '],
      ['ORDER BY', 'ORDER BY '],
      ['AS', 'AS '],
      ['JOIN', 'JOIN '],
      ['ON', 'ON '],
      ['AND', 'AND '],
      ['OR', 'OR '],
      ['DESC', 'DESC'],
      ['LIMIT', 'LIMIT '],
      ['_', '_'],
      ["'", "'"],
      ['*', '*'],
      ['(', '('],
      [')', ')'],
      [',', ', '],
      ['=', '='],
      ['<', '<'],
      ['>', '>'],
      [';', ';'],
    ];
  }
  if (engine === 'git') {
    return [
      ['git ', 'git '],
      ['status', 'status'],
      ['add .', 'add .'],
      ['commit -m ""', 'commit -m ""'],
      ['log', 'log'],
      ['branch ', 'branch '],
      ['switch ', 'switch '],
      ['-c ', '-c '],
      ['merge ', 'merge '],
      ['"', '"'],
      ['.', '.'],
    ];
  }
  if (engine === 'projeto') return [];
  return [
    ['⇥ Tab', '    '],
    ['⇤ -Tab', '__OUTDENT__'],
    ['_', '_'],
    ["'", "'"],
    ['"', '"'],
    [':', ':'],
    ['(', '('],
    [')', ')'],
    ['[', '['],
    [']', ']'],
    ['{', '{'],
    ['}', '}'],
    ['=', '='],
    ['==', ' == '],
    ['!=', ' != '],
    ['.', '.'],
    [',', ', '],
    ['+', ' + '],
    ['-', ' - '],
    ['*', ' * '],
    ['/', ' / '],
    ['<', '<'],
    ['>', '>'],
    ['#', '# '],
  ];
}

/** Os botões dos símbolos rápidos (sem o contentor). */
export function renderSimbolosButtons(engine: EngineKind): string {
  return simbolosRapidos(engine)
    .map(
      ([texto, valor]) =>
        `<button type="button" class="sym-btn" data-insert="${escapeHtml(valor)}">${escapeHtml(texto)}</button>`,
    )
    .join('');
}

export function renderSimbolosBar(engine: EngineKind): string {
  return `
        <div class="mobile-symbols-bar" aria-label="Símbolos rápidos de código">
          ${renderSimbolosButtons(engine)}
        </div>
  `;
}

export function renderSchemaDrawer(): string {
  const lesson = currentTrackOrNull() ? currentLesson() : null;
  if (lesson?.mission)
    return `<details class="schema-drawer"><summary>Tabelas da missão (${lesson.concepts.length})</summary><ul class="schema-drawer-list">${lesson.concepts.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul></details>`;
  return `
    <details class="schema-drawer">
      <summary>Tabelas e colunas disponíveis (6)</summary>
      <ul class="schema-drawer-list">
        <li><code>vendas</code> (5 078): id, data, cliente_id, produto_id, produto, quantidade, preco</li>
        <li><code>vendas_sazonais</code> (7 031): id, data, cliente_id, produto_id, produto, quantidade, preco</li>
        <li><code>clientes</code> (120): id, nome, cidade</li>
        <li><code>produtos</code> (15): id, nome, categoria, preco_base</li>
        <li><code>vendas_sujas</code> (12): id, data, cliente_id, produto, quantidade, preco</li>
        <li><code>vendas_detalhe</code> (vista, 5 078): id, data, cliente_id, cliente, cidade, produto_id, produto, categoria, quantidade, preco, subtotal</li>
      </ul>
    </details>
  `;
}

/** Descrição do que o aluno tem de fazer no separador ativo da bancada. */
function descricaoDoEnunciado(lesson: Lesson): string {
  return state.wbTab === 'sqlfree'
    ? 'Consola SQLite aberta com todas as tabelas da Mercearia: produtos (15), clientes (120), vendas (5 078) e vendas_sujas (12).'
    : state.wbTab === 'example'
      ? 'Modo Experimenta: altera os valores à vontade e executa para observar o comportamento.'
      : (activePythonChallenge(lesson)?.description ??
        activeSqlChallenge(lesson)?.description ??
        activeGitChallenge(lesson)?.description ??
        'Corre o código abaixo para validar esta etapa.');
}

/** Título e descrição do desafio (seletor de treinos e micro-checkpoints incluídos). */
export function renderEnunciado(lesson: Lesson): string {
  const promptDescription = descricaoDoEnunciado(lesson);
  return `
        <div class="challenge-prompt">
          ${state.wbTab === 'challenge' ? renderPracticeSwitcher(lesson) : ''}
          ${renderCheckpointStepper(lesson)}
          <strong>${
            state.wbTab === 'challenge'
              ? state.practiceIdx > 0
                ? `Treino ${state.practiceIdx}: ${escapeHtml(activePythonChallenge(lesson)?.title ?? activeSqlChallenge(lesson)?.title ?? activeGitChallenge(lesson)?.title ?? '')}`
                : lesson.mission
                  ? 'Investigação autónoma'
                  : 'Enunciado do desafio'
              : state.wbTab === 'example'
                ? 'Laboratório Experimenta'
                : 'Consulta SQL livre'
          }</strong>
          ${lesson.mission && state.wbTab === 'challenge' && state.practiceIdx === 0 ? `<details class="mission-format"><summary>Ver formato da resposta SQL</summary><p>${escapeHtml(promptDescription)}</p></details>` : `<p>${escapeHtml(promptDescription)}</p>`}
        </div>
  `;
}

/** O editor de código (com os ids que os listeners procuram). Existe uma só vez no DOM. */
export function renderEditorShell(editorVal: string, engine: EngineKind): string {
  return `
        <div class="code-editor-shell" id="editor-shell">
          <div class="code-gutter" id="workbench-gutter" aria-hidden="true">${renderLineNumbers(editorVal)}</div>
          <div class="code-stage">
            <pre class="code-highlight-layer" id="workbench-highlight" aria-hidden="true"><code>${highlightCode(editorVal, engine)}</code></pre>
            <label for="workbench-editor" class="visually-hidden">Editor de código interativo</label>
            <textarea
              id="workbench-editor"
              name="code"
              class="code-editor"
              spellcheck="false"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              wrap="off"
            >${escapeHtml(editorVal)}</textarea>
          </div>
        </div>
  `;
}

/** Pistas progressivas em até 3 camadas do desafio guiado. */
export function renderPistas(lesson: Lesson): string {
  if (state.wbTab !== 'challenge' || state.hintLevel <= 0) return '';
  const { items } = getChallengeHints(lesson);
  const visible = items.slice(0, Math.min(state.hintLevel, items.length));
  if (visible.length === 0) return '';
  return `
                  <div class="hints-panel" role="region" aria-label="Pistas progressivas">
                    ${visible
                      .map(
                        (item) => `<div class="hint-card is-step${item.tier}">
                          <strong>${escapeHtml(item.label)}:</strong> ${formatInlineMarkdown(item.text)}
                        </div>`,
                      )
                      .join('')}
                  </div>
                `;
}

/** Botão para pedir a pista seguinte (só no desafio guiado e enquanto houver pistas). */
export function renderNextHintButton(lesson?: Lesson): string {
  if (state.wbTab !== 'challenge') return '';
  const activeLesson = lesson ?? (currentTrackOrNull() ? currentLesson() : null);
  const maxLevel = activeLesson ? getChallengeHints(activeLesson).maxLevel : 2;
  if (state.hintLevel >= maxLevel) return '';
  const label =
    state.hintLevel === 0 ? `Pedir pista (1/${maxLevel})` : `Mais uma pista (${state.hintLevel + 1}/${maxLevel})`;
  return `<button type="button" class="btn" data-action="next-hint">${label}</button>`;
}
