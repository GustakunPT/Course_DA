import type { PythonCheckSpec } from '../engines/pythonEngine';
import type { GitRepoState } from '../engines/gitEngine';

export type EngineKind = 'python' | 'sql' | 'git' | 'projeto';

export interface ChallengeCheckpoint {
  title: string;
  description: string;
  checkIndices: number[];
}

export interface ProjectKit {
  title: string;
  question: string;
  source: string;
  license: string;
  why: string;
}

export interface ProjectMicroStep {
  title: string;
  minutes: number;
  items: string[];
}

/** Etapa que o aluno faz no seu computador: a app só guarda a lista, a grelha e o link. */
export interface ProjectSpec {
  entregaveis: string[];
  lista: string[];
  grelha: { criterio: string; bom: string; aMelhorar: string }[];
  pedirLinkGithub?: boolean;
  kits?: ProjectKit[];
  microSteps?: ProjectMicroStep[];
  pitchSeconds?: number;
}

export interface ReferenceRow {
  syntax: string;
  meaning: string;
  example: string;
}

export interface SqlChallengeSpec {
  /** Nome curto do exercício de treino; o desafio principal não precisa. */
  title?: string;
  description: string;
  starterSql: string;
  solutionSql: string;
  hint: string;
  hints?: string[];
  validate: (columns: string[], rows: (string | number | null)[][]) => { passed: boolean; message: string };
}

export interface PythonChallengeSpec {
  /** Nome curto do exercício de treino; o desafio principal não precisa. */
  title?: string;
  description: string;
  starterCode: string;
  solutionCode: string;
  checks: PythonCheckSpec[];
  hints?: string[];
  successInsight?: string;
  checkpoints?: ChallengeCheckpoint[];
}

export interface GitChallengeSpec {
  /** Nome curto do exercício de treino; o desafio principal não precisa. */
  title?: string;
  description: string;
  starterCommands: string;
  solutionCommands: string;
  hint: string;
  hints?: string[];
  validate: (state: GitRepoState, output: string) => { passed: boolean; message: string };
}

export interface QuizSpec {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MissionSpec {
  recipient: string;
  prompt: string;
  objection: string;
  review: string;
}

export interface Lesson {
  mission?: MissionSpec;
  id: string;
  code: string;
  title: string;
  lede: string;
  hookQuestion?: string;
  tldr?: string;
  analogyTitle: string;
  analogyBody: string;
  concepts: string[];
  beginnerSteps?: string[];
  proPractice?: string;
  commonPitfall?: string;
  /** Explicação mais longa, em parágrafos, para quem nunca programou. */
  explained?: string[];
  /** Um erro típico: o código que o provoca, a mensagem do Python e como corrigir. */
  errorDemo?: { code: string; message: string; fix: string };
  referenceTitle: string;
  referenceRows: ReferenceRow[];
  engine: EngineKind;
  exampleCode: string;
  pythonChallenge?: PythonChallengeSpec;
  /** Ficheiros de /dados/ (além dos CSV da Mercearia) que o motor Python carrega a pedido para esta etapa. */
  ficheirosDados?: string[];
  /** Exercícios de treino extra (opcionais): repetem o conceito com outros dados. */
  practice?: PythonChallengeSpec[];
  /** Exercícios de treino SQL extra (não contam para o progresso). */
  practiceSql?: SqlChallengeSpec[];
  /** Exercícios de treino Git extra (não contam para o progresso). */
  practiceGit?: GitChallengeSpec[];
  sqlChallenge?: SqlChallengeSpec;
  gitChallenge?: GitChallengeSpec;
  projectSpec?: ProjectSpec;
  quiz: QuizSpec;
  /** Perguntas extra de revisão; só a primeira (quiz) conta para o progresso. */
  moreQuiz?: QuizSpec[];
  /** Tempo estimado em minutos para concluir a etapa (leitura + prática + quiz). */
  estimatedMinutes?: number;
}

export interface Track {
  id: string;
  shortTitle: string;
  fullTitle: string;
  summary: string;
  engineLabel: string;
  lessons: Lesson[];
}

export interface CheatsheetEntry {
  category: 'Python' | 'SQL' | 'Pandas' | 'NumPy & Gráficos' | 'Estatística' | 'Git' | 'BI & DAX' | 'Excel';
  topic: string;
  syntax: string;
  description: string;
  whenToUse?: string;
  gotcha?: string;
  tryEngine?: EngineKind;
  trySnippet?: string;
}
