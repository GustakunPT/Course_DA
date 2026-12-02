// Cartões Relâmpago ("Explicado com calma") e um erro típico real para cada etapa da trilha Python.
// Os testes correm cada errorDemo no Pyodide e confirmam que o Python mostra a mensagem indicada.
import type { Lesson } from './types';

type Extra = Pick<Lesson, 'explained' | 'errorDemo'>;

export const pythonExplained: Record<string, Extra> = {
  'py-00-pensamento': {
    explained: [
      '**Ideia em 10s:** Programar é dar uma receita literal em 3 fases — **Entrada** (dados do talão), **Processamento** (contas e regras) e **Saída** (resultado no ecrã) — executada de cima para baixo.',
      '**Mini-exemplo:** Se escreves `unidades = 8`, `preco = 0.89` e `total = unidades * preco`, o Python guarda cada valor em memória e calcula `7.12` sem nunca te enganares na calculadora.',
      '**Armadilha:** Escrever um nome de variável ligeiramente diferente mais abaixo (ex.: `clientes` na linha 1 e `cliente` na linha 2) — o computador não adivinha gralhas e pára com `NameError`.',
      '**Na prática:** Segue o percurso sem saltar fases: **Negócio/KPIs → Python → SQL → Pandas → Estatística & BI → Portefólio**. Evita o *Tutorial Hell* (ver vídeos sem escrever código) e lê sempre a última linha de qualquer erro.',
    ],
    errorDemo: {
      code: 'clientes = 25\nprint(cliente)',
      message: "NameError: name 'cliente' is not defined",
      fix: 'Falta o "s" no fim: criaste `clientes`, mas pediste `cliente`. Confirma sempre a ortografia exata na última linha do erro.',
    },
  },
  'py-01-sintaxe': {
    explained: [
      '**Ideia em 10s:** O Python lê o script **de cima para baixo**, uma instrução por linha. `print(...)` escreve resultados no ecrã e tudo o que começa por `#` é um comentário humano que o computador ignora.',
      '**Mini-exemplo:** Repara na diferença entre `print("2 + 3")` e `print(2 + 3)`: com aspas o Python imprime o texto literal `2 + 3`; sem aspas faz a conta e imprime `5`.',
      '**Armadilha:** Trocar maiúsculas por minúsculas (`Print()` em vez de `print()`), esquecer fechar aspas/parênteses ou usar vírgula decimal (`0,25`) em vez de ponto (`0.25`).',
      '**Na prática:** Escreve comentários que expliquem o **porquê da regra de negócio** (`# Padaria paga IVA reduzido a 6%`), e quando surgir um erro lê primeiro a **última linha** — é lá que está a pista direta.',
    ],
    errorDemo: {
      code: 'Print("Bom dia")',
      message: "NameError: name 'Print' is not defined",
      fix: 'O Python distingue maiúsculas de minúsculas. `Print` com P grande não existe; usa `print("Bom dia")` em minúsculas.',
    },
  },
  'py-02-variaveis': {
    explained: [
      '**Ideia em 10s:** Uma variável é um **rótulo** ligado a um valor (`preco_pao = 0.25`). O sinal `=` significa **guardar** o lado direito no nome da esquerda — não é igualdade matemática.',
      '**Mini-exemplo:** O tipo decide o que o `+` faz: `2 + 2` (`int`) dá **`4`**, mas `"2" + "2"` (`str`) cola texto e dá **`"22"`**. Em `stock = stock - 3`, o lado direito corre primeiro e atualiza o mesmo rótulo.',
      '**Armadilha:** Tentar somar diretamente texto e número (`"Unidades: " + 3` dá `TypeError`), ou criar nomes que começam por dígitos (`1venda`) ou têm espaços.',
      '**Na prática:** Usa `snake_case` com a unidade no nome (`faturacao_eur`, `desconto_pct`, `preco_pao`) e confirma o tipo de qualquer coluna suspeita com `type(valor)`.',
    ],
    errorDemo: {
      code: 'quantidade = 3\nprint("Unidades: " + quantidade)',
      message: 'TypeError: can only concatenate str (not "int") to str',
      fix: 'Não se cola texto a um número com `+`. Converte com `str(quantidade)` ou usa uma f-string: `print(f"Unidades: {quantidade}")`.',
    },
  },
  'py-03-strings-conversoes': {
    explained: [
      '**Ideia em 10s:** Dados vindos de CSV ou teclados chegam quase sempre como **texto (`str`)**, mesmo quando parecem números (`"0,89"`). Antes de calcular, **limpas** com métodos e **convertemos** com `float()` ou `int()`.',
      '**Mini-exemplo:** Podes encadear limpezas numa linha: `"  2,35 ".strip().replace(",", ".")` devolve `"2.35"`. Depois `float(...)` transforma em `2.35`, e `f"{total:.2f} €"` mostra sempre 2 casas decimais.',
      '**Armadilha:** Esquecer de guardar o resultado (`nome.strip()` sem `nome = ...` deita a limpeza fora!) ou chamar `float("0,89")` sem trocar primeiro a vírgula por ponto.',
      '**Na prática:** Em pipelines de ingestão de dados, `.strip()` e `.replace(",", ".")` evitam que `" Pão "` e `"Pão"` partam um relatório em duas linhas separadas.',
    ],
    errorDemo: {
      code: 'preco = float("0,89")',
      message: "ValueError: could not convert string to float: '0,89'",
      fix: 'O Python só aceita ponto como separador decimal. Troca primeiro a vírgula: `float("0,89".replace(",", "."))` devolve `0.89`.',
    },
  },
  'py-04-condicoes': {
    explained: [
      '**Ideia em 10s:** `if`, `elif` e `else` testam perguntas de verdadeiro/falso (`True`/`False`) de cima para baixo e executam **apenas o primeiro bloco** (recuado 4 espaços) que for verdadeiro.',
      '**Mini-exemplo:** Com `total = 37.50`: `if total <= 20:` é falso, `elif total <= 50:` é verdadeiro e aplica **5%** — o `else` final já nem chega a correr. Combina regras com `and` (ambas) e `or` (pelo menos uma).',
      '**Armadilha:** Trocar `==` (comparar) por `=` (guardar), esquecer os dois pontos `:` no fim da linha do `if`, ou inverter a ordem dos escalões (testar `>= 20` antes de `>= 50` apanha o 60 no escalão errado!).',
      '**Na prática:** Testa sempre os **valores de fronteira** das regras de negócio (ex.: exatamente `20.00 €` e `50.00 €`) para garantir que nenhum cliente cai no escalão errado.',
    ],
    errorDemo: {
      code: 'total = 60\nif total >= 50\n    print("Oferta de saco")',
      message: "SyntaxError: expected ':'",
      fix: 'Falta o `:` no fim da linha do `if`. Cada `if`, `elif` e `else` termina com dois pontos, e o bloco seguinte recua 4 espaços.',
    },
  },
  'py-05-ciclo-for': {
    explained: [
      '**Ideia em 10s:** O ciclo `for` repete o mesmo bloco indentado para **cada elemento** de uma lista ou intervalo `range()`, evitando copiar e colar código dezenas de vezes.',
      '**Mini-exemplo:** Em `for v in vendas:`, `v` recebe cada venda diária uma a uma. `range(1, 101)` gera de 1 até **100** (o limite direito fica de fora), e `descontos.append(5)` junta `5` ao fim da lista vazia.',
      '**Armadilha:** Esquecer a indentação de 4 espaços dentro do `for` (`IndentationError`), ou inicializar `soma = 0` **dentro** do ciclo (o que apaga o acumulado em todas as voltas!).',
      '**Na prática:** Cria sempre acumuladores (`total = 0`, `maior = vendas[0]`, `descontos = []`) **antes** do `for` e usa o singular no nome da variável (`for venda in vendas:`) para ler o código como uma frase.',
    ],
    errorDemo: {
      code: 'vendas = [120, 80, 250]\nfor venda in vendas:\nprint(venda)',
      message: 'IndentationError: expected an indented block',
      fix: 'O corpo do `for` tem de estar indentado com **4 espaços**. Sem indentação o Python não sabe que linhas devem repetir.',
    },
  },
  'py-06-while': {
    explained: [
      '**Ideia em 10s:** Usa `while condicao:` quando **não sabes à partida quantas voltas** vão ser precisas — o ciclo continua enquanto a condição continuar verdadeira (`True`).',
      '**Mini-exemplo:** Começas com `saldo = 100` e `semanas = 0`. A cada volta de `while saldo < 500:`, somas `saldo += 35` (acumulador) e `semanas += 1` (contador) até ultrapassar a meta.',
      '**Armadilha:** Esquecer de atualizar a variável da condição dentro do `while` (ciclo infinito!) ou esquecer de inicializar o contador (`semanas = 0`) antes do ciclo (`NameError`).',
      '**Na prática:** Em análise de dados real, `while` aparece ao paginar APIs (*"enquanto existir próxima página, descarrega mais vendas"*) e em simulações financeiras de caixa e stock.',
    ],
    errorDemo: {
      code: 'saldo = 100\nwhile saldo < 500:\n    saldo += 40\n    semanas += 1',
      message: "NameError: name 'semanas' is not defined",
      fix: '`semanas += 1` precisa de um valor inicial antes de somar. Cria o contador fora do ciclo com `semanas = 0`.',
    },
  },
  'py-07-listas-colecoes': {
    explained: [
      '**Ideia em 10s:** Uma **lista** guarda valores ordenados entre `[]`: o primeiro item está na posição `[0]`, o último em `[-1]`, e fatias como `lista[:3]` recortam subconjuntos sem destruir a original.',
      '**Mini-exemplo:** Com `precos = [0.25, 0.89, 2.35, 7.50]`, `[p for p in precos if p > 1.50]` filtra para `[2.35, 7.50]` numa só linha, e `sorted(precos, reverse=True)` devolve nova lista do maior para o menor.',
      '**Armadilha:** Aceder a uma posição que não existe (`vendas[3]` numa lista de 3 itens dá `IndexError`) ou escrever `nova = lista.sort()` — `.sort()` altera no sítio e devolve **`None`**!',
      '**Na prática:** Combina listas com `set(lista)` para contar itens únicos rapidamente e usa list comprehensions curtas para aplicar IVA ou filtrar valores sem ciclos extensos.',
    ],
    errorDemo: {
      code: 'vendas = [120, 80, 250]\nprint(vendas[3])',
      message: 'IndexError: list index out of range',
      fix: 'Uma lista com 3 elementos ocupa as posições `0`, `1` e `2`. A posição `3` não existe — para o último elemento usa `vendas[-1]`.',
    },
  },
  'py-08-dicionarios': {
    explained: [
      '**Ideia em 10s:** Um **dicionário** (`{chave: valor}`) liga nomes únicos a valores — em vez de procurar pela posição `[0]`, consultas diretamente pela etiqueta `precos["Azeite"]` em tempo instantâneo.',
      '**Mini-exemplo:** Com pares num talão `[("Pão", 4), ("Pão", 2)]`, o desempacotamento `for prod, qtd in talao:` separa logo cada par, e `totais[prod] = totais.get(prod, 0) + qtd` acumula `{"Pão": 6}` sem falhar na 1.ª ocorrência.',
      '**Armadilha:** Aceder diretamente a `precos["Chocolate"]` quando a chave ainda não existe rebenta com `KeyError`. Usa sempre `.get(chave, 0)` para devolver um valor seguro por omissão.',
      '**Na prática:** Dicionários são a forma mais rápida em Python puro para cruzar códigos de produto com preços e descobrir campeões de vendas com `max(totais, key=totais.get)`.',
    ],
    errorDemo: {
      code: 'precos = {"Pão": 0.25, "Leite": 0.89}\nprint(precos["Café"])',
      message: "KeyError: 'Café'",
      fix: 'A chave `"Café"` não existe no dicionário. Usa `precos.get("Café", 0.0)` para devolver um valor seguro em vez de partir o script.',
    },
  },
  'py-09-funcoes': {
    explained: [
      '**Ideia em 10s:** Uma **função** (`def nome(param):`) empacota uma regra reutilizável com nome próprio: defines uma vez e chamas com quaisquer valores, devolvendo o resultado via `return`.',
      '**Mini-exemplo:** Em `def aplicar_iva(valor, taxa=0.23): return round(valor * (1 + taxa), 2)`, `valor` é obrigatório e `taxa` é opcional — `aplicar_iva(10)` dá `12.3` e `aplicar_iva(10, 0.06)` dá `10.6`.',
      '**Armadilha:** Usar `print()` dentro da função e esquecer o `return`: o texto aparece no ecrã, mas quem guardou `total = aplicar_iva(10)` recebe **`None`**! Também dá `TypeError` se omitires um argumento obrigatório.',
      '**Na prática:** Variáveis criadas dentro da função ficam isoladas lá dentro — funções pequenas e puras são fáceis de testar e formam o núcleo de qualquer pipeline de limpeza de dados.',
    ],
    errorDemo: {
      code: 'def aplicar_iva(valor, taxa=0.23):\n    return round(valor * (1 + taxa), 2)\n\nprint(aplicar_iva())',
      message: "TypeError: aplicar_iva() missing 1 required positional argument: 'valor'",
      fix: '`valor` não tem valor por omissão, logo é obrigatório. Chama a função passando um número: `aplicar_iva(10)`.',
    },
  },
  'py-11-revisao': {
    explained: [
      '**Ideia em 10s:** Numa revisão integrada, o segredo é **dividir o problema em blocos pequenos** — função de formatação, ciclo acumulador no carrinho, regra `if/elif/else` de desconto e arredondamento final.',
      '**Mini-exemplo:** Num único ciclo `for produto, quantidade, preco in carrinho:` podes somar `subtotal += quantidade * preco`, acumular `unidades_por_categoria` com `.get()` e preencher `produtos_caros` com `.append()`.',
      '**Armadilha:** Usar uma variável antes de a calcular (ou escrever resultados fixos como `total = 23.05` à mão) — a correção testa o teu código com carrinhos novos e deteta logo valores chumbados.',
      '**Na prática:** Antes de fechar qualquer script de análise, testa-o com 2 casos extremos (um carrinho de 1 artigo barato e outro acima de 50 €) para confirmar que todas as faixas funcionam.',
    ],
    errorDemo: {
      code: 'subtotal = 24.26\ntotal = round(subtotal * (1 - desconto_pct / 100), 2)',
      message: "NameError: name 'desconto_pct' is not defined",
      fix: 'O Python corre de cima para baixo: tens de definir `desconto_pct` (com o bloco `if / elif / else`) antes da linha que calcula `total`.',
    },
  },
  'py-10-caixa-csv': {
    explained: [
      '**Ideia em 10s:** `csv.DictReader(f)` lê o cabeçalho do CSV e entrega cada uma das 5 078 vendas como um dicionário pronto a consultar por nome de coluna (`v["produto"]`, `v["preco"]`).',
      '**Mini-exemplo:** Dentro de `for v in vendas:`, converte logo `qtd = int(v["quantidade"])` e `sub = qtd * float(v["preco"])`; depois acumula em `unidades_por_produto` e `faturacao_por_dia` com `.get(..., 0)`.',
      '**Armadilha:** Esquecer que **tudo num CSV chega como texto (`str`)**! Multiplicar `v["quantidade"] * v["preco"]` sem converter para `int` e `float` rebenta com `TypeError` (ou repete texto se só converteres um deles!).',
      '**Na prática:** Os 4 totais oficiais desta Caixa Registadora (**26 902,89 €**, **Leite**, **2025-09-14**, **5,30 €/linha**) são a tua folha de conferência: vais reencontrá-los ao cêntimo em SQL e Pandas.',
    ],
    errorDemo: {
      code: 'linha = {"quantidade": "3", "preco": "0.89"}\nsub = linha["quantidade"] * linha["preco"]',
      message: "TypeError: can't multiply sequence by non-int of type 'str'",
      fix: 'As colunas lidas de um CSV vêm sempre como texto (`str`). Converte primeiro com `int(linha["quantidade"]) * float(linha["preco"])`.',
    },
  },
};
