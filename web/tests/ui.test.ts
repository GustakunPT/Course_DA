import { describe, expect, it } from 'vitest';
import { escapeHtml, formatInlineMarkdown } from '../src/ui/html';
import { classifyOutputError, renderOutputRegion, translateFriendlyError } from '../src/ui/outputView';

describe('escapeHtml', () => {
  it('neutraliza HTML e aspas', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')">&`)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;',
    );
  });
});

describe('formatInlineMarkdown', () => {
  it('escapa HTML malicioso antes de converter código inline e negrito', () => {
    const html = formatInlineMarkdown('<script>alert(1)</script> usa `SELECT *` com **calma**');
    expect(html).toBe('&lt;script&gt;alert(1)&lt;/script&gt; usa <code>SELECT *</code> com <strong>calma</strong>');
    expect(html).not.toContain('<script>');
  });

  it('preserva ** dentro de código inline sem transformar em <strong>', () => {
    const html = formatInlineMarkdown('Potência: `2 ** 3` e `a **b** c` com **destaque**');
    expect(html).toBe('Potência: <code>2 ** 3</code> e <code>a **b** c</code> com <strong>destaque</strong>');
  });
});

describe('translateFriendlyError', () => {
  it('traduz NameError, SyntaxError e KeyError de Python para português claro', () => {
    const nameErr = translateFriendlyError("NameError: name 'vendas' is not defined", 'python');
    expect(nameErr).toContain('não reconheceu o nome «vendas»');

    const syntaxColon = translateFriendlyError("SyntaxError: expected ':' (line 4)", 'python');
    expect(syntaxColon).toContain('dois-pontos (:)');
    expect(syntaxColon).toContain('na linha 4');

    const syntaxStr = translateFriendlyError('SyntaxError: unterminated string literal (line 2)', 'python');
    expect(syntaxStr).toContain('aspas');
    expect(syntaxStr).toContain('na linha 2');

    const syntaxGen = translateFriendlyError('SyntaxError: invalid syntax (line 7)', 'python');
    expect(syntaxGen).toContain('sintaxe');
    expect(syntaxGen).toContain('na linha 7');

    const keyErr = translateFriendlyError("KeyError: 'faturacao'", 'python');
    expect(keyErr).toContain('chave ou coluna «faturacao»');
  });

  it('traduz erros SQL comuns como no such column, no such table e syntax error', () => {
    const noCol = translateFriendlyError('no such column: preco_unitario', 'sql');
    expect(noCol).toContain('coluna «preco_unitario»');
    expect(noCol).toContain('Tabelas e colunas disponíveis');

    const noTable = translateFriendlyError('no such table: encomendas', 'sql');
    expect(noTable).toContain('tabela «encomendas»');

    const sqlSyntax = translateFriendlyError('near "FORM": syntax error', 'sql');
    expect(sqlSyntax).toContain('perto de «FORM»');
  });

  it('devolve fallback empático para erros não mapeados', () => {
    const fallback = translateFriendlyError('RuntimeError: algo inesperado', 'python');
    expect(fallback).toContain('abre os detalhes técnicos abaixo');
  });
});

