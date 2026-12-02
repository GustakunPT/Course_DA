import type { GitChallengeSpec } from './types';

// Treinos da trilha Git: cada um parte de um repositório novo no simulador.

const ok = (passed: boolean, certo: string, errado: string) => ({ passed, message: passed ? certo : errado });

export const gitPractice: Record<string, GitChallengeSpec[]> = {
  'git-01-init-status': [
    {
      title: 'Ver o que mudou antes de gravar',
      description:
        'Antes de um commit, vê sempre o que mudou. Inicializa o repositório, corre o comando para ver que ficheiros mudaram e o comando que mostra as linhas exatas alteradas.',
      starterCommands:
        '# Passo 1: inicializa o repositório\n# Passo 2: vê o estado dos ficheiros\n# Passo 3: inspeciona as linhas alteradas\n',
      solutionCommands: 'git init\ngit status\ngit diff',
      hint: 'Precisas de 3 passos de leitura segura: iniciar o repositório, verificar o estado e comparar as linhas alteradas.',
      hints: [
        'Pensa na sequência de inspeção: primeiro ativas o Git na pasta, depois vês que ficheiros mudaram e por fim lês a diferença linha a linha.',
        'Vais correr três comandos Git (um por linha): o de inicialização, o de estado e o de diferenças.',
        'Escreve, um por linha: git init, git status e git diff.',
      ],
      validate: (state, output) =>
        ok(
          state.initialized && state.historyCommands.includes('git status') && output.includes('+preco_pao = 0.25'),
          'O git diff mostra a linha exata que mudou: preco_pao passou de None para 0.25.',
          !state.initialized
            ? 'Começa com git init.'
            : 'Corre git status e depois git diff para ver as linhas alteradas.',
        ),
    },
    {
      title: 'Caça ao Bug: orienta-te antes de iniciar o Git',
      description:
        'O colega correu logo git status sem se orientar nem iniciar o repositório. Antes de inicializar, descobre em que pasta estás, lista todos os ficheiros (incluindo ocultos), lê o .gitignore e só depois inicializa o repositório e verifica o estado.',
      starterCommands: '# Bug: git status sem git init nem orientação prévia!\ngit status\n',
      solutionCommands: 'pwd\nls -la\ncat .gitignore\ngit init\ngit status',
      hint: 'Primeiro usa comandos de terminal para ver a pasta, os ficheiros ocultos e o .gitignore; só depois ativa o Git.',
      hints: [
        'Num projeto novo, confirma sempre o diretório atual, o conteúdo da pasta e o que está ignorado antes de criar o repositório.',
        'Ordem certa: mostrar caminho atual → listar ficheiros com ocultos → ler .gitignore → iniciar Git → ver estado.',
        'Escreve, um por linha: pwd, ls -la, cat .gitignore, git init e git status.',
      ],
      validate: (state, output) => {
        const h = state.historyCommands;
        const orientou = ['pwd', 'ls -la', 'cat .gitignore'].every((c) => h.includes(c));
        const antes = h.indexOf('git init') > h.indexOf('cat .gitignore');
        return ok(
          orientou && antes && state.initialized && output.includes('No ramo main'),
          'Sabes onde estás, o que existe e o que o .gitignore protege, antes de o Git começar a seguir ficheiros.',
          !state.initialized
            ? 'O git status sem git init dá erro: inicializa o repositório primeiro.'
            : 'Corre pwd, ls -la e cat .gitignore antes do git init, e termina com git status.',
        );
      },
    },
  ],
  'git-02-add-commit': [
    {
      title: 'Dois commits pequenos em vez de um grande',
      description:
        'Um commit deve contar uma só coisa. Faz um commit só com exercicios/semana03_variaveis.py e outro só com sql/02_perguntas_negocio.sql (adicionando um ficheiro de cada vez), e termina consultando o histórico.',
      starterCommands:
        'git init\n# Passo 1: prepara e grava só exercicios/semana03_variaveis.py\n# Passo 2: prepara e grava só sql/02_perguntas_negocio.sql\n# Passo 3: confirma o histórico\n',
      solutionCommands:
        'git init\ngit add exercicios/semana03_variaveis.py\ngit commit -m "Resolve o exercício das variáveis"\ngit add sql/02_perguntas_negocio.sql\ngit commit -m "Acrescenta as perguntas de negócio em SQL"\ngit log',
      hint: 'Em vez de adicionar tudo com ".", prepara um caminho específico de cada vez e faz um commit para cada ficheiro.',
      hints: [
        'A área de staging permite escolher exatamente um ficheiro por commit para manter o histórico limpo e reversível.',
        'Repete o par "adicionar caminho específico + commit com mensagem" duas vezes e fecha com o comando de histórico.',
        'Usa git add exercicios/semana03_variaveis.py + git commit -m "...", depois o mesmo para sql/02_perguntas_negocio.sql, e termina com git log.',
      ],
      validate: (state) => {
        const umFicheiroCada =
          state.commits.length >= 2 && state.commits.slice(0, 2).every((c) => c.files.length === 1);
        const ficheiros = state.commits.flatMap((c) => c.files);
        return ok(
          umFicheiroCada &&
            ficheiros.includes('exercicios/semana03_variaveis.py') &&
            ficheiros.includes('sql/02_perguntas_negocio.sql'),
          'Dois commits, um ficheiro cada: o histórico conta a história passo a passo.',
          state.commits.length === 1
            ? 'Só há um commit: usa git add com o caminho de um ficheiro de cada vez.'
            : 'Faz 2 commits, cada um com um só ficheiro.',
        );
      },
    },
    {
      title: 'Caça ao Bug: uma mensagem de commit que se percebe',
      description:
        'Daqui a seis meses, "update" não te diz nada. Corrige o script abaixo trocando a mensagem vaga por uma frase que diga o que muda, começada por um verbo e com pelo menos 4 palavras (por exemplo "Corrige o preço do pão no exercício").',
      starterCommands:
        'git init\ngit add .\n# Bug: mensagem demasiado vaga — reescreve com verbo + o que muda (4+ palavras)\ngit commit -m "update"\n',
      solutionCommands:
        'git init\ngit add .\ngit commit -m "Corrige o preço do pão no exercício das variáveis"\ngit log',
      hint: 'Uma boa mensagem descreve a alteração em português claro: verbo de ação + o que mudou, sem palavras vagas.',
      hints: [
        'Evita rótulos genéricos como "update", "fix" ou "teste" — imagina outro colega a ler o histórico sem abrir o código.',
        'Substitui o texto entre aspas no git commit -m por uma frase curta de pelo menos 4 palavras.',
        'Por exemplo: git commit -m "Corrige o preço do pão no exercício das variáveis" (e podes confirmar com git log).',
      ],
      validate: (state) => {
        const msg = state.commits[0]?.message ?? '';
        const vagas = ['update', 'fix', 'wip', 'alterações', 'mudanças', 'teste'];
        const boa = msg.trim().split(/\s+/).length >= 4 && !vagas.includes(msg.trim().toLowerCase());
        return ok(
          state.commits.length >= 1 && boa,
          `"${msg}" explica o que mudou sem ser preciso abrir o código.`,
          state.commits.length === 0
            ? 'Faz git add . e um commit com -m "...".'
            : `"${msg}" é vaga: escreve o que muda, com pelo menos 4 palavras.`,
        );
      },
    },
  ],
  'git-03-gitignore': [
    {
      title: 'O .gitignore protege os segredos',
      description:
        'Tenta adicionar o ficheiro .env diretamente para confirmar o bloqueio. Depois prepara todos os ficheiros seguros e faz um commit: confirma que nem o .env nem dados_clientes_privados.xlsx entram no histórico.',
      starterCommands:
        'git init\n# Passo 1: testa tentar adicionar .env\n# Passo 2: adiciona os restantes ficheiros e faz commit\n',
      solutionCommands: 'git init\ngit add .env\ngit add .\ngit commit -m "Primeira versão sem segredos"\ngit log',
      hint: 'Testa primeiro adicionar o ficheiro de segredos explicitamente para ver o aviso do Git; depois faz o commit normal.',
      hints: [
        'O .gitignore recusa ficheiros protegidos tanto quando os chamas pelo nome como quando preparas a pasta toda.',
        'Ordem: tenta adicionar o .env → prepara os ficheiros seguros da pasta → grava um commit → vê o log.',
        'Escreve: git add .env, depois git add ., git commit -m "Primeira versão sem segredos" e git log.',
      ],
      validate: (state, output) => {
        const ficheiros = state.commits.flatMap((c) => c.files);
        const protegido = output.includes('protegido pelo .gitignore');
        const limpo =
          state.commits.length >= 1 &&
          !ficheiros.includes('.env') &&
          !ficheiros.includes('dados_clientes_privados.xlsx') &&
          ficheiros.includes('src/caixa.py');
        return ok(
          protegido && limpo,
          'O .gitignore recusou o .env e o commit só levou ficheiros seguros.',
          !protegido ? 'Começa por tentar git add .env para veres o aviso.' : 'Faz git add . e um commit com mensagem.',
        );
      },
    },
    {
      title: 'Preparar o .gitignore de um projeto de dados',
      description:
        'Os cadernos Jupyter criam a pasta .ipynb_checkpoints/ e os scripts deixam ficheiros .log. Acrescenta as duas regras ao .gitignore sem apagar as existentes, confirma o conteúdo e faz um commit que inclua o próprio .gitignore.',
      starterCommands: 'git init\ncat .gitignore\n# Acrescenta as 2 regras ao fim do .gitignore e grava num commit\n',
      solutionCommands:
        'git init\necho ".ipynb_checkpoints/" >> .gitignore\necho "*.log" >> .gitignore\ncat .gitignore\ngit add .gitignore\ngit commit -m "Ignora checkpoints do Jupyter e ficheiros de log"',
      hint: 'Usa o redirecionamento que acrescenta linhas ao fim de um ficheiro (sem o sobrescrever) e depois versiona o .gitignore.',
      hints: [
        'Em terminal, >> acrescenta uma nova linha ao fim do ficheiro; > substituiria tudo o que lá estava.',
        'Acrescenta .ipynb_checkpoints/ e *.log ao .gitignore, lê com cat .gitignore, e faz add + commit do .gitignore.',
        'echo ".ipynb_checkpoints/" >> .gitignore e echo "*.log" >> .gitignore, seguido de git add .gitignore e git commit -m "...".',
      ],
      validate: (state) => {
        const regras = ['.ipynb_checkpoints/', '*.log'].every((r) => state.gitignore.includes(r));
        const gravado = state.commits.some((c) => c.files.includes('.gitignore'));
        return ok(
          regras && gravado,
          'As novas regras estão gravadas: quem clonar o projeto herda a mesma proteção.',
          !regras
            ? 'Faltam regras: acrescenta .ipynb_checkpoints/ e *.log com echo "..." >> .gitignore.'
            : 'Grava o .gitignore num commit (git add .gitignore e git commit).',
        );
      },
    },
  ],
  'git-04-branches': [
    {
      title: 'Um ramo por análise',
      description:
        'Cria o ramo analise-precos, faz lá um commit, volta a main, cria o ramo relatorio-dezembro e volta outra vez a main. Termina listando os 3 ramos.',
      starterCommands:
        'git init\n# 1. Cria analise-precos e faz um commit\n# 2. Volta a main, cria relatorio-dezembro e volta a main\n# 3. Lista todos os ramos\n',
      solutionCommands:
        'git init\ngit switch -c analise-precos\ngit add .\ngit commit -m "Analisa a evolução dos preços"\ngit switch main\ngit switch -c relatorio-dezembro\ngit switch main\ngit branch',
      hint: 'Cada análise vive no seu próprio ramo criado a partir de main; regressa sempre a main antes de abrir o seguinte.',
      hints: [
        'Criar ramos a partir de main mantém as duas análises independentes uma da outra.',
        'Usa o comando de criar e mudar de ramo para analise-precos (com add + commit), volta a main, cria relatorio-dezembro, volta a main e lista os ramos.',
        'git switch -c analise-precos, git add ., git commit -m "...", git switch main, git switch -c relatorio-dezembro, git switch main, git branch.',
      ],
      validate: (state, output) =>
        ok(
          ['analise-precos', 'relatorio-dezembro'].every((b) => state.branches.includes(b)) &&
            state.currentBranch === 'main' &&
            state.commits.some((c) => c.branch === 'analise-precos') &&
            output.includes('* main'),
          'Três ramos, um commit no ramo de análise e o main intacto.',
          'Precisas dos ramos analise-precos (com um commit) e relatorio-dezembro, e de terminar em main com git branch.',
        ),
    },
    {
      title: 'Caça ao Bug: fundir o ramo no destino certo',
      description:
        'O script do colega criou o ramo limpeza-dados, gravou o commit e tentou fazer merge sem mudar de ramo! Corrige o script para voltar a main antes de fundir limpeza-dados e termina a consultar o histórico.',
      starterCommands:
        'git init\ngit switch -c limpeza-dados\ngit add .\ngit commit -m "Limpa os nomes dos produtos"\n# Bug: o merge está a correr no ramo errado — muda para main primeiro!\ngit merge limpeza-dados\n',
      solutionCommands:
        'git init\ngit switch -c limpeza-dados\ngit add .\ngit commit -m "Limpa os nomes dos produtos"\ngit switch main\ngit merge limpeza-dados\ngit log',
      hint: 'O merge integra alterações no ramo onde estás neste momento — muda primeiro para o ramo que vai receber o trabalho.',
      hints: [
        'Para trazer limpeza-dados para dentro de main, o teu ramo ativo tem de ser main antes do merge.',
        'Insere o comando para trocar para main antes do git merge limpeza-dados e confirma o resultado no histórico.',
        'Coloca git switch main antes de git merge limpeza-dados e termina com git log.',
      ],
      validate: (state, output) => {
        const h = state.historyCommands;
        const fundiu =
          h.lastIndexOf('git merge limpeza-dados') > h.lastIndexOf('git switch main') && h.includes('git switch main');
        return ok(
          fundiu && state.currentBranch === 'main' && output.includes("integradas com sucesso em 'main'"),
          'O trabalho de limpeza entrou no main, e o ramo pode ser apagado ou reaproveitado.',
          'Volta ao main com git switch main e só depois corre git merge limpeza-dados.',
        );
      },
    },
  ],
  'git-05-github-portfolio': [
    {
      title: 'Publicar um ramo de trabalho',
      description:
        'Em equipa, não se envia trabalho diretamente para main: publica-se um ramo e abre-se um pull request. Cria o ramo relatorio, faz um commit, liga o remoto https://github.com/analista/mercearia.git e envia só o ramo relatorio.',
      starterCommands:
        'git init\n# Passo 1: cria o ramo relatorio e faz um commit\n# Passo 2: adiciona o remoto origin (https://github.com/analista/mercearia.git)\n# Passo 3: publica o ramo relatorio no origin\n',
      solutionCommands:
        'git init\ngit switch -c relatorio\ngit add .\ngit commit -m "Relatório executivo de 2025"\ngit remote add origin https://github.com/analista/mercearia.git\ngit push -u origin relatorio',
      hint: 'Trabalha e grava no ramo relatorio primeiro; depois configura o endereço remoto origin e publica apenas esse ramo.',
      hints: [
        'Mantém o main intocado: o commit e o push acontecem no ramo relatorio.',
        'Sequência: criar/mudar para relatorio → add + commit → configurar remoto origin → push com -u para origin relatorio.',
        'git switch -c relatorio, git add ., git commit -m "...", git remote add origin https://github.com/analista/mercearia.git e git push -u origin relatorio.',
      ],
      validate: (state) =>
        ok(
          state.pushedBranches.includes('relatorio') &&
            !state.pushedBranches.includes('main') &&
            state.remoteUrl === 'https://github.com/analista/mercearia.git',
          'O ramo relatorio está no GitHub, pronto para um pull request; o main não foi tocado.',
          state.pushedBranches.includes('main')
            ? 'Enviaste o main: publica só o ramo relatorio.'
            : 'Faz o commit no ramo relatorio, configura o remoto e corre git push -u origin relatorio.',
        ),
    },
    {
      title: 'Atualizar o GitHub depois de mais trabalho',
      description:
        'O primeiro commit já está feito em main. Configura o remoto https://github.com/analista/mercearia.git e publica main. Depois faz um segundo commit com sql/02_perguntas_negocio.sql e envia a atualização para o GitHub.',
      starterCommands:
        'git init\ngit add exercicios/semana03_variaveis.py\ngit commit -m "Resolve o exercício das variáveis"\n# Passo 1: liga o remoto origin e faz o primeiro push de main\n# Passo 2: faz um novo commit com sql/02_perguntas_negocio.sql e envia outra vez\n',
      solutionCommands:
        'git init\ngit add exercicios/semana03_variaveis.py\ngit commit -m "Resolve o exercício das variáveis"\ngit remote add origin https://github.com/analista/mercearia.git\ngit push -u origin main\ngit add sql/02_perguntas_negocio.sql\ngit commit -m "Acrescenta as perguntas de negócio em SQL"\ngit push',
      hint: 'O primeiro envio liga o teu ramo local ao remoto; no segundo commit basta repetir o ciclo diário de add, commit e push.',
      hints: [
        'Depois de associar o ramo remoto com -u na primeira vez, os envios seguintes já não precisam de repetir origin main.',
        'Adiciona o remoto origin, faz push -u origin main, depois prepara e grava sql/02_perguntas_negocio.sql e corre git push.',
        'git remote add origin https://github.com/analista/mercearia.git, git push -u origin main, git add sql/02_perguntas_negocio.sql, git commit -m "...", git push.',
      ],
      validate: (state) => {
        const h = state.historyCommands;
        const ultimoCommit = h.map((c) => c.startsWith('git commit')).lastIndexOf(true);
        const ultimoPush = h.map((c) => c.startsWith('git push')).lastIndexOf(true);
        const pushes = h.filter((c) => c.startsWith('git push')).length;
        return ok(
          state.commits.length >= 2 &&
            pushes >= 2 &&
            ultimoPush > ultimoCommit &&
            state.pushedBranches.includes('main'),
          'Os dois commits estão no GitHub: add, commit e push é o ciclo de todos os dias.',
          pushes < 2
            ? 'Faz um push depois do primeiro commit e outro depois do segundo.'
            : 'O último push tem de vir depois do último commit.',
        );
      },
    },
  ],
};
