import type { ChallengeCheckpoint, EngineKind } from '../data/types';
import { escapeHtml, formatInlineMarkdown } from './html';

// Painel de resultados da bancada (Python, SQL ou Git).

export type OutputStateKind = 'empty' | 'loading' | 'error' | 'full';
export type OutputErrorCategory = 'syntax_runtime' | 'network' | 'timeout' | 'worker_crash' | 'engine_start';

export function classifyOutputError(errorText?: string): OutputErrorCategory {
  const msg = errorText ?? '';
  // O Python não arrancou (ficheiros de versões diferentes em cache ou browser sem suporte).
  if (/não conseguiu arrancar|carregou o Pyodide/i.test(msg)) {
    return 'engine_start';
  }
  if (/não foi possível carregar|failed to fetch|networkerror|network|offline|http \d{3}|jsdelivr/i.test(msg)) {
    return 'network';
  }
  if (/demorou mais de|sem progresso|timeout/i.test(msg)) {
    return 'timeout';
  }
  if (/falha no web worker|worker/i.test(msg)) {
    return 'worker_crash';
  }
  return 'syntax_runtime';
}

/** Traduz os erros técnicos mais frequentes (Python e SQL) para uma frase calma e clara em português. */
export function translateFriendlyError(errorText: string, engine: EngineKind): string {
  const text = errorText.trim();
  const lineMatch = /line\s+(\d+)/i.exec(text);
  const lineHint = lineMatch ? ` na linha ${lineMatch[1]}` : '';

  // Erros SQL mais comuns (SQLite)
  const noColMatch = /no such column:\s*([^\s,;\n]+)/i.exec(text);
  if (noColMatch) {
    return `O SQL não encontrou a coluna «${noColMatch[1]}» — abre «Tabelas e colunas disponíveis» acima para confirmar o nome exato.`;
  }
  const noTableMatch = /no such table:\s*([^\s,;\n]+)/i.exec(text);
  if (noTableMatch) {
    return `A tabela «${noTableMatch[1]}» não existe nesta base de dados — abre «Tabelas e colunas disponíveis» para ver os nomes certos (ex.: vendas, clientes, produtos).`;
  }
  if (engine === 'sql' && /syntax error/i.test(text)) {
    const nearMatch = /near\s+"([^"]+)"/i.exec(text);
    const nearHint = nearMatch ? ` perto de «${nearMatch[1]}»` : '';
    return `Há um pequeno deslize de escrita na consulta SQL${nearHint} — verifica vírgulas, aspas e a ordem SELECT / FROM / WHERE.`;
  }

  // Erros Python mais comuns
  if (/IndentationError|TabError/i.test(text)) {
    return `Os espaços no início da linha${lineHint} (indentação) não batem certo — usa sempre 4 espaços dentro de blocos como if, for ou def.`;
  }
  if (/SyntaxError/i.test(text)) {
    if (/unterminated string|EOL while scanning string/i.test(text)) {
      return `Falta fechar umas aspas no texto${lineHint} — verifica onde abriste ' ou ".`;
    }
    if (/expected ':'/i.test(text)) {
      return `Falta um dois-pontos (:) no fim da linha${lineHint} (por exemplo em if, for ou def).`;
    }
    if (/was never closed|unexpected EOF/i.test(text)) {
      return `Falta fechar um parêntese, chaveta ou parêntese reto${lineHint} — confirma se todos os pares abertos fecham.`;
    }
    return `Há um pequeno deslize de escrita (sintaxe)${lineHint} — verifica parênteses, aspas, vírgulas ou dois-pontos (:).`;
  }
  const nameMatch = /NameError:\s*name\s+['"]([^'"]+)['"]\s+is not defined/i.exec(text);
  if (nameMatch) {
    return `O Python não reconheceu o nome «${nameMatch[1]}» — verifica maiúsculas, acentos ou se falta declarar antes.`;
  }
  if (/NameError/i.test(text)) {
    return 'O Python não reconheceu um nome usado no código — verifica maiúsculas ou se falta declarar antes.';
  }
  if (/ZeroDivisionError/i.test(text)) {
    return 'O código tentou dividir por zero — confirma se o valor no denominador pode estar vazio ou igual a 0.';
  }
  const keyMatch = /KeyError:\s*['"]?([^'"\n]+)['"]?/i.exec(text);
  if (keyMatch) {
    return `Não existe a chave ou coluna «${keyMatch[1].trim()}» — confirma o nome exato (maiúsculas e sublinhados) na tabela ou dicionário.`;
  }
  if (/KeyError/i.test(text)) {
    return 'A chave ou coluna pedida não existe — confirma o nome exato na tabela ou dicionário.';
  }
  const attrMatch = /AttributeError:.*has no attribute\s+['"]([^'"]+)['"]/i.exec(text);
  if (attrMatch) {
    return `Este valor não tem o método ou atributo «${attrMatch[1]}» — confirma o tipo da variável (ou se ainda está como None).`;
  }
  if (/AttributeError/i.test(text)) {
    return 'Este objeto não tem o método ou atributo pedido — confirma o nome do método e o tipo da variável.';
  }
  if (/IndexError/i.test(text)) {
    return 'Tentaste aceder a uma posição que não existe na lista ou tabela — lembra-te de que em Python a contagem começa em 0.';
  }
  if (/TypeError/i.test(text)) {
    if (/'NoneType' object/i.test(text)) {
      return 'Uma variável ainda está vazia (None) onde o código esperava um valor — confirma se já a preencheste antes.';
    }
    if (/can only concatenate str|unsupported operand type/i.test(text)) {
      return 'Tentaste juntar ou calcular tipos incompatíveis (ex.: texto com número) — verifica se precisas de int(), float() ou str().';
    }
    if (/positional argument/i.test(text)) {
      return 'A função recebeu um número diferente de argumentos do esperado — confirma o que passaste dentro dos parênteses.';
    }
    return 'O tipo de dados não encaixa nesta operação (por exemplo, texto em vez de número) — verifica o tipo de cada variável.';
  }
  if (/ValueError/i.test(text)) {
    return 'Um valor tem um formato inesperado para esta operação (ex.: texto com vírgula ao converter para float) — confirma o formato dos dados.';
  }
  if (/FileNotFoundError/i.test(text)) {
    return 'O ficheiro pedido não foi encontrado — confirma o caminho exato entre aspas (ex.: "dados/vendas.csv").';
  }

  return 'A execução parou antes do fim — abre os detalhes técnicos abaixo ou pede uma pista para desbloquear passo a passo.';
}

