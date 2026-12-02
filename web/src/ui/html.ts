// Utilitários de HTML partilhados por todas as vistas.

/** Escapa texto para poder ser inserido com segurança dentro de HTML ou de atributos. */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Mini-Markdown seguro: escapa HTML primeiro e converte apenas `código` e **negrito**.
 * Protege `**` dentro de código inline usando marcadores `&C<n>;` (impossíveis de colidir após escapeHtml).
 */
export function formatInlineMarkdown(text: string): string {
  const safe = escapeHtml(text);
  const codeSlots: string[] = [];
  const withPlaceholders = safe.replace(/`([^`\n]+)`/g, (_match, code: string) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code>${code}</code>`);
    return `&C${idx};`;
  });
  const withBold = withPlaceholders.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  return withBold.replace(/&C(\d+);/g, (_match, idx: string) => codeSlots[Number(idx)] ?? '');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
