import { describe, expect, it } from 'vitest';
import type { Lesson } from '../src/data/types';
import {
  chaveLista,
  ESTADO_PROJETO,
  etapaProjetoCompleta,
  formatKitPlanMarkdown,
  getPitchPhases,
  linkGithubValido,
  mensagemLink,
  renderPainelProjeto,
  renderPitchTimerInner,
} from '../src/ui/projectPanel';

const etapa = {
  id: 'pf-05-publicar',
  engine: 'projeto',
  projectSpec: {
    entregaveis: ['README'],
    lista: ['a', 'b'],
    grelha: [{ criterio: 'c', bom: 'b', aMelhorar: 'm' }],
    pedirLinkGithub: true,
  },
} as unknown as Lesson;

describe('projectPanel', () => {
  it.each([
    ['https://github.com/ana/projeto', true],
    ['https://github.com/ana/projeto/', true],
    ['  https://github.com/ana/meu.projeto_1  ', true],
    ['http://github.com/ana/projeto', false],
    ['https://github.com/ana', false],
    ['https://www.github.com/ana/p', false],
    ['https://gitlab.com/ana/p', false],
    ['github.com/ana/p', false],
    ['', false],
  ])('linkGithubValido(%j) → %s', (url, ok) => expect(linkGithubValido(url)).toBe(ok));

  it('a etapa só fica completa com a lista toda marcada e, se pedido, um link válido', () => {
    const feitos = new Set([chaveLista(etapa.id, 0)]);
    expect(etapaProjetoCompleta(etapa, feitos, 'https://github.com/ana/p')).toBe(false);
    feitos.add(chaveLista(etapa.id, 1));
    expect(etapaProjetoCompleta(etapa, feitos, 'https://gitlab.com/ana/p')).toBe(false);
    expect(etapaProjetoCompleta(etapa, feitos, 'https://github.com/ana/p')).toBe(true);
  });

  it('as chaves cabem nos 80 caracteres da sincronização', () => {
    expect(chaveLista('pf-04-analisar-recomendar', 12).length).toBeLessThanOrEqual(80);
  });

  it('o painel marca os itens feitos, mostra a grelha e escapa o texto', () => {
    const html = renderPainelProjeto(
      { ...etapa, projectSpec: { ...etapa.projectSpec!, lista: ['<b>x</b>', 'y'] } } as Lesson,
      new Set([chaveLista(etapa.id, 1)]),
      '',
      false,
    );
    expect(html.match(/data-lista-item="\d+"/g)).toHaveLength(2);
    expect(html).toMatch(/data-lista-item="1"[^>]*checked/);
    expect(html).not.toMatch(/data-lista-item="0"[^>]*checked/);
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(html).toContain('data-link-github');
    expect(html).toContain('as marcas são um compromisso teu');
  });

  it('o estado "não corrigido" só aparece quando a etapa está concluída', () => {
    const feitos = new Set<string>();
    const porFazer = renderPainelProjeto(etapa, feitos, '', false);
    expect(porFazer).not.toContain(ESTADO_PROJETO);
    expect(porFazer).toContain('Por fazer: marca cada ponto quando o tiveres feito.');
    const feita = renderPainelProjeto(etapa, feitos, '', true);
    expect(feita).toContain(ESTADO_PROJETO);
    expect(feita).not.toContain('Por fazer:');
  });

  it('a mensagem do link válido só fala do formato, sem parecer validação', () => {
    expect(mensagemLink('https://github.com/ana/p')).toEqual({ texto: 'Formato do link certo', classe: 'ok' });
    expect(mensagemLink('https://github.com/ana/p').texto).not.toMatch(/válido/i);
    expect(mensagemLink('xx').classe).toBe('erro');
  });

  it('renderiza Kits Prontos de 60s e pré-visualiza o plano Markdown quando selecionado', () => {
    const kit1 = {
      title: 'Bicicletas Urbanas',
      question: 'Quais estações esgotam primeiro à hora de ponta?',
      source: 'dados.gov.pt',
      license: 'CC-BY 4.0',
      why: 'Ficheiro limpo com sazonalidade clara.',
    };
    const kit2 = {
      title: 'Preços de Energia',
      question: 'Como varia o consumo entre inverno e verão?',
      source: 'ERSE',
      license: 'Dados abertos',
      why: 'Série temporal mensal fácil de explicar.',
    };
    const etapaKits = {
      ...etapa,
      projectSpec: { ...etapa.projectSpec!, pedirLinkGithub: false, kits: [kit1, kit2] },
    } as Lesson;

    const semSelecao = renderPainelProjeto(etapaKits, new Set(), '', false);
    expect(semSelecao).toContain('Escolhe um Kit Pronto em 60 segundos');
    expect(semSelecao).toContain('data-project-kit-idx="0"');
    expect(semSelecao).toContain('data-project-kit-idx="1"');
    expect(semSelecao).toContain('Escolher kit e copiar plano');
    expect(semSelecao).not.toContain('projeto-kit-selected-plan');

    const selecionado = renderPainelProjeto(etapaKits, new Set(), '', false, {
      selectedKitIdx: 0,
      copiedKitIdx: 0,
    });
    expect(selecionado).toContain('is-selected');
    expect(selecionado).toContain('aria-pressed="true"');
    expect(selecionado).toContain('✓ Kit escolhido e plano copiado!');
    expect(selecionado).toContain('projeto-kit-selected-plan');
    expect(selecionado).toContain('Copiado para a área de transferência ✓');

    const md = formatKitPlanMarkdown(kit1);
    expect(md).toContain('# Projeto Final — Bicicletas Urbanas');
    expect(md).toContain(kit1.question);
    expect(md).toContain(kit1.license);
  });

  it('renderiza microSteps em mini-sprints com ~X min e progresso sincronizado', () => {
    const etapaSprints = {
      ...etapa,
      projectSpec: {
        ...etapa.projectSpec!,
        pedirLinkGithub: false,
        lista: ['Instalar Python', 'Criar .venv', 'Abrir VS Code', 'Testar Git'],
        microSteps: [
          { title: 'Sprint 1: Python', minutes: 8, items: ['Instalar Python', 'Criar .venv'] },
          { title: 'Sprint 2: Ferramentas', minutes: 10, items: ['Abrir VS Code', 'Testar Git'] },
        ],
      },
    } as Lesson;

    const feitos = new Set([chaveLista(etapa.id, 0), chaveLista(etapa.id, 1), chaveLista(etapa.id, 2)]);
    const html = renderPainelProjeto(etapaSprints, feitos, '', false);
    expect(html).toContain('Lista de verificação em mini-sprints');
    expect(html).toContain('~8 min');
    expect(html).toContain('~10 min');
    expect(html).toContain('2/2 ✓');
    expect(html).toContain('1/2');
    expect(html).toContain('width: 100%');
    expect(html).toContain('width: 50%');
    expect(html).not.toContain('<h3>Lista de verificação</h3>');
  });

  it('calcula os 4 tempos de getPitchPhases(120) e mantém o treino de pitch parado por defeito', () => {
    expect(getPitchPhases(120)).toEqual([
      { label: 'Problema', startSec: 0, timeText: '0:00' },
      { label: 'Dados', startSec: 25, timeText: '0:25' },
      { label: 'Descoberta', startSec: 75, timeText: '1:15' },
      { label: 'Decisão', startSec: 105, timeText: '1:45' },
    ]);

    const etapaPitch = {
      ...etapa,
      projectSpec: { ...etapa.projectSpec!, pedirLinkGithub: false, pitchSeconds: 120 },
    } as Lesson;

    const parado = renderPainelProjeto(etapaPitch, new Set(), '', false);
    expect(parado).toContain('data-pitch-total="120"');
    expect(parado).toContain('Treino de Pitch (opcional)');
    expect(parado).toContain('0:00 / 2:00');
    expect(parado).toContain('data-pitch-action="start"');
    expect(parado).toContain('Treinar pitch (2 min)');
    expect(parado).not.toContain('data-pitch-action="pause"');
    expect(parado).not.toContain('role="progressbar"');

    const aCorrer = renderPitchTimerInner(120, {
      lessonId: etapa.id,
      totalSeconds: 120,
      elapsedSeconds: 30,
      running: true,
      finished: false,
    });
    expect(aCorrer).toContain('0:30 / 2:00');
    expect(aCorrer).toContain('data-pitch-action="pause"');
    expect(aCorrer).toContain('role="progressbar"');
    expect(aCorrer).toContain('width: 25%');

    const terminado = renderPitchTimerInner(120, {
      lessonId: etapa.id,
      totalSeconds: 120,
      elapsedSeconds: 120,
      running: false,
      finished: true,
    });
    expect(terminado).toContain('Tempo concluído!');
    expect(terminado).toContain('Treinar outra vez');
  });
});
