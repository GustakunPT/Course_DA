import type { Lesson, ProjectKit, ProjectMicroStep } from '../data/types';
import { escapeHtml } from './html';

export const ESTADO_PROJETO = 'Feito por ti, não corrigido';

const LINK_GITHUB = /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/;

export interface PitchTimerSnapshot {
  lessonId: string;
  totalSeconds: number;
  elapsedSeconds: number;
  running: boolean;
  finished: boolean;
}

export interface ProjectPanelOptions {
  selectedKitIdx?: number | null;
  copiedKitIdx?: number | null;
  microStepDone?: Set<string>;
  pitchTimer?: PitchTimerSnapshot | null;
}

export interface PitchPhase {
  label: string;
  startSec: number;
  timeText: string;
}

export function chaveLista(lessonId: string, n: number): string {
  return `${lessonId}#lista:${n}`;
}

export function linkGithubValido(url: string): boolean {
  return LINK_GITHUB.test(url.trim());
}

export function etapaProjetoCompleta(lesson: Lesson, feitos: Set<string>, link: string | undefined): boolean {
  const spec = lesson.projectSpec;
  if (!spec) return false;
  const listaFeita = spec.lista.every((_, n) => feitos.has(chaveLista(lesson.id, n)));
  if (!listaFeita) return false;
  return spec.pedirLinkGithub ? linkGithubValido(link ?? '') : true;
}

/** Mensagem por baixo do campo do link; a app atualiza-a sem redesenhar o campo (não perde o foco). */
export function mensagemLink(link: string): { texto: string; classe: '' | 'ok' | 'erro' } {
  if (linkGithubValido(link)) return { texto: 'Formato do link certo', classe: 'ok' };
  return {
    texto: 'O link deve ser https://github.com/utilizador/repositório',
    classe: link.trim() !== '' ? 'erro' : '',
  };
}

/** Formata um Kit Pronto em Markdown copiável para o README ou notas do aluno. */
export function formatKitPlanMarkdown(kit: ProjectKit): string {
  return [
    `# Projeto Final — ${kit.title}`,
    `- Pergunta de negócio: ${kit.question}`,
    `- Fonte dos dados: ${kit.source}`,
    `- Licença: ${kit.license}`,
    `- Porque funciona bem: ${kit.why}`,
  ].join('\n');
}

export function formatClockSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/** Os 4 tempos guia do treino de pitch (exatos para 120s e proporcionais para outras durações). */
export function getPitchPhases(totalSeconds: number): PitchPhase[] {
  const safeTotal = Math.max(10, Math.round(totalSeconds));
  const base: [string, number][] = [
    ['Problema', 0],
    ['Dados', 25],
    ['Descoberta', 75],
    ['Decisão', 105],
  ];
  return base.map(([label, baseSec]) => {
    const startSec = safeTotal === 120 ? baseSec : Math.round((baseSec / 120) * safeTotal);
    return { label, startSec, timeText: formatClockSeconds(startSec) };
  });
}

function pitchButtonLabel(totalSeconds: number): string {
  if (totalSeconds % 60 === 0) return `${totalSeconds / 60} min`;
  return `${totalSeconds} s`;
}

