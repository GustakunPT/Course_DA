import type { Track } from './types';

export const gitTrack: Track = {
  id: 'git',
  shortTitle: '4. Git & GitHub',
  fullTitle: 'Git, GitHub e Portefólio para Analistas de Dados',
  summary:
    'Controlo de versões ao vivo no terminal simulado: commits limpos, proteção de dados com .gitignore, branches e publicação de portefólio.',
  engineLabel: 'Simulador Terminal Git',
  lessons: [
    {
      id: 'git-01-init-status',
      code: '01',
      title: 'Linha de comandos, git init e git status',
      estimatedMinutes: 15,
      hookQuestion:
        'Apagaste sem querer a query que funcionava ontem na pasta da Mercearia — como transformas o projeto numa máquina do tempo antes que isso volte a acontecer?',
      tldr: 'Corre **`git init`** uma única vez para ativar o histórico na pasta e usa **`git status`** sempre que precisares de ver o que mudou.',
      lede: 'Antes de versionar queries SQL e notebooks Python, inicializas o repositório e inspecionas o estado da pasta.',
      analogyTitle: 'Abrir o livro oficial de registo da Mercearia',
      analogyBody:
        '`git init` cria a pasta oculta `.git` que guarda toda a memória do projeto. E `git status` é a tua lanterna: diz sempre o que mudou e o que falta guardar.',
      concepts: [
        '`pwd` mostra a pasta atual e `ls` lista os ficheiros existentes.',
        '`git init` transforma uma pasta comum num repositório Git.',
        '`git status` mostra ficheiros modificados, preparados (*staged*) e não seguidos (*untracked*).',
        'O Git guarda fotografias do projeto chamadas **commits** — `git status` diz-te o que mudou desde a última fotografia.',
        'Todo o histórico vive na pasta escondida `.git`: se a apagares, perdes as versões anteriores (os ficheiros atuais ficam).',
      ],
      referenceTitle: 'Comandos de inspeção e arranque',
      referenceRows: [
        { syntax: 'pwd / ls', meaning: 'Mostra caminho atual / lista ficheiros', example: 'ls' },
        { syntax: 'git init', meaning: 'Cria um novo repositório Git local', example: 'git init' },
        { syntax: 'git status', meaning: 'Mostra o estado atual da árvore de trabalho', example: 'git status' },
      ],
      engine: 'git',
      exampleCode: `pwd
ls
git init
git status`,
      gitChallenge: {
        description:
          'Inicializa o repositório da Mercearia com `git init` e verifica de seguida o estado dos ficheiros com `git status`.',
        starterCommands: `# Escreve os comandos um por linha
pwd
`,
        solutionCommands: `git init
git status`,
        hint: 'Executa git init numa linha e git status na linha seguinte.',
        hints: [
          'Primeiro ativa o Git na pasta; só depois podes pedir o estado dos ficheiros.',
          'Escreve dois comandos em linhas separadas: um para inicializar o repo e outro para inspecionar o estado.',
          'git init\ngit status',
        ],
        validate: (state, output) => {
          const ok = state.initialized && output.includes('No ramo main');
          return {
            passed: ok,
            message: ok ? 'Repositório inicializado e inspecionado.' : 'Corre git init seguido de git status.',
          };
        },
      },
      quiz: {
        question: 'Quantas vezes precisas de correr git init num mesmo projeto?',
        options: [
          'Sempre que abres o projeto',
          'Antes de cada commit',
          'Apenas uma vez, ao criar o repositório',
          'Sempre que crias um ramo novo',
        ],
        correctIndex: 2,
        explanation: '`git init` cria a estrutura `.git` uma única vez no início da vida do repositório.',
      },
    },
    {
      id: 'git-02-add-commit',
      code: '02',
      title: 'Staging e histórico: git add, commit e log',
      estimatedMinutes: 15,
      hookQuestion:
        'Mexeste em 4 ficheiros da Mercearia durante a manhã, mas só a query de vendas está pronta — como gravas uma versão limpa com uma mensagem que faça sentido daqui a 6 meses?',
      tldr: 'Escolhe o que entra com **`git add`** (caixa de preparação), grava a versão com **`git commit -m "..."`** e audita o histórico com **`git log`**.',
      lede: 'O Git separa a preparação (`git add`) da fotografia definitiva (`git commit`) para que cada registo conte uma história limpa.',
      analogyTitle: 'Pôr os produtos na caixa antes de fechar a fatura',
      analogyBody:
        'Podes ter alterado 5 ficheiros mas querer gravar apenas a query SQL corrigida. Com `git add` escolhes o que entra na caixa; com `git commit` selas e assinas com uma mensagem clara.',
      concepts: [
        '`git diff` mostra as linhas exatas adicionadas (`+`) e removidas (`-`) antes de preparar.',
        '`git add <ficheiro>` prepara um ficheiro específico; `git add .` prepara tudo o que não está ignorado.',
        'O `git add` permite deixar de fora, de propósito, ficheiros inacabados enquanto gravas o que já está pronto.',
        'Uma boa mensagem de commit usa **verbo no presente** e diz o que mudou: `"Corrige o cálculo do IVA"` ajuda muito mais do que `"update"`.',
        '`git log` mostra a linha temporal dos commits com hash e mensagem para auditar ou voltar atrás quando algo quebra.',
      ],
      referenceTitle: 'Fluxo diário de gravação',
      referenceRows: [
        { syntax: 'git diff', meaning: 'Mostra alterações linha a linha', example: 'git diff' },
        {
          syntax: 'git add <caminho>',
          meaning: 'Move ficheiro para staging area',
          example: 'git add sql/02_perguntas_negocio.sql',
        },
        {
          syntax: 'git commit -m "msg"',
          meaning: 'Grava fotografia permanente com mensagem',
          example: 'git commit -m "Completa queries SQL"',
        },
        { syntax: 'git log', meaning: 'Lista o histórico de commits', example: 'git log' },
      ],
      engine: 'git',
      exampleCode: `git init
git diff
git add exercicios/semana03_variaveis.py
git commit -m "Resolve exercicios de variaveis da semana 3"
git log`,
      gitChallenge: {
        description:
          'O repositório já arranca inicializado no editor: prepara todos os ficheiros válidos com `git add .`, cria um commit com `git commit -m "..."` e vê o histórico com `git log`.',
        starterCommands: `# Arranque pronto (não precisas de mexer nesta linha):
git init

# Escreve abaixo: prepara os ficheiros e grava o teu commit
`,
        solutionCommands: `git init
git add .
git commit -m "Estrutura inicial de Python e SQL da Mercearia"
git log`,
        hint: 'Usa git add . seguido de git commit -m "A tua mensagem".',
        hints: [
          'Antes de gravar um commit, tens de mover os ficheiros alterados para a área de preparação (staging).',
          'Usa `git add .` numa linha, `git commit -m "Mensagem"` na seguinte e `git log` para conferir.',
          'git add .\ngit commit -m "Estrutura inicial de Python e SQL da Mercearia"\ngit log',
        ],
        validate: (state) => {
          const ok = state.initialized && state.commits.length >= 1;
          return {
            passed: ok,
            message: ok
              ? `Commit ${state.commits[0].hash} registado com sucesso: "${state.commits[0].message}".`
              : 'Garante que manténs git init, corres git add . e fechas com git commit -m "Mensagem".',
          };
        },
      },
      quiz: {
        question: 'Qual destas mensagens de commit segue as boas práticas de uma equipa de dados?',
        options: [
          '"Corrige filtro de preços negativos na auditoria"',
          '"cenas finais 2"',
          '"update"',
          '"Alterações várias em vários ficheiros do projeto"',
        ],
        correctIndex: 0,
        explanation:
          'Uma boa mensagem diz o que mudou e porquê, permitindo a qualquer colega perceber o histórico meses depois.',
      },
    },
    {
      id: 'git-03-gitignore',
      code: '03',
      title: '.gitignore e privacidade em projetos de dados',
      estimatedMinutes: 15,
      hookQuestion:
        'Na pasta da Mercearia tens um `.env` com a senha da base de dados e um Excel com moradas reais de clientes — o que impede que um `git add .` distraído os publique na internet?',
      tldr: 'Lista no **`.gitignore`** todos os segredos (`.env`), dados pessoais (`*_privados.xlsx`) e temporários **antes** do primeiro commit.',
      lede: 'Em análise de dados, saber o que NUNCA deve ir para o GitHub é tão importante quanto saber programar.',
      analogyTitle: 'O cofre privado que não vai para a montra',
      analogyBody:
        'Credenciais de base de dados (`.env`) e ficheiros Excel com nomes e moradas reais de clientes nunca podem ser publicados num repositório público (RGPD e segurança).',
      concepts: [
        'O ficheiro `.gitignore` lista nomes ou padrões (como `.env` ou `*_privados.xlsx`) que o Git deve ignorar.',
        'Os dados da Mercearia podem ir para o GitHub apenas porque são sintéticos (gerados por `src/gerar_dados.py` com semente 42).',
        'Com `cat .gitignore` vês logo o que já está protegido; com `echo "regra" >> .gitignore` acrescentas uma regra nova.',
        'O `.gitignore` só protege ficheiros ainda não gravados: se já foi para o histórico, precisa de `git rm --cached ficheiro` (e, se for senha, tem de ser trocada já).',
        'Nomes, moradas e contactos de clientes são dados pessoais protegidos pelo **RGPD**: nunca os ponhas num repositório.',
      ],
      referenceTitle: 'Regras essenciais de .gitignore para dados',
      referenceRows: [
        { syntax: '.env', meaning: 'Protege senhas de SQL e chaves de API', example: 'DATABASE_URL=...' },
        {
          syntax: '__pycache__/ e .venv/',
          meaning: 'Ignora caches e ambiente virtual Python',
          example: 'Ficheiros locais da máquina',
        },
        {
          syntax: '*.parquet / *_privados.xlsx',
          meaning: 'Ignora ficheiros brutos pesados ou com dados pessoais',
          example: 'Conformidade RGPD',
        },
      ],
      engine: 'git',
      exampleCode: `cat .gitignore
git init
git add .env
git status`,
      gitChallenge: {
        description:
          'Lê as regras atuais com `cat .gitignore`, acrescenta a proteção `"*.bak"` com `echo "*.bak" >> .gitignore` e confirma no fim com `cat .gitignore`.',
        starterCommands: `cat .gitignore
# Acrescenta abaixo a regra *.bak ao .gitignore e confirma com cat .gitignore
`,
        solutionCommands: `cat .gitignore
echo "*.bak" >> .gitignore
cat .gitignore`,
        hint: 'Escreve echo "*.bak" >> .gitignore',
        hints: [
          'Usa o comando `echo` com o operador `>>` para acrescentar uma nova linha ao fim do ficheiro `.gitignore`.',
          'A estrutura é `echo "<padrao>" >> .gitignore` seguida de `cat .gitignore` para confirmar.',
          'echo "*.bak" >> .gitignore\ncat .gitignore',
        ],
        validate: (state) => {
          const ok = state.gitignore.includes('*.bak');
          return {
            passed: ok,
            message: ok
              ? 'Regra *.bak adicionada! Ficheiros temporários de cópia nunca poluirão os teus commits.'
              : 'Usa echo "*.bak" >> .gitignore para adicionar a regra.',
          };
        },
      },
      quiz: {
        question:
          'Subiste por engano uma password num commit e depois adicionaste .env ao .gitignore. A password desapareceu do histórico antigo?',
        options: [
          'Sim, o .gitignore apaga-a de todos os commits antigos.',
          'Só desaparece depois do próximo git push.',
          'Sim, desde que faças um commit novo sem o ficheiro.',
          'Não: continua no histórico e tem de ser trocada já.',
        ],
        correctIndex: 3,
        explanation:
          'O histórico do Git é permanente: se uma chave foi publicada, considera-a comprometida e gera uma nova.',
      },
    },
    {
      id: 'git-04-branches',
      code: '04',
      title: 'Ramos (branches) e fusão (git merge)',
      estimatedMinutes: 20,
      hookQuestion:
        'Queres testar uma limpeza nova sobre `vendas_sujas.csv`, mas o relatório oficial da Mercearia no ramo `main` não pode parar — como trabalhas em segurança sem estragar a versão principal?',
      tldr: 'Cria um ramo com **`git switch -c <ramo>`**, grava lá o trabalho, volta com **`git switch main`** e integra com **`git merge <ramo>`**.',
      lede: 'Cria ramos isolados para desenvolver novas análises ou limpar dados sujos sem arriscar partir o ramo `main`.',
      analogyTitle: 'Fotocopiar a receita antes de testar um tempero novo',
      analogyBody:
        'No ramo `limpeza-dados` podes experimentar à vontade; quando tudo passa nos testes, regressas ao `main` e fazes `git merge`.',
      concepts: [
        '`git switch -c nome-do-ramo` cria um ramo novo e muda imediatamente para ele.',
        '`git branch` lista todos os ramos locais e assinala o ramo ativo com asterisco (`*`).',
        '`git switch main` seguido de `git merge nome-do-ramo` integra o trabalho validado no ramo principal.',
        'Um ramo é uma linha de trabalho paralela: podes experimentar sem estragar a versão que funciona no `main`.',
        'Se duas pessoas mudarem a mesma linha em ramos diferentes, o merge pára com um **conflito**: o Git marca as duas versões e és tu que escolhes qual fica.',
      ],
      referenceTitle: 'Gestão de ramos em Git',
      referenceRows: [
        { syntax: 'git branch', meaning: 'Lista os ramos existentes', example: '* main' },
        {
          syntax: 'git switch -c <ramo>',
          meaning: 'Cria e entra num novo ramo',
          example: 'git switch -c analise-setembro',
        },
        { syntax: 'git switch main', meaning: 'Volta ao ramo principal', example: 'git switch main' },
        {
          syntax: 'git merge <ramo>',
          meaning: 'Junta alterações de outro ramo no atual',
          example: 'git merge analise-setembro',
        },
      ],
      engine: 'git',
      exampleCode: `git init
git add .
git commit -m "Base estavel"
git switch -c feature-relatorio
git switch main
git merge feature-relatorio`,
      gitChallenge: {
        description:
          'Com o repositório já inicializado: 1) cria o ramo `"limpeza-pandas"` com `git switch -c limpeza-pandas`; 2) faz `git add .` e um commit nesse ramo; 3) volta a `main` e funde com `git merge limpeza-pandas`.',
        starterCommands: `# Arranque pronto (não precisas de mexer nesta linha):
git init

# 1) Cria o ramo limpeza-pandas, faz add + commit, volta a main e faz merge
`,
        solutionCommands: `git init
git switch -c limpeza-pandas
git add .
git commit -m "Adiciona limpeza de vendas sujas"
git switch main
git merge limpeza-pandas`,
        hint: 'Sequência: git switch -c limpeza-pandas -> git add . -> git commit -m "..." -> git switch main -> git merge limpeza-pandas',
        hints: [
          'Cria primeiro o ramo secundário, grava lá um commit, e só depois regressa ao `main` para fazer o merge.',
          'O `git merge` corre sempre dentro do ramo que vai RECEBER as alterações (`main`).',
          'git switch -c limpeza-pandas\ngit add .\ngit commit -m "Adiciona limpeza de vendas sujas"\ngit switch main\ngit merge limpeza-pandas',
        ],
        validate: (state, output) => {
          const ok =
            state.branches.includes('limpeza-pandas') &&
            state.commits.length >= 1 &&
            state.currentBranch === 'main' &&
            output.includes('Fast-forward');
          return {
            passed: ok,
            message: ok
              ? 'Fluxo completo de feature branch concluído e integrado em main.'
              : 'Verifica os passos: criar ramo limpeza-pandas, fazer commit, voltar a main e correr git merge limpeza-pandas.',
          };
        },
      },
      quiz: {
        question:
          'Em equipas no GitHub, qual é o mecanismo padrão para pedir revisão de um ramo antes de o fundir no main?',
        options: ['git clone', 'Pull Request (PR)', 'git stash', 'Merge direto no main'],
        correctIndex: 1,
        explanation:
          'Um Pull Request permite rever código, discutir queries SQL e correr verificações automáticas antes do merge.',
      },
    },
    {
      id: 'git-05-github-portfolio',
      code: '05',
      title: 'GitHub remoto e como montar um portefólio de analista',
      estimatedMinutes: 20,
      hookQuestion:
        'A análise da Mercearia está pronta no teu computador, mas nenhum recrutador a consegue ver — como a ligas ao GitHub e fazes o teu `README` brilhar em 60 segundos?',
      tldr: 'Associa o remoto com **`git remote add origin <url>`**, publica com **`git push -u origin main`** e explica tudo num **`README.md`** com números e gráfico.',
      lede: 'Publica o teu repositório com `git push` e estrutura um `README` executivo que recrutadores técnicos consigam avaliar em 60 segundos.',
      analogyTitle: 'O catálogo de obras aberto ao mercado de trabalho',
      analogyBody:
        'Se entregas a um recrutador uma caixa desarrumada de ficheiros soltos, ele fecha-a em 10 segundos. Um repositório no GitHub funciona como um catálogo de obras: na capa (`README`) vê o problema, os números-chave e um gráfico; dentro encontra o código pronto a reproduzir.',
      concepts: [
        '`git remote add origin <url>` liga o teu repositório local à página do GitHub.',
        '`git push -u origin main` publica os teus commits na nuvem e liga o ramo local ao remoto.',
        '`git pull` traz commits novos do GitHub para o teu computador antes de começares a trabalhar.',
        'Checklist de `README` forte: pergunta de negócio, fonte dos dados, 3–5 conclusões com números e gráfico, comandos para reproduzir e limitações.',
        'Reprodutibilidade: inclui um `requirements.txt` e usa caminhos relativos (`dados/vendas.csv`) em vez de `C:\\Users\\...`.',
      ],
      referenceTitle: 'Sincronização com GitHub',
      referenceRows: [
        {
          syntax: 'git remote add origin <url>',
          meaning: 'Associa repositório remoto no GitHub',
          example: 'https://github.com/user/mercearia.git',
        },
        {
          syntax: 'git push -u origin main',
          meaning: 'Envia commits locais para o GitHub',
          example: 'Publica o portefólio',
        },
        { syntax: 'git pull', meaning: 'Descarrega e integra novidades do remoto', example: 'Sincronizar noutro PC' },
      ],
      engine: 'git',
      exampleCode: `git init
git add .
git commit -m "Publica portefólio completo Mercearia do Bairro"
git remote add origin https://github.com/analista/mercearia-do-bairro.git
git push -u origin main`,
      gitChallenge: {
        description:
          'O teu repositório já tem o primeiro commit gravado no editor: liga o remoto `https://github.com/analista/mercearia.git` com `git remote add origin ...` e publica com `git push -u origin main`.',
        starterCommands: `# Repositório e 1.º commit já prontos (não precisas de repetir):
git init
git add .
git commit -m "Versao 1.0 do portefólio de análise de dados"

# Escreve abaixo: liga o remoto origin e envia o ramo main para o GitHub
`,
        solutionCommands: `git init
git add .
git commit -m "Versao 1.0 do portefólio de análise de dados"
git remote add origin https://github.com/analista/mercearia.git
git push -u origin main`,
        hint: 'Configura o remoto com git remote add origin https://github.com/analista/mercearia.git e envia com git push -u origin main.',
        hints: [
          'Primeiro diz ao Git qual é o endereço remoto (`origin`); depois envia os commits do ramo `main`.',
          'Usa `git remote add origin <url>` numa linha e `git push -u origin main` na seguinte.',
          'git remote add origin https://github.com/analista/mercearia.git\ngit push -u origin main',
        ],
        validate: (state) => {
          const ok = state.pushedBranches.includes('main') && Boolean(state.remoteUrl);
          return {
            passed: ok,
            message: ok
              ? `Portefólio publicado em ${state.remoteUrl} no ramo main.`
              : 'Garante que tens um commit gravado e corres git remote add origin ... seguido de git push -u origin main.',
          };
        },
      },
      quiz: {
        question: 'O que mais valoriza um recrutador ao abrir um projeto de Análise de Dados no teu GitHub?',
        options: [
          'Muitos ficheiros e pastas, para mostrar muito trabalho feito.',
          'Gráficos com muitas cores e efeitos 3D.',
          'Um README com a pergunta, o método e os resultados.',
          'O número de estrelas e seguidores do perfil.',
        ],
        correctIndex: 2,
        explanation:
          'Clareza de comunicação, rigor nos números e reprodutibilidade distinguem imediatamente um bom analista.',
      },
    },
  ],
};
