import { cheatsheets } from '../data/cheatsheetsData';
import { escapeHtml, formatInlineMarkdown } from './html';

export function renderCheatsheetHtml(query: string, categoryFilter: string): string {
  const categories = [
    'Todas',
    'Python',
    'SQL',
    'Pandas',
    'NumPy & Gráficos',
    'Estatística',
    'Git',
    'BI & DAX',
    'Excel',
  ];
  const q = query.trim().toLowerCase();

  const filtered = cheatsheets.filter((item) => {
    if (categoryFilter !== 'Todas' && item.category !== categoryFilter) return false;
    if (!q) return true;
    return (
      item.topic.toLowerCase().includes(q) ||
      item.syntax.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.whenToUse?.toLowerCase().includes(q) ?? false) ||
      (item.gotcha?.toLowerCase().includes(q) ?? false)
    );
  });

  return `
    <section class="seam-panels">
      <div class="seam-panel">
        <div class="workbench-toolbar">
          <div>
            <h1>Referência rápida de sintaxe para Analistas de Dados</h1>
            <p class="lesson-lede">Consulta de 5 segundos entre Python, SQL, Pandas, Git, DAX e Excel: sintaxe, quando usar e armadilha a evitar.</p>
          </div>
          <div class="filter-bar">
            <label for="ref-search" class="visually-hidden">Pesquisar sintaxe ou comando</label>
            <input
              id="ref-search"
              name="pesquisa"
              type="search"
              autocomplete="off"
              class="input-field"
              placeholder="Pesquisar comando (ex.: JOIN, groupby, PROCX, git)…"
              value="${escapeHtml(query)}"
            />
            <label for="ref-cat" class="visually-hidden">Filtrar ferramenta</label>
            <select id="ref-cat" name="ferramenta" class="select-field">
              ${categories
                .map(
                  (c) =>
                    `<option value="${escapeHtml(c)}" ${categoryFilter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`,
                )
                .join('')}
            </select>
          </div>
        </div>
      </div>
    </section>

    ${
      filtered.length === 0
        ? `
      <section class="seam-panels">
        <div class="seam-panel empty-state">
          <h2>Nenhum cartão de referência encontrado</h2>
          <p>Não encontrámos comandos para esse termo na ferramenta selecionada.</p>
          <div>
            <button type="button" class="btn btn-primary" data-action="clear-ref-search">Mostrar toda a referência</button>
          </div>
        </div>
      </section>
    `
        : `
      <section class="seam-panels">
        <div class="seam-panel">
          <div class="table-scroll" tabindex="0">
            <table class="data-table">
              <caption class="visually-hidden">Folha de referência rápida W3Schools de Python, SQL, Pandas, Git, BI e Excel</caption>
              <thead>
                <tr>
                  <th scope="col">Ferramenta</th>
                  <th scope="col">Tarefa</th>
                  <th scope="col">Sintaxe de referência</th>
                  <th scope="col">Explicação rápida (5 s)</th>
                  <th scope="col">Ação</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((entry, idx) => {
                    const globalIdx = cheatsheets.indexOf(entry);
                    const isMultiline = entry.syntax.includes('\n');
                    const syntaxHtml = isMultiline
                      ? `<pre class="ref-code-snippet"><code>${escapeHtml(entry.syntax)}</code></pre>`
                      : `<code>${escapeHtml(entry.syntax)}</code>`;
                    const fallbackBadge = entry.category === 'BI & DAX' ? 'Power BI' : entry.category;
                    return `
                      <tr>
                        <td><span class="status-chip">${escapeHtml(entry.category)}</span></td>
                        <td><strong>${escapeHtml(entry.topic)}</strong></td>
                        <td class="mono-cell">${syntaxHtml}</td>
                        <td>
                          <div class="ref-desc-stack">
                            <p class="ref-desc-main">${formatInlineMarkdown(entry.description)}</p>
                            ${entry.whenToUse ? `<p class="ref-meta is-when"><strong>Quando usar:</strong> ${formatInlineMarkdown(entry.whenToUse)}</p>` : ''}
                            ${entry.gotcha ? `<p class="ref-meta is-gotcha"><strong>Armadilha:</strong> ${formatInlineMarkdown(entry.gotcha)}</p>` : ''}
                          </div>
                        </td>
                        <td>
                          ${
                            entry.tryEngine && entry.trySnippet
                              ? `<button type="button" class="btn" data-try-ref="${globalIdx}" id="try-ref-${idx}">Testar na bancada</button>`
                              : `<span class="measured">${escapeHtml(fallbackBadge)}</span>`
                          }
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `
    }
  `;
}