export interface OutputViewModel {
  kind: OutputStateKind;
  statusMessage?: string;
  elapsedMs?: number;
  stdout?: string;
  table?: { columns: string[]; rows: (string | number | null)[][]; totalRows?: number; truncated?: boolean };
  checks?: { label: string; passed: boolean; actual?: string; hint?: string }[];
  bannerOk?: boolean;
  bannerText?: string;
  errorText?: string;
  errorCategory?: OutputErrorCategory;
  /** Gráficos matplotlib em PNG (base64). */
  images?: string[];
  /** Insight de negócio da Mercearia mostrado quando todos os critérios passam. */
  successInsight?: string;
}

export interface OutputRegionOptions {
  hideStopButton?: boolean;
  successInsight?: string;
  checkpoints?: ChallengeCheckpoint[];
  activeCheckpointIdx?: number;
}

function isTabularStdout(stdout: string): boolean {
  const lines = stdout.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) return false;
  return lines.filter((l) => /\s{2,}/.test(l.trim()) || l.includes('|')).length >= 2;
}

function renderCheckpointVictoryStrip(
  checkpoints: ChallengeCheckpoint[],
  checks: NonNullable<OutputViewModel['checks']>,
  activeIdx: number,
): string {
  const total = checkpoints.length;
  const items = checkpoints
    .map((cp, idx) => {
      const done = cp.checkIndices.length > 0 && cp.checkIndices.every((ci) => checks[ci]?.passed === true);
      const isCurrent = idx === activeIdx;
      const symbol = done ? '✓' : isCurrent ? '●' : '○';
      const cls = done ? 'is-done' : isCurrent ? 'is-active' : '';
      return `<span class="output-checkpoint-chip ${cls}">Ronda ${idx + 1}/${total} ${symbol}</span>`;
    })
    .join('');
  return `<div class="output-checkpoint-strip" aria-label="Progresso por ronda">${items}</div>`;
}