/** Conteúdo interno do cartão de treino de pitch (atualizado in-place a cada segundo sem redesenhar a página). */
export function renderPitchTimerInner(totalSeconds: number, snap: PitchTimerSnapshot | null): string {
  const safeTotal = Math.max(10, Math.round(totalSeconds));
  const elapsed = snap ? Math.min(safeTotal, Math.max(0, snap.elapsedSeconds)) : 0;
  const running = snap?.running ?? false;
  const finished = snap?.finished ?? false;
  const started = running || elapsed > 0 || finished;
  const pct = Math.min(100, Math.round((elapsed / safeTotal) * 100));
  const phases = getPitchPhases(safeTotal);

  let activePhaseIdx = -1;
  if (started) {
    for (let i = 0; i < phases.length; i++) {
      if (elapsed >= phases[i].startSec) activePhaseIdx = i;
    }
  }

  const phasesHtml = phases
    .map((phase, idx) => {
      const nextStart = phases[idx + 1]?.startSec ?? safeTotal;
      const isDone = finished || (started && elapsed >= nextStart);
      const isActive = !finished && running && idx === activePhaseIdx;
      const cls = isDone ? 'is-done' : isActive ? 'is-active' : '';
      return `<li class="projeto-pitch-phase ${cls}">
        <span class="measured">${escapeHtml(phase.timeText)}</span>
        <span>${escapeHtml(phase.label)}</span>
      </li>`;
    })
    .join('');

  const actionsHtml = !started
    ? `<button type="button" class="btn btn-primary" data-pitch-action="start">▶ Treinar pitch (${escapeHtml(pitchButtonLabel(safeTotal))})</button>`
    : running
      ? `<button type="button" class="btn" data-pitch-action="pause">⏸ Pausar</button>
         <button type="button" class="btn" data-pitch-action="reset">↺ Reiniciar</button>`
      : finished
        ? `<button type="button" class="btn btn-primary" data-pitch-action="start">↺ Treinar outra vez</button>
           <button type="button" class="btn" data-pitch-action="reset">Fechar contagem</button>`
        : `<button type="button" class="btn btn-primary" data-pitch-action="start">▶ Retomar</button>
           <button type="button" class="btn" data-pitch-action="reset">↺ Reiniciar</button>`;

  return `
    <div class="projeto-pitch-head">
      <div>
        <h4>Treino de Pitch (opcional)</h4>
        <p class="projeto-pitch-sub">100% opcional — só arranca quando clicares. Usa os 4 marcos abaixo como guião.</p>
      </div>
      <span class="status-chip ${finished ? 'is-ok' : running ? 'is-person' : ''} measured" data-pitch-clock>
        ${escapeHtml(formatClockSeconds(elapsed))} / ${escapeHtml(formatClockSeconds(safeTotal))}
      </span>
    </div>
    <ol class="projeto-pitch-phases" aria-label="Guião dos 4 tempos do pitch">
      ${phasesHtml}
    </ol>
    ${
      started
        ? `<div class="projeto-pitch-bar" role="progressbar" aria-valuenow="${elapsed}" aria-valuemin="0" aria-valuemax="${safeTotal}" aria-label="Progresso do treino de pitch">
             <div class="projeto-pitch-fill" style="width: ${pct}%"></div>
           </div>`
        : ''
    }
    ${finished ? '<p class="projeto-pitch-done" role="status">Tempo concluído! Excelente treino — podes ajustar o ritmo e repetir quando quiseres.</p>' : ''}
    <div class="projeto-pitch-actions">
      ${actionsHtml}
    </div>
  `;
}