describe('renderOutputRegion', () => {
  it('escapa o texto de uma consulta antes de o mostrar', () => {
    const html = renderOutputRegion(
      { kind: 'full', table: { columns: ['<b>nome</b>'], rows: [['<script>x</script>']] } },
      'sql',
    );
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<b>nome</b>');
  });

  it('mostra erros escapados', () => {
    const html = renderOutputRegion({ kind: 'error', errorText: '<i>falhou</i>' }, 'python');
    expect(html).toContain('&lt;i&gt;falhou&lt;/i&gt;');
  });

  it('mostra o botão Parar execução durante o carregamento Python e SQL', () => {
    const htmlPy = renderOutputRegion({ kind: 'loading', statusMessage: 'A executar…' }, 'python');
    expect(htmlPy).toContain('data-action="stop-code"');
    expect(htmlPy).toContain('Parar execução');

    const htmlSql = renderOutputRegion({ kind: 'loading', statusMessage: 'A executar consulta…' }, 'sql');
    expect(htmlSql).toContain('data-action="stop-code"');
  });

  it('classifica falhas de rede/timeout e mostra botão Tentar novamente em vez de dica de sintaxe', () => {
    expect(classifyOutputError('Failed to fetch from cdn.jsdelivr.net')).toBe('network');
    expect(classifyOutputError('O carregamento demorou mais de 45 segundos sem progresso.')).toBe('timeout');
    expect(classifyOutputError('NameError: name x is not defined')).toBe('syntax_runtime');

    const netHtml = renderOutputRegion({ kind: 'error', errorText: 'Failed to fetch' }, 'python');
    expect(netHtml).toContain('Tentar novamente');
    expect(netHtml).toContain('data-action="run-code"');
    expect(netHtml).not.toContain('Revê a sintaxe');
  });

  it('quando o Python não arranca, propõe recarregar a página em vez de rever a sintaxe', () => {
    const texto = 'O browser carregou o Pyodide 0.26.4 em vez do 314.0.8. Recarrega a página para atualizar.';
    expect(classifyOutputError(texto)).toBe('engine_start');
    expect(classifyOutputError('O Python 3.14 não conseguiu arrancar neste browser.')).toBe('engine_start');
    const html = renderOutputRegion({ kind: 'error', errorText: texto }, 'python');
    expect(html).toContain('data-action="reload-page"');
    expect(html).toContain('O Python não arrancou');
    expect(html).not.toContain('Revê a sintaxe');
  });

  it('recolhe o traceback em <details> e oferece botões show-hint e load-example nos erros de código', () => {
    const raw = 'Traceback:\n  File "<exec>", line 3\nNameError: name "total" is not defined';
    const html = renderOutputRegion({ kind: 'error', errorText: raw }, 'python');
    expect(html).toContain('Vamos ajustar o código');
    expect(html).toContain('não reconheceu o nome «total»');
    expect(html).toContain('data-action="show-hint"');
    expect(html).toContain('data-action="load-example"');
    expect(html).toContain('<details class="error-details">');
    expect(html).toContain('<summary>Ver detalhes técnicos</summary>');
    expect(html).toContain('<pre class="error-traceback">');
    expect(html).toContain('&lt;exec&gt;');
  });

  it('mostra barra de progresso parcial quando só parte dos critérios passa e esconde-a ao concluir tudo', () => {
    const parcial = renderOutputRegion(
      {
        kind: 'full',
        bannerOk: false,
        bannerText: '1/3 verificações certas',
        checks: [
          { label: 'Critério 1', passed: true },
          { label: 'Critério 2', passed: false, hint: 'Revê o filtro' },
          { label: 'Critério 3', passed: false },
        ],
      },
      'python',
    );
    expect(parcial).toContain('role="progressbar"');
    expect(parcial).toContain('aria-valuenow="1"');
    expect(parcial).toContain('aria-valuemax="3"');
    expect(parcial).toContain('1/3 critérios ✓ — quase lá!');
    expect(parcial).toContain('width: 33%');

    const completo = renderOutputRegion(
      {
        kind: 'full',
        bannerOk: true,
        bannerText: 'Todos os testes passaram!',
        checks: [
          { label: 'Critério 1', passed: true },
          { label: 'Critério 2', passed: true },
        ],
      },
      'python',
    );
    expect(completo).not.toContain('checks-progress');
  });

  it('mostra successInsight formatado quando bannerOk é true e esconde-o quando o desafio ainda falha', () => {
    const okHtml = renderOutputRegion(
      {
        kind: 'full',
        bannerOk: true,
        bannerText: 'Todos os testes passaram!',
        successInsight: 'A **Mercearia** poupou `12%` <script>x</script>.',
      },
      'python',
    );
    expect(okHtml).toContain('success-insight-card');
    expect(okHtml).toContain('Insight da Mercearia');
    expect(okHtml).toContain('<strong>Mercearia</strong>');
    expect(okHtml).toContain('<code>12%</code>');
    expect(okHtml).not.toContain('<script>');

    const failHtml = renderOutputRegion(
      {
        kind: 'full',
        bannerOk: false,
        successInsight: 'Não deve aparecer ainda.',
      },
      'python',
    );
    expect(failHtml).not.toContain('success-insight-card');
  });
});
