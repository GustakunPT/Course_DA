// Cartões Relâmpago ("Explicado com calma") e erro típico real para cada etapa da trilha Git.
// Cada errorDemo reproduz uma mensagem real devolvida pelo simulador Git (gitEngine.ts).
import type { Lesson } from './types';

type Extra = Pick<Lesson, 'explained' | 'errorDemo'>;

export const gitExplained: Record<string, Extra> = {
  'git-01-init-status': {
    explained: [
      '**Ideia em 10s:** O `git init` cria a pasta oculta `.git` que guarda o histórico do projeto, e o `git status` mostra em tempo real o que mudou desde a última versão gravada.',
      '**Mini-exemplo:** Numa pasta nova com `src/caixa.py` e `sql/02_perguntas_negocio.sql`, corres `pwd` para confirmar o caminho, `git init` uma só vez e `git status` para ver os ficheiros por preparar.',
      '**Armadilha:** Correr comandos `git status` ou `git add` antes de inicializar o repositório (ou na pasta errada do computador), gerando o aviso `fatal: não existe repositório git aqui`.',
      '**Na prática:** Em equipas de dados, `git status` funciona como cinto de segurança: corre-o sempre antes de adicionar ou gravar ficheiros para não misturar análises diferentes.',
    ],
    errorDemo: {
      code: 'git status',
      message: 'fatal: não existe repositório git aqui. Corre primeiro: git init',
      fix: 'Inicializa o repositório uma única vez na raiz do projeto com `git init` e só depois corre `git status`.',
    },
  },
  'git-02-add-commit': {
    explained: [
      '**Ideia em 10s:** Gravar no Git tem dois passos separados: `git add` escolhe os ficheiros que entram na caixa (*staging*) e `git commit -m "..."` sela essa fotografia no histórico.',
      '**Mini-exemplo:** Alteraste 2 ficheiros, mas só a query SQL está pronta: fazes `git add sql/02_perguntas_negocio.sql`, depois `git commit -m "Fecha consultas de faturação por cidade"` e confirmas com `git log`.',
      '**Armadilha:** Correr `git commit -m "..."` sem ter feito `git add` primeiro, ou escrever mensagens vagas como `"update"` que não ajudam ninguém quando for preciso auditar um erro.',
      '**Na prática:** Commits pequenos e focados permitem reverter uma única alteração partida sem perder o resto do trabalho do dia.',
    ],
    errorDemo: {
      code: 'git init\ngit commit -m "Atualiza caixa"',
      message: 'Nada preparado para commit. Usa git add primeiro.',
      fix: 'Prepara primeiro os ficheiros com `git add .` (ou `git add <ficheiro>`) antes de correr `git commit -m "Mensagem clara"`.',
    },
  },
  'git-03-gitignore': {
    explained: [
      '**Ideia em 10s:** O ficheiro `.gitignore` é a lista negra do projeto: tudo o que combinar com as suas regras fica bloqueado fora dos commits, protegendo senhas e dados pessoais.',
      '**Mini-exemplo:** Com `.env` e `*_privados.xlsx` dentro do `.gitignore`, mesmo quando corres `git add .` o Git ignora automaticamente credenciais e folhas Excel com moradas reais de clientes.',
      '**Armadilha:** Achar que adicionar um ficheiro ao `.gitignore` apaga versões antigas já enviadas no passado — o `.gitignore` só protege ficheiros novos; qualquer senha já publicada tem de ser trocada imediatamente.',
      '**Na prática:** Em projetos de análise sujeitos ao **RGPD**, o `.gitignore` é configurado logo no dia 1 para travar ficheiros `.env`, `.venv/`, checkpoints de Jupyter e exportações brutas com dados pessoais.',
    ],
    errorDemo: {
      code: 'git init\ngit add .env',
      message: 'Aviso: ".env" está protegido pelo .gitignore e não foi adicionado.',
      fix: 'É exatamente assim que o `.gitignore` te protege! Nunca forces a entrada de `.env` nem de ficheiros com dados reais de clientes num repositório.',
    },
  },
  'git-04-branches': {
    explained: [
      '**Ideia em 10s:** Um **ramo (branch)** é uma linha de trabalho paralela onde testas limpezas ou análises novas sem tocar na versão estável que vive no ramo `main`.',
      '**Mini-exemplo:** Corres `git switch -c limpeza-pandas`, fazes `git add .` e `git commit -m "..."` dentro desse ramo; quando tudo está validado, voltas com `git switch main` e juntas com `git merge limpeza-pandas`.',
      '**Armadilha:** Tentar mudar para um ramo novo usando `git switch limpeza` sem a opção `-c`, ou fazer `git merge` ainda dentro do ramo secundário em vez de voltar primeiro ao `main`.',
      '**Na prática:** Em empresas, o ramo `main` está protegido: cada tarefa nasce num ramo próprio e só entra em produção depois de revisão num **Pull Request (PR)**.',
    ],
    errorDemo: {
      code: 'git init\ngit switch limpeza',
      message: "fatal: ramo 'limpeza' não existe. Usa git switch -c limpeza para criar.",
      fix: 'Para criar e entrar num ramo que ainda não existe, acrescenta a flag `-c`: `git switch -c limpeza`.',
    },
  },
  'git-05-github-portfolio': {
    explained: [
      '**Ideia em 10s:** O comando `git remote add origin <url>` liga o teu repositório local ao GitHub, e `git push -u origin main` publica os commits para qualquer recrutador ver e reproduzir.',
      '**Mini-exemplo:** Depois de gravar pelo menos 1 commit local, ligas o remoto (`git remote add origin https://github.com/analista/mercearia.git`) e envias o histórico com `git push -u origin main`.',
      '**Armadilha:** Tentar fazer `git push` num repositório sem nenhum commit gravado, ou publicar código com caminhos absolutos (`C:\\Users\\...`) que rebenta no computador de quem avalia o portefólio.',
      '**Na prática:** Um recrutador decide em **60 segundos** pelo teu `README.md`: abre logo com a pergunta de negócio, 3–4 números-chave, um gráfico limpo e instruções simples para correr o projeto.',
    ],
    errorDemo: {
      code: 'git init\ngit push -u origin main',
      message: 'erro: faz pelo menos um commit antes de enviar para o GitHub.',
      fix: 'O `git push` envia commits gravados, não ficheiros soltos. Faz primeiro `git add .` e `git commit -m "Versão inicial"` antes do push.',
    },
  },
};