function renderKitsSection(kits: ProjectKit[], selectedIdx: number | null, copiedIdx: number | null): string {
  const cards = kits
    .map((kit, idx) => {
      const isSelected = selectedIdx === idx;
      const justCopied = copiedIdx === idx;
      const btnText = isSelected
        ? justCopied
          ? '✓ Kit escolhido e plano copiado!'
          : '✓ Kit escolhido · Copiar plano'
        : 'Escolher kit e copiar plano';
      return `
        <article class="projeto-kit-card ${isSelected ? 'is-selected' : ''}">
          <div class="projeto-kit-head">
            <h4>${escapeHtml(kit.title)}</h4>
            <span class="badge-chip">${escapeHtml(kit.license)}</span>
          </div>
          <p class="projeto-kit-question"><strong>Pergunta:</strong> ${escapeHtml(kit.question)}</p>
          <p class="projeto-kit-meta"><strong>Fonte:</strong> ${escapeHtml(kit.source)}</p>
          <p class="projeto-kit-why">${escapeHtml(kit.why)}</p>
          <div class="projeto-kit-actions">
            <button type="button" class="btn ${isSelected ? 'btn-primary' : ''} projeto-kit-btn" data-project-kit-idx="${idx}" aria-pressed="${isSelected}">
              ${escapeHtml(btnText)}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  const selectedKit = selectedIdx !== null ? kits[selectedIdx] : undefined;
  const planPreview = selectedKit
    ? `<div class="projeto-kit-selected-plan" role="status">
         <div class="projeto-kit-plan-head">
           <strong>Plano do teu kit (${escapeHtml(selectedKit.title)})</strong>
           <span class="measured">${copiedIdx === selectedIdx ? 'Copiado para a área de transferência ✓' : 'Pronto a colar no teu README.md'}</span>
         </div>
         <pre class="projeto-kit-plan-code">${escapeHtml(formatKitPlanMarkdown(selectedKit))}</pre>
       </div>`
    : '';

  return `
    <div class="projeto-kits" role="region" aria-label="Kits prontos em 60 segundos">
      <h3>Escolhe um Kit Pronto em 60 segundos</h3>
      <p class="projeto-kits-intro">Para desbloquear sem perder horas a procurar: escolhe um dos kits abaixo e copia o plano pronto em 1 clique.</p>
      <div class="projeto-kits-grid">${cards}</div>
      ${planPreview}
    </div>
  `;
}

function renderMicroStepsSection(
  lessonId: string,
  microSteps: ProjectMicroStep[],
  useListaKeys: boolean,
  feitos: Set<string>,
  microDone: Set<string>,
): string {
  let globalListaIdx = 0;
  const cards = microSteps
    .map((step, blockIdx) => {
      const itemsHtml: string[] = [];
      let doneCount = 0;

      for (let itemIdx = 0; itemIdx < step.items.length; itemIdx++) {
        const text = step.items[itemIdx];
        if (useListaKeys) {
          const idx = globalListaIdx++;
          const checked = feitos.has(chaveLista(lessonId, idx));
          if (checked) doneCount++;
          itemsHtml.push(
            `<li><label><input type="checkbox" data-lista-item="${idx}" data-sprint-block="${blockIdx}"${checked ? ' checked' : ''}> <span>${escapeHtml(text)}</span></label></li>`,
          );
        } else {
          const key = `${blockIdx}:${itemIdx}`;
          const checked = microDone.has(key);
          if (checked) doneCount++;
          itemsHtml.push(
            `<li><label><input type="checkbox" data-micro-item="${escapeHtml(key)}" data-sprint-block="${blockIdx}"${checked ? ' checked' : ''}> <span>${escapeHtml(text)}</span></label></li>`,
          );
        }
      }

      const total = step.items.length;
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
      const allDone = total > 0 && doneCount === total;

      return `
        <div class="projeto-sprint-card ${allDone ? 'is-done' : ''}" data-sprint-card="${blockIdx}">
          <div class="projeto-sprint-head">
            <h4>${escapeHtml(step.title)}</h4>
            <div class="projeto-sprint-meta">
              <span class="badge-chip measured">~${step.minutes} min</span>
              <span class="measured projeto-sprint-count" data-sprint-count="${blockIdx}">${doneCount}/${total}${allDone ? ' ✓' : ''}</span>
            </div>
          </div>
          <div class="projeto-sprint-bar" role="progressbar" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${escapeHtml(step.title)}" data-sprint-progressbar="${blockIdx}">
            <div class="projeto-sprint-fill" data-sprint-fill="${blockIdx}" style="width: ${pct}%"></div>
          </div>
          <ul class="projeto-lista">${itemsHtml.join('')}</ul>
        </div>
      `;
    })
    .join('');

  return `
    <div class="projeto-sprints" role="region" aria-label="Mini-sprints da etapa">
      <h3>${useListaKeys ? 'Lista de verificação em mini-sprints' : 'Plano em mini-sprints'}</h3>
      <div class="projeto-sprints-list">${cards}</div>
    </div>
  `;
}

export function renderPainelProjeto(
  lesson: Lesson,
  feitos: Set<string>,
  link: string,
  concluida: boolean,
  opts: ProjectPanelOptions = {},
): string {
  const spec = lesson.projectSpec;
  if (!spec) return '';

  const entregaveis = spec.entregaveis.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
  const grelha = spec.grelha
    .map(
      (l) =>
        `<tr><th scope="row">${escapeHtml(l.criterio)}</th><td>${escapeHtml(l.bom)}</td><td>${escapeHtml(l.aMelhorar)}</td></tr>`,
    )
    .join('');

  const kitsHtml =
    spec.kits && spec.kits.length > 0
      ? renderKitsSection(spec.kits, opts.selectedKitIdx ?? null, opts.copiedKitIdx ?? null)
      : '';

  const hasMicroSteps = Boolean(spec.microSteps && spec.microSteps.length > 0);
  const totalMicroItems = hasMicroSteps ? spec.microSteps!.reduce((acc, step) => acc + step.items.length, 0) : 0;
  const microStepsCoverLista = hasMicroSteps && totalMicroItems === spec.lista.length;

  const microStepsHtml = hasMicroSteps
    ? renderMicroStepsSection(
        lesson.id,
        spec.microSteps!,
        microStepsCoverLista,
        feitos,
        opts.microStepDone ?? new Set<string>(),
      )
    : '';

  const flatListaHtml = microStepsCoverLista
    ? ''
    : `<h3>Lista de verificação</h3>
  <ul class="projeto-lista">${spec.lista
    .map((item, n) => {
      const marcado = feitos.has(chaveLista(lesson.id, n)) ? ' checked' : '';
      return `<li><label><input type="checkbox" data-lista-item="${n}"${marcado}> <span>${escapeHtml(item)}</span></label></li>`;
    })
    .join('')}</ul>`;

  const pitchHtml =
    spec.pitchSeconds && spec.pitchSeconds > 0
      ? `<div class="projeto-pitch-card" data-pitch-total="${spec.pitchSeconds}">${renderPitchTimerInner(spec.pitchSeconds, opts.pitchTimer ?? null)}</div>`
      : '';

  let linkHtml = '';
  if (spec.pedirLinkGithub) {
    const { texto, classe } = mensagemLink(link);
    linkHtml = `<div class="projeto-link">
  <label for="projeto-link-github">Link do teu repositório no GitHub</label>
  <input type="text" inputmode="url" id="projeto-link-github" data-link-github value="${escapeHtml(link)}" placeholder="https://github.com/utilizador/repositório" autocomplete="off" autocapitalize="off" spellcheck="false">
  <p class="projeto-link-msg ${classe}" data-link-msg aria-live="polite">${texto}</p>
</div>`;
  }

  return `<section class="projeto-painel">
  <p class="projeto-aviso">Esta etapa faz-se no teu computador. A app não vê os teus ficheiros: as marcas são um compromisso teu.</p>
  <p class="projeto-estado">${escapeHtml(concluida ? ESTADO_PROJETO : 'Por fazer: marca cada ponto quando o tiveres feito.')}</p>
  ${kitsHtml}
  ${pitchHtml}
  <h3>O que deves entregar</h3>
  <ul class="projeto-entregaveis">${entregaveis}</ul>
  ${microStepsHtml}
  ${flatListaHtml}
  <h3>Grelha de autoavaliação</h3>
  <div class="table-scroll" tabindex="0">
    <table class="projeto-grelha">
      <thead><tr><th scope="col">Critério</th><th scope="col">Bom</th><th scope="col">A melhorar</th></tr></thead>
      <tbody>${grelha}</tbody>
    </table>
  </div>
  ${linkHtml}
</section>`;
}