function renderChecksProgress(checks: NonNullable<OutputViewModel['checks']>): string {
  const total = checks.length;
  if (total <= 1) return '';
  const passed = checks.filter((c) => c.passed).length;
  if (passed >= total) return '';
  const pct = Math.round((passed / total) * 100);
  const label =
    passed > 0
      ? `${passed}/${total} critérios ✓ — quase lá!`
      : `0/${total} critérios ✓ — começa pelo primeiro ponto abaixo`;
  return `
    <div class="checks-progress" role="progressbar" aria-valuenow="${passed}" aria-valuemin="0" aria-valuemax="${total}" aria-label="Critérios cumpridos">
      <div class="checks-progress-head">
        <span class="checks-progress-label">${escapeHtml(label)}</span>
        <span class="measured">${pct}%</span>
      </div>
      <div class="checks-progress-track">
        <div class="checks-progress-fill" style="width: ${pct}%"></div>
      </div>
    </div>
  `;
}

export function renderOutputRegion(out: OutputViewModel, engine: EngineKind, opts: OutputRegionOptions = {}): string {
  const engineName =
    engine === 'sql'
      ? 'SQLite WebAssembly'
      : engine === 'git'
        ? 'Simulador Git'
        : engine === 'projeto'
          ? 'Projeto'
          : 'Python 3.14 (Pyodide)';

  if (out.kind === 'loading') {
    return `
      <div class="output-panel" role="status" aria-live="polite">
        <div class="output-header">
          <span class="status-chip">${escapeHtml(engineName)}</span>
          <div class="output-header-actions">
            <span class="measured">${escapeHtml(out.statusMessage ?? 'A executar…')}</span>
            ${
              !opts.hideStopButton && (engine === 'python' || engine === 'sql')
                ? '<button type="button" class="btn btn-danger-outline" data-action="stop-code">Parar execução</button>'
                : ''
            }
          </div>
        </div>
        <div class="skeleton-stack">
          <div class="skeleton-bar"></div>
          <div class="skeleton-bar"></div>
          <div class="skeleton-bar"></div>
        </div>
      </div>
    `;
  }

  if (out.kind === 'empty') {
    return `
      <div class="output-panel">
        <div class="output-header">
          <span class="status-chip">${escapeHtml(engineName)}</span>
          <span class="measured">Pronto a executar</span>
        </div>
        <div class="empty-state">
          <p>O resultado das tuas queries SQL, código Python/Pandas ou comandos Git aparece aqui assim que correres o código acima.</p>
        </div>
      </div>
    `;
  }

  if (out.kind === 'error') {
    const rawError = out.errorText ?? 'Não foi possível concluir a execução.';
    const category = out.errorCategory ?? classifyOutputError(out.errorText);
    const isTransient = category !== 'syntax_runtime';

    if (isTransient) {
      const helperText =
        category === 'network'
          ? 'Falha de ligação ao descarregar recursos. Verifica a internet ou dados móveis e tenta novamente.'
          : category === 'timeout'
            ? 'A operação excedeu o tempo limite. Verifica se há ciclos infinitos ou ligação lenta e tenta novamente.'
            : category === 'engine_start'
              ? 'O teu código fica guardado. Recarregar a página vai buscar outra vez o Python da bancada.'
              : 'O motor de execução reiniciou devido a um erro inesperado. Podes tentar novamente.';
      return `
        <div class="output-panel" role="alert">
          <div class="output-header">
            <span class="status-chip is-bad">${category === 'engine_start' ? 'O Python não arrancou' : 'Falha de ligação ou execução'}</span>
            ${out.elapsedMs !== undefined ? `<span class="measured">${out.elapsedMs} ms</span>` : ''}
          </div>
          <div class="error-state">
            <p>${escapeHtml(rawError)}</p>
            <p class="helper-slot">${helperText}</p>
            <div>
              ${
                category === 'engine_start'
                  ? '<button type="button" class="btn btn-primary" data-action="reload-page">Recarregar a página</button>'
                  : '<button type="button" class="btn btn-primary" data-action="run-code">Tentar novamente</button>'
              }
            </div>
          </div>
        </div>
      `;
    }

    const friendly = translateFriendlyError(rawError, engine);
    return `
      <div class="output-panel" role="alert">
        <div class="output-header">
          <span class="status-chip is-bad">Vamos ajustar o código</span>
          ${out.elapsedMs !== undefined ? `<span class="measured">${out.elapsedMs} ms</span>` : ''}
        </div>
        <div class="error-state error-state--empathetic">
          <p class="error-friendly">${escapeHtml(friendly)}</p>
          <div class="error-recovery-actions">
            <button type="button" class="btn" data-action="show-hint">💡 Pedir pista</button>
            <button type="button" class="btn" data-action="load-example">📖 Ver exemplo</button>
          </div>
          <details class="error-details">
            <summary>Ver detalhes técnicos</summary>
            <pre class="error-traceback">${escapeHtml(rawError)}</pre>
          </details>
        </div>
      </div>
    `;
  }

  const insight = out.bannerOk === true ? (out.successInsight ?? opts.successInsight) : undefined;
  const checkpoints = opts.checkpoints;
  const activeCheckpointIdx = opts.activeCheckpointIdx ?? 0;

  return `
    <div class="output-panel" aria-live="polite">
      <div class="output-header">
        <span class="status-chip ${out.bannerOk === true ? 'is-ok' : out.bannerOk === false ? 'is-person' : ''}">
          ${out.bannerText ? escapeHtml(out.bannerText) : escapeHtml(`${engineName} executado`)}
        </span>
        ${out.elapsedMs !== undefined ? `<span class="measured">${out.elapsedMs} ms</span>` : ''}
      </div>

      ${
        insight
          ? `<div class="success-insight-card" role="status">
               <span class="success-insight-badge">✨ Insight da Mercearia</span>
               <p>${formatInlineMarkdown(insight)}</p>
             </div>`
          : ''
      }

      ${out.stdout ? `<pre class="output-stdout${isTabularStdout(out.stdout) ? ' output-stdout--tabular' : ''}">${escapeHtml(out.stdout)}</pre>` : ''}

      ${(out.images ?? [])
        .filter((png) => /^[A-Za-z0-9+/=]+$/.test(png))
        .map(
          (png, i) =>
            `<figure class="output-figure"><img src="data:image/png;base64,${png}" alt="Gráfico ${i + 1} desenhado pelo teu código" /></figure>`,
        )
        .join('')}

      ${
        out.table && out.table.columns.length > 0
          ? `
        <div class="table-scroll" tabindex="0">
          <table class="data-table">
            <caption class="visually-hidden">Resultados da execução SQL ou Python/Pandas</caption>
            <thead>
              <tr>${out.table.columns.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${
                out.table.rows.length === 0
                  ? `<tr><td colspan="${out.table.columns.length}">0 linhas devolvidas pela consulta.</td></tr>`
                  : out.table.rows
                      .slice(0, 25)
                      .map(
                        (row) =>
                          `<tr>${row
                            .map((cell) => {
                              const isNum =
                                typeof cell === 'number' || (typeof cell === 'string' && /^-?\d+(\.\d+)?$/.test(cell));
                              return `<td class="${isNum ? 'mono-cell' : ''}">${cell === null ? 'NULL' : escapeHtml(String(cell))}</td>`;
                            })
                            .join('')}</tr>`,
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
        ${
          out.table.rows.length > 25 || out.table.truncated
            ? `<p class="helper-slot">A mostrar ${Math.min(25, out.table.rows.length)} de ${out.table.totalRows ?? out.table.rows.length} linhas${out.table.truncated ? ' (transferência limitada a 500)' : ''}.</p>`
            : ''
        }
      `
          : ''
      }

      ${
        out.checks && out.checks.length > 0
          ? `
        ${checkpoints && checkpoints.length > 0 ? renderCheckpointVictoryStrip(checkpoints, out.checks, activeCheckpointIdx) : ''}
        ${renderChecksProgress(out.checks)}
        <ul class="check-list">
          ${out.checks
            .map(
              (c) => `
            <li class="check-row ${c.passed ? 'pass' : 'fail'}">
              <strong class="measured">${c.passed ? '[certo]' : '[rever]'}</strong>
              <span>${escapeHtml(c.label)}</span>
              ${!c.passed && c.actual !== undefined ? `<span class="measured">(obtido: ${escapeHtml(c.actual)})</span>` : ''}
              ${!c.passed && c.hint ? `<span>Dica: ${escapeHtml(c.hint)}</span>` : ''}
            </li>
          `,
            )
            .join('')}
        </ul>
      `
          : ''
      }
    </div>
  `;
}
