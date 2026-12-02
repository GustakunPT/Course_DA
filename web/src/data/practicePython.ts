// Exercícios de treino da trilha Python: repetem o conceito de cada etapa com outros dados.
// São opcionais: o progresso da etapa continua a depender só do desafio principal.
// As verificações com correr_com(...) voltam a correr o código com outros valores,
// por isso só passa quem escreve a lógica (e não o resultado à mão).
import type { PythonChallengeSpec } from './types';

export const pythonPractice: Record<string, PythonChallengeSpec[]> = {
  'py-01-sintaxe': [
    {
      title: 'Talão do café',
      description:
        'Guarda em cafes o número 3 e em preco_cafe o valor 0.70. Guarda em total_cafes a multiplicação das duas variáveis e mostra-o com print().',
      starterCode: `# Escreve aqui o teu código
cafes = None
preco_cafe = None
total_cafes = None
`,
      solutionCode: `cafes = 3
preco_cafe = 0.70
total_cafes = cafes * preco_cafe
print(total_cafes)`,
      hints: [
        'Guarda primeiro a quantidade e o preço unitário em duas variáveis separadas, e depois calcula o total usando essas variáveis.',
        'Em Python os decimais usam ponto em vez de vírgula, e a multiplicação faz-se com o operador *.',
        'Define cafes = 3, preco_cafe = 0.70 e total_cafes = cafes * preco_cafe, e termina com print(total_cafes).',
      ],
      successInsight:
        'Calcular totais a partir de variáveis permite à Mercearia do Bairro atualizar o preço do café num único sítio sem refazer todas as contas.',
      checks: [
        {
          label: 'Guarda cafes e preco_cafe com os valores pedidos',
          expr: 'cafes == 3 and math.isclose(preco_cafe, 0.70)',
          actualExpr: '(cafes, preco_cafe)',
          hint: 'Números decimais usam ponto: 0.70.',
        },
        {
          label: 'Calcula total_cafes a partir das variáveis',
          expr: 'math.isclose(total_cafes, 2.10) and math.isclose(correr_com(cafes=5)["total_cafes"], 3.50)',
          actualExpr: 'total_cafes',
          hint: 'Escreve total_cafes = cafes * preco_cafe (e não o resultado à mão).',
        },
      ],
    },
    {
      title: 'Cartaz da porta',
      description: 'Guarda em horario o texto exato "Aberto das 8h às 20h" e em horas_abertas o resultado de 20 - 8.',
      starterCode: `horario = None
horas_abertas = None
print(horario, horas_abertas)`,
      solutionCode: `horario = "Aberto das 8h às 20h"
horas_abertas = 20 - 8
print(horario, horas_abertas)`,
      hints: [
        'Distingue texto (sempre entre aspas) de contas numéricas (escritas sem aspas).',
        'A variável horario guarda uma string exata com acentos e maiúsculas; horas_abertas guarda uma subtração entre inteiros.',
        'Escreve horario = "Aberto das 8h às 20h" e horas_abertas = 20 - 8.',
      ],
      successInsight:
        'Separar mensagens de aviso (texto) de métricas de operação (números) evita erros na hora de somar turnos na Mercearia.',
      checks: [
        {
          label: 'Guarda horario com o texto exato',
          expr: 'horario == "Aberto das 8h às 20h"',
          actualExpr: 'horario',
          hint: 'O texto vai entre aspas e tem de ser igual, incluindo acentos e maiúsculas.',
        },
        {
          label: 'Calcula horas_abertas como número inteiro',
          expr: 'horas_abertas == 12 and isinstance(horas_abertas, int)',
          actualExpr: 'horas_abertas',
          hint: 'Sem aspas: 20 - 8 é uma conta, "20 - 8" seria texto.',
        },
      ],
    },
  ],
  'py-02-variaveis': [
    {
      title: 'Tipos à prova',
      description:
        'Guarda em tipo_preco o tipo de 2.35, em tipo_qtd o tipo de 4 e em tipo_codigo o tipo de "4". Usa type(...).__name__ para obter o nome do tipo em texto.',
      starterCode: `tipo_preco = None
tipo_qtd = None
tipo_codigo = None
print(tipo_preco, tipo_qtd, tipo_codigo)`,
      solutionCode: `tipo_preco = type(2.35).__name__
tipo_qtd = type(4).__name__
tipo_codigo = type("4").__name__
print(tipo_preco, tipo_qtd, tipo_codigo)`,
      hints: [
        'A função type(...) diz-te de que tipo é um valor; juntar .__name__ devolve esse nome em texto simples.',
        'Passa cada um dos três valores (o decimal, o inteiro e o dígito entre aspas) para type(...).__name__.',
        'Usa type(2.35).__name__, type(4).__name__ e type("4").__name__.',
      ],
      successInsight:
        'Confirmar o tipo dos dados antes de fazer contas evita somar códigos de barras como se fossem euros no inventário da loja.',
      checks: [
        {
          label: 'Identifica o tipo decimal em tipo_preco',
          expr: 'tipo_preco == "float"',
          actualExpr: 'tipo_preco',
          hint: 'type(2.35).__name__ devolve o nome do tipo.',
        },
        {
          label: 'Identifica corretamente tipo_qtd e tipo_codigo',
          expr: 'tipo_qtd == "int" and tipo_codigo == "str"',
          actualExpr: '(tipo_qtd, tipo_codigo)',
          hint: 'Com aspas, "4" é texto (str), mesmo tendo só algarismos.',
        },
      ],
    },
    {
      title: 'Cesto da fruta',
      description:
        'Guarda em kg_macas o valor 1.5 e em preco_kg o valor 2.10. Guarda em custo o preço do cesto (kg_macas * preco_kg) e em custo_arredondado o custo com round(..., 2).',
      starterCode: `kg_macas = 1.5
preco_kg = 2.10
custo = None
custo_arredondado = None
print(custo, custo_arredondado)`,
      solutionCode: `kg_macas = 1.5
preco_kg = 2.10
custo = kg_macas * preco_kg
custo_arredondado = round(custo, 2)
print(custo, custo_arredondado)`,
      hints: [
        'Multiplica o peso pelo preço por quilo e só depois arredonda o resultado para cêntimos.',
        'Usa as variáveis kg_macas e preco_kg na conta para que o cálculo funcione com qualquer pesagem.',
        'Escreve custo = kg_macas * preco_kg e custo_arredondado = round(custo, 2).',
      ],
      successInsight:
        'Na balança da frutaria, arredondar sempre a duas casas decimais garante que o talão bate certo até ao último cêntimo.',
      checks: [
        {
          label: 'Calcula custo_arredondado com 2 casas decimais',
          expr: 'custo_arredondado == 3.15',
          actualExpr: 'custo_arredondado',
          hint: 'round(custo, 2) arredonda a 2 casas decimais.',
        },
        {
          label: 'A conta recalcula automaticamente com outros pesos e preços',
          expr: 'correr_com(kg_macas=2, preco_kg=2.50)["custo_arredondado"] == 5.0',
          actualExpr: 'correr_com(kg_macas=2, preco_kg=2.50).get("custo_arredondado")',
          hint: 'Escreve custo = kg_macas * preco_kg.',
        },
      ],
    },
  ],
  'py-03-strings-conversoes': [
    {
      title: 'Caça ao Bug: preço sujo do CSV',
      description:
        'Em preco_texto tens " 3,40 " (com espaços e vírgula). Corrige os 2 bugs no código abaixo para converter para número em preco e formatar etiqueta como "Café: 3.40 €" (com 2 casas decimais).',
      starterCode: `# Caça ao Bug: este código falha na vírgula e na formatação do preço
preco_texto = " 3,40 "

preco = float(preco_texto.strip())  # Bug 1: falta trocar a vírgula por ponto antes de float()
etiqueta = f"Café: {preco} €"       # Bug 2: faltam as 2 casas decimais na f-string
print(preco, etiqueta)`,
      solutionCode: `preco_texto = " 3,40 "

preco = float(preco_texto.strip().replace(",", "."))
etiqueta = f"Café: {preco:.2f} €"
print(preco, etiqueta)`,
      hints: [
        'O Python só converte texto para float se o separador decimal for ponto, nunca vírgula.',
        'Encadeia .strip() com .replace(",", ".") antes de chamar float(...), e acrescenta :.2f dentro das chavetas da f-string.',
        'Usa preco = float(preco_texto.strip().replace(",", ".")) e etiqueta = f"Café: {preco:.2f} €".',
      ],
      successInsight:
        'Quase todos os ficheiros de fornecedores portugueses trazem vírgulas e espaços a mais — limpar logo à entrada poupa horas na faturação.',
      checks: [
        {
          label: 'Converte preco para número decimal (float)',
          expr: 'isinstance(preco, float) and math.isclose(preco, 3.4)',
          actualExpr: 'preco',
          hint: 'Primeiro .strip(), depois .replace(",", ".") e só no fim float(...).',
        },
        {
          label: 'Formata etiqueta com 2 casas decimais',
          expr: 'etiqueta == "Café: 3.40 €"',
          actualExpr: 'etiqueta',
          hint: 'Usa f"Café: {preco:.2f} €".',
        },
        {
          label: 'Funciona corretamente com outros textos de preço',
          expr: 'correr_com(preco_texto=" 12,5 ")["etiqueta"] == "Café: 12.50 €"',
          actualExpr: 'correr_com(preco_texto=" 12,5 ").get("etiqueta")',
          hint: 'Calcula a partir de preco_texto em vez de escrever o número à mão.',
        },
      ],
    },
    {
      title: 'Nome do cliente',
      description:
        'Em nome_bruto tens "  ana SILVA ". Guarda em nome_limpo o nome sem espaços nas pontas e com cada palavra a começar por maiúscula (.title()), e em iniciais as duas iniciais ("AS").',
      starterCode: `nome_bruto = "  ana SILVA "

nome_limpo = None
iniciais = None
print(nome_limpo, iniciais)`,
      solutionCode: `nome_bruto = "  ana SILVA "

nome_limpo = nome_bruto.strip().title()
partes = nome_limpo.split()
iniciais = partes[0][0] + partes[-1][0]
print(nome_limpo, iniciais)`,
      hints: [
        'Limpa primeiro o nome completo e só depois separa-o em palavras para ir buscar a primeira letra de cada uma.',
        'Usa .strip().title() para normalizar o nome e .split() para obter a lista de palavras.',
        'Depois de partes = nome_limpo.split(), junta partes[0][0] + partes[-1][0] em iniciais.',
      ],
      successInsight:
        'Padronizar nomes no registo de clientes impede fichas duplicadas quando alguém escreve "ana SILVA" num dia e "Ana Silva" no outro.',
      checks: [
        {
          label: 'Limpa espaços e capitaliza nome_limpo',
          expr: 'nome_limpo == "Ana Silva"',
          actualExpr: 'nome_limpo',
          hint: 'nome_bruto.strip().title().',
        },
        {
          label: 'Extrai as iniciais corretas, também com outros nomes',
          expr: 'iniciais == "AS" and correr_com(nome_bruto=" rui costa ")["iniciais"] == "RC"',
          actualExpr: '(iniciais, correr_com(nome_bruto=" rui costa ").get("iniciais"))',
          hint: 'Usa .split() para separar as palavras e [0] para a primeira letra de cada uma.',
        },
      ],
    },
  ],
  'py-04-condicoes': [
    {
      title: 'Caça ao Bug: portes de envio',
      description:
        'Calcula portes para uma encomenda de total euros: até 15 € custa 3.50 €, até 40 € custa 1.50 € e acima de 40 € é grátis (0). Corrige a ordem das condições e os sinais nos limites para calcular portes e total_a_pagar.',
      starterCode: `# Caça ao Bug: a ordem do if/elif e os limites (< vs <=) têm erros
total = 22.0

if total < 40:        # Bug 1: esta faixa apanha também encomendas até 15 €!
    portes = 1.50
elif total < 15:      # Bug 2: "até 15 €" e "até 40 €" incluem o valor exato (<=)
    portes = 3.50
else:
    portes = 0

total_a_pagar = total + portes
print(portes, total_a_pagar)`,
      solutionCode: `total = 22.0

if total <= 15:
    portes = 3.50
elif total <= 40:
    portes = 1.50
else:
    portes = 0

total_a_pagar = total + portes
print(portes, total_a_pagar)`,
      hints: [
        'Num if/elif, o Python para na primeira condição verdadeira — testa primeiro a faixa mais restrita (mais pequena).',
        'A expressão "até X €" significa menor ou igual (<=), não estritamente menor (<).',
        'Começa por if total <= 15: portes = 3.50, seguido de elif total <= 40: portes = 1.50 e else: portes = 0.',
      ],
      successInsight:
        'Regras de portes com limites bem testados evitam cobrar entregas erradas quando uma encomenda calha exatamente nos 15 € ou 40 €.',
      checks: [
        {
          label: 'Calcula portes e total_a_pagar para a encomenda de exemplo',
          expr: 'math.isclose(portes, 1.5) and math.isclose(total_a_pagar, 23.5)',
          actualExpr: '(portes, total_a_pagar)',
          hint: 'Verifica em que faixa cai a encomenda de 22 € e soma os portes ao total.',
        },
        {
          label: 'Respeita todos os limites das faixas de portes',
          expr: '[correr_com(total=t)["portes"] for t in (15, 40, 41)] == [3.5, 1.5, 0]',
          actualExpr: '[correr_com(total=t).get("portes") for t in (15, 40, 41)]',
          hint: 'Usa <= nos limites: "até 15 €" inclui os 15 e "até 40 €" inclui os 40.',
        },
      ],
    },
    {
      title: 'Cartão de cliente',
      description:
        'Um cliente tem desconto de 10% se tiver cartao (True/False) e compras_mes >= 4, ou se for funcionario. Guarda em tem_desconto o resultado (True/False).',
      starterCode: `cartao = True
compras_mes = 5
funcionario = False

tem_desconto = None
print(tem_desconto)`,
      solutionCode: `cartao = True
compras_mes = 5
funcionario = False

tem_desconto = (cartao and compras_mes >= 4) or funcionario
print(tem_desconto)`,
      hints: [
        'Traduz a frase para dois critérios combinados: um critério duplo (cartão e mínimo de compras) ou o estatuto de funcionário.',
        'Usa os operadores lógicos and e or, agrupando a condição do cartão entre parênteses para ficar explícita.',
        'Escreve tem_desconto = (cartao and compras_mes >= 4) or funcionario.',
      ],
      successInsight:
        'Expressar regras de fidelização numa única expressão booleana clara facilita auditar quem recebe desconto na caixa.',
      checks: [
        {
          label: 'Avalia corretamente tem_desconto para este cliente',
          expr: 'tem_desconto is True',
          actualExpr: 'tem_desconto',
          hint: 'Junta as condições com and e or, com parênteses.',
        },
        {
          label: 'Funciona corretamente com outros perfis de cliente',
          expr: 'correr_com(compras_mes=3)["tem_desconto"] is False and correr_com(cartao=False, funcionario=True)["tem_desconto"] is True and correr_com(cartao=False)["tem_desconto"] is False',
          actualExpr:
            '(correr_com(compras_mes=3).get("tem_desconto"), correr_com(cartao=False, funcionario=True).get("tem_desconto"))',
          hint: 'Combina (cartao and compras_mes >= 4) com or funcionario.',
        },
      ],
    },
  ],
  'py-05-ciclo-for': [
    {
      title: 'Caça ao Bug: contar o pão',
      description:
        'Em talao tens os produtos de um dia. O ciclo for abaixo tem um bug clássico no acumulador — corrige-o para contar corretamente em quantos_pao quantas vezes aparece "Pão".',
      starterCode: `# Caça ao Bug: o contador devolve sempre o valor errado — descobre porquê!
talao = ["Pão", "Leite", "Pão", "Café", "Pão", "Ovos (dúzia)"]

for produto in talao:
    quantos_pao = 0  # Bug: reiniciar dentro do ciclo apaga a contagem a cada volta!
    if produto == "Pão":
        quantos_pao += 1

print(quantos_pao)`,
      solutionCode: `talao = ["Pão", "Leite", "Pão", "Café", "Pão", "Ovos (dúzia)"]

quantos_pao = 0
for produto in talao:
    if produto == "Pão":
        quantos_pao += 1
print(quantos_pao)`,
      hints: [
        'Um contador só acumula ao longo da lista se for criado a zero ANTES do ciclo começar.',
        'Move a inicialização quantos_pao = 0 para fora (acima) da linha for produto in talao:.',
        'Deixa quantos_pao = 0 antes do for e mantém apenas o if produto == "Pão": quantos_pao += 1 lá dentro.',
      ],
      successInsight:
        'Contar rapidamente a saída de pão ao longo do dia ajuda a padaria da Mercearia a acertar as fornadas da manhã seguinte.',
      checks: [
        {
          label: 'Conta quantos_pao no talão de exemplo',
          expr: 'quantos_pao == 3',
          actualExpr: 'quantos_pao',
          hint: 'Inicializa quantos_pao = 0 antes do ciclo e soma 1 sempre que produto == "Pão".',
        },
        {
          label: 'Funciona corretamente com outros talões',
          expr: 'correr_com(talao=["Pão", "Pão"])["quantos_pao"] == 2 and correr_com(talao=["Leite"])["quantos_pao"] == 0',
          actualExpr: 'correr_com(talao=["Pão", "Pão"]).get("quantos_pao")',
          hint: 'Percorre a lista talao com for em vez de contar à mão.',
        },
      ],
    },
    {
      title: 'Tabuada dos preços',
      description:
        'Com range() e um ciclo for, cria a lista precos_por_qtd com o preço de 1, 2, 3, 4 e 5 unidades de um produto a preco euros (arredondado a 2 casas).',
      starterCode: `preco = 0.89

precos_por_qtd = []
print(precos_por_qtd)`,
      solutionCode: `preco = 0.89

precos_por_qtd = []
for qtd in range(1, 6):
    precos_por_qtd.append(round(qtd * preco, 2))
print(precos_por_qtd)`,
      hints: [
        'Precisas de percorrer as quantidades de 1 até 5 e acrescentar cada preço calculado à lista vazia.',
        'Lembra-te de que range(inicio, fim) para antes do fim, e usa .append(...) com round(..., 2).',
        'Escreve for qtd in range(1, 6): precos_por_qtd.append(round(qtd * preco, 2)).',
      ],
      successInsight:
        'Gerar tabelas rápidas de múltiplos preços agiliza os cartazes de packs e promoções "leve 3, leve 5" na mercearia.',
      checks: [
        {
          label: 'Preenche precos_por_qtd de 1 a 5 unidades com 2 casas',
          expr: 'precos_por_qtd == [0.89, 1.78, 2.67, 3.56, 4.45]',
          actualExpr: 'precos_por_qtd',
          hint: 'range(1, 6) gera 1, 2, 3, 4 e 5 (o 6 fica de fora).',
        },
        {
          label: 'Funciona corretamente com outros preços unitários',
          expr: 'correr_com(preco=0.25)["precos_por_qtd"] == [0.25, 0.5, 0.75, 1.0, 1.25]',
          actualExpr: 'correr_com(preco=0.25).get("precos_por_qtd")',
          hint: 'Usa round(qtd * preco, 2) dentro do ciclo.',
        },
      ],
    },
  ],
  'py-06-while': [
    {
      title: 'Stock a acabar',
      description:
        'Há stock caixas de leite e vendem-se 7 por dia. Com while, conta em dias quantos dias passam até o stock ficar abaixo de 10 caixas e guarda o que sobra em stock_final.',
      starterCode: `stock = 60

dias = 0
stock_final = None
print(dias, stock_final)`,
      solutionCode: `stock = 60

dias = 0
while stock >= 10:
    stock -= 7
    dias += 1
stock_final = stock
print(dias, stock_final)`,
      hints: [
        'Repete a venda diária enquanto ainda houver 10 ou mais caixas em prateleira.',
        'Em cada volta do while, subtrai 7 ao stock e soma 1 a dias; quando o ciclo terminar, guarda o resto em stock_final.',
        'Usa while stock >= 10: com stock -= 7 e dias += 1 lá dentro, e depois stock_final = stock.',
      ],
      successInsight:
        'Prever quantos dias faltam até atingir o stock de segurança permite encomendar leite ao fornecedor antes de a prateleira esvaziar.',
      checks: [
        {
          label: 'Calcula dias e stock_final corretamente',
          expr: 'dias == 8 and stock_final == 4',
          actualExpr: '(dias, stock_final)',
          hint: 'Enquanto stock >= 10, tira 7 ao stock e soma 1 aos dias.',
        },
        {
          label: 'Funciona corretamente com outro stock inicial',
          expr: '(lambda r: (r["dias"], r["stock_final"]))(correr_com(stock=20)) == (2, 6)',
          actualExpr: '(lambda r: (r.get("dias"), r.get("stock_final")))(correr_com(stock=20))',
          hint: 'O ciclo tem de depender da variável stock.',
        },
      ],
    },
    {
      title: 'Maior e menor do dia',
      description:
        'Sem usar max() nem min(), percorre faturas e guarda em maior e menor o maior e o menor valor, e em media a média arredondada a 2 casas.',
      starterCode: `faturas = [12.5, 3.2, 48.0, 7.75, 19.9]

maior = None
menor = None
media = None
print(maior, menor, media)`,
      solutionCode: `faturas = [12.5, 3.2, 48.0, 7.75, 19.9]

maior = faturas[0]
menor = faturas[0]
soma = 0
for f in faturas:
    if f > maior:
        maior = f
    if f < menor:
        menor = f
    soma += f
media = round(soma / len(faturas), 2)
print(maior, menor, media)`,
      hints: [
        'Inicializa maior e menor com o primeiro elemento da lista (nunca com 0, senão nenhum valor positivo será menor que 0).',
        'Num único ciclo for, compara cada fatura com maior e menor, e vai somando os valores num acumulador soma.',
        'Começa com maior = faturas[0], menor = faturas[0], soma = 0; no fim faz media = round(soma / len(faturas), 2).',
      ],
      successInsight:
        'Conhecer o talão mais alto, o mais baixo e o ticket médio do dia mostra num relance se o movimento foi de compras pequenas ou cabazes grandes.',
      checks: [
        {
          label: 'Calcula maior, menor e media corretamente',
          expr: 'maior == 48.0 and menor == 3.2 and media == 18.27',
          actualExpr: '(maior, menor, media)',
          hint: 'Começa maior e menor no primeiro elemento: faturas[0].',
        },
        {
          label: 'Funciona corretamente com outra lista de faturas',
          expr: '(lambda r: (r["maior"], r["menor"], r["media"]))(correr_com(faturas=[5, 1, 9])) == (9, 1, 5.0)',
          actualExpr: '(lambda r: (r.get("maior"), r.get("menor"), r.get("media")))(correr_com(faturas=[5, 1, 9]))',
          hint: 'Percorre a lista com for e compara cada valor.',
        },
      ],
    },
  ],
  'py-07-listas-colecoes': [
    {
      title: 'Montra dos baratos',
      description:
        'Com uma list comprehension, guarda em baratos os nomes dos produtos com preço abaixo de 1 €. Guarda em quantos_baratos quantos são.',
      starterCode: `produtos = ["Pão", "Leite", "Ovos (dúzia)", "Arroz", "Iogurte"]
precos = [0.25, 0.89, 2.35, 1.20, 0.55]

baratos = None
quantos_baratos = None
print(baratos, quantos_baratos)`,
      solutionCode: `produtos = ["Pão", "Leite", "Ovos (dúzia)", "Arroz", "Iogurte"]
precos = [0.25, 0.89, 2.35, 1.20, 0.55]

baratos = [nome for nome, preco in zip(produtos, precos) if preco < 1]
quantos_baratos = len(baratos)
print(baratos, quantos_baratos)`,
      hints: [
        'Precisas de emparelhar cada nome de produto com o respetivo preço na mesma posição antes de filtrar.',
        'Usa zip(produtos, precos) dentro de uma compreensão de lista com a condição if preco < 1, e depois len(baratos).',
        'Escreve baratos = [nome for nome, preco in zip(produtos, precos) if preco < 1] e quantos_baratos = len(baratos).',
      ],
      successInsight:
        'Isolar rapidamente os artigos abaixo de 1 € ajuda a montar a montra de "pequenos preços" à entrada da Mercearia do Bairro.',
      checks: [
        {
          label: 'Filtra baratos e conta quantos_baratos corretamente',
          expr: 'baratos == ["Pão", "Leite", "Iogurte"] and quantos_baratos == 3',
          actualExpr: '(baratos, quantos_baratos)',
          hint: 'zip(produtos, precos) junta cada nome ao seu preço.',
        },
        {
          label: 'Funciona corretamente com outras listas de produtos e preços',
          expr: 'correr_com(produtos=["A", "B"], precos=[2.0, 0.5])["baratos"] == ["B"]',
          actualExpr: 'correr_com(produtos=["A", "B"], precos=[2.0, 0.5]).get("baratos")',
          hint: '[nome for nome, preco in zip(produtos, precos) if preco < 1].',
        },
      ],
    },
    {
      title: 'Caça ao Bug: últimas vendas',
      description:
        'Em vendas tens os totais do dia por ordem. Corrige os 2 bugs no código abaixo para guardar em ultimas_3 as 3 últimas vendas e em top_2 as 2 maiores, sem alterar a lista original vendas.',
      starterCode: `# Caça ao Bug: a fatia devolve o início da lista e .sort() altera vendas!
vendas = [14.2, 3.5, 27.0, 8.9, 31.4, 5.0]

ultimas_3 = vendas[:3]          # Bug 1: isto apanha as 3 primeiras, não as 3 últimas!
vendas.sort(reverse=True)       # Bug 2: .sort() modifica a lista original vendas!
top_2 = vendas[:2]

print(ultimas_3, top_2, vendas)`,
      solutionCode: `vendas = [14.2, 3.5, 27.0, 8.9, 31.4, 5.0]

ultimas_3 = vendas[-3:]
top_2 = sorted(vendas, reverse=True)[:2]
print(ultimas_3, top_2, vendas)`,
      hints: [
        'Índices negativos contam a partir do fim da lista; para ordenar sem estragar a ordem cronológica original, cria uma lista nova.',
        'Usa fatiamento com índice negativo para as últimas 3 e sorted(..., reverse=True) em vez de .sort().',
        'Escreve ultimas_3 = vendas[-3:] e top_2 = sorted(vendas, reverse=True)[:2].',
      ],
      successInsight:
        'Preservar a ordem cronológica das vendas enquanto se destaca o top do dia evita baralhar o registo de fecho da caixa.',
      checks: [
        {
          label: 'Obtém ultimas_3 e top_2 na ordem certa',
          expr: 'ultimas_3 == [8.9, 31.4, 5.0] and top_2 == [31.4, 27.0]',
          actualExpr: '(ultimas_3, top_2)',
          hint: 'Usa fatiamento negativo para as últimas 3 e sorted(..., reverse=True)[:2] para o top 2.',
        },
        {
          label: 'Mantém a lista original vendas intacta',
          expr: 'vendas == [14.2, 3.5, 27.0, 8.9, 31.4, 5.0]',
          actualExpr: 'vendas',
          hint: 'Usa sorted(vendas) e não vendas.sort(), que altera a lista original.',
        },
      ],
    },
  ],
  'py-08-dicionarios': [
    {
      title: 'Clientes por cidade',
      description:
        'Com um dicionário e .get(), conta em por_cidade quantos clientes há em cada cidade da lista cidades. Guarda em cidade_top a cidade com mais clientes (max com key=por_cidade.get).',
      starterCode: `cidades = ["Porto", "Gaia", "Porto", "Lisboa", "Porto", "Gaia"]

por_cidade = {}
cidade_top = None
print(por_cidade, cidade_top)`,
      solutionCode: `cidades = ["Porto", "Gaia", "Porto", "Lisboa", "Porto", "Gaia"]

por_cidade = {}
for c in cidades:
    por_cidade[c] = por_cidade.get(c, 0) + 1
cidade_top = max(por_cidade, key=por_cidade.get)
print(por_cidade, cidade_top)`,
      hints: [
        'Percorre a lista de cidades e usa o dicionário como contador: se a cidade ainda não existe, começa em 0 e soma 1.',
        'O padrão .get(chave, 0) + 1 evita KeyError; no fim, max(dicionario, key=...) escolhe a chave com maior contagem.',
        'Faz por_cidade[c] = por_cidade.get(c, 0) + 1 no for e cidade_top = max(por_cidade, key=por_cidade.get).',
      ],
      successInsight:
        'Saber de que zonas vêm mais clientes ajuda a Mercearia do Bairro a planear rotas de entrega ao domicílio mais eficientes.',
      checks: [
        {
          label: 'Agrupa corretamente os clientes em por_cidade',
          expr: 'por_cidade == {"Porto": 3, "Gaia": 2, "Lisboa": 1}',
          actualExpr: 'por_cidade',
          hint: 'por_cidade[c] = por_cidade.get(c, 0) + 1 dentro de um for.',
        },
        {
          label: 'Encontra cidade_top corretamente, também com outra lista',
          expr: 'cidade_top == "Porto" and correr_com(cidades=["Braga", "Maia", "Braga"])["cidade_top"] == "Braga"',
          actualExpr: '(cidade_top, correr_com(cidades=["Braga", "Maia", "Braga"]).get("cidade_top"))',
          hint: 'max(por_cidade, key=por_cidade.get) devolve a chave com o maior valor.',
        },
      ],
    },
    {
      title: 'Atualizar a tabela de preços',
      description:
        'Sobe 10% o preço de todos os produtos do dicionário precos e guarda o resultado em novos_precos (arredondado a 2 casas), sem alterar precos. Guarda em produtos_caros a lista dos nomes com novo preço acima de 3 €.',
      starterCode: `# Completa os dois passos seguindo os comentários
precos = {"Pão": 0.25, "Café": 3.40, "Azeite": 7.50, "Leite": 0.89}

novos_precos = {}
# 1. Percorre precos.items() e guarda o novo preço (+10%, 2 casas) em novos_precos:
for nome, preco in precos.items():
    novos_precos[nome] = None  # substitui None pelo novo preço arredondado

# 2. Guarda os nomes de novos_precos cujo novo preço seja superior a 3 €:
produtos_caros = []

print(novos_precos, produtos_caros)`,
      solutionCode: `precos = {"Pão": 0.25, "Café": 3.40, "Azeite": 7.50, "Leite": 0.89}

novos_precos = {}
for nome, preco in precos.items():
    novos_precos[nome] = round(preco * 1.10, 2)
produtos_caros = [nome for nome, preco in novos_precos.items() if preco > 3]
print(novos_precos, produtos_caros)`,
      hints: [
        'Subir 10% equivale a multiplicar por 1.10; grava o resultado num dicionário novo para manter a tabela antiga intacta.',
        'Depois de preencher novos_precos, percorre novos_precos.items() e fica apenas com os nomes cujo preço seja > 3.',
        'Usa novos_precos[nome] = round(preco * 1.10, 2) e produtos_caros = [nome for nome, preco in novos_precos.items() if preco > 3].',
      ],
      successInsight:
        'Simular uma revisão de preços num dicionário separado permite medir o impacto na prateleira antes de trocar as etiquetas na loja.',
      checks: [
        {
          label: 'Calcula novos_precos com aumento de 10% e 2 casas',
          expr: 'novos_precos == {"Pão": 0.28, "Café": 3.74, "Azeite": 8.25, "Leite": 0.98}',
          actualExpr: 'novos_precos',
          hint: 'Percorre precos.items() e guarda round(preco * 1.10, 2).',
        },
        {
          label: 'Filtra produtos_caros sem alterar o dicionário original',
          expr: 'produtos_caros == ["Café", "Azeite"] and precos["Pão"] == 0.25',
          actualExpr: '(produtos_caros, precos)',
          hint: 'Escreve num dicionário novo em vez de alterar precos.',
        },
      ],
    },
  ],
  'py-09-funcoes': [
    {
      title: 'Caça ao Bug: preço com desconto',
      description:
        'A função preco_com_desconto(preco, pct) devia devolver o preço depois de um desconto de pct por cento, arredondado a 2 casas, mas devolve sempre None. Corrige o bug para que funcione com qualquer preço e percentagem.',
      starterCode: `# Caça ao Bug: a função mostra o valor no ecrã mas devolve None!
def preco_com_desconto(preco, pct):
    resultado = round(preco * (1 - pct / 100), 2)
    print(resultado)  # Bug: print() só escreve no ecrã; como se devolve um valor?


print(preco_com_desconto(10, 20))`,
      solutionCode: `def preco_com_desconto(preco, pct):
    return round(preco * (1 - pct / 100), 2)


print(preco_com_desconto(10, 20))`,
      hints: [
        'Em Python, print() apenas exibe texto na consola — sem return, uma função devolve sempre None.',
        'Troca a instrução print(...) por return dentro da função para entregar o valor a quem a chamou.',
        'Escreve return resultado (ou diretamente return round(preco * (1 - pct / 100), 2)).',
      ],
      successInsight:
        'Funções que devolvem valores com return podem ser reutilizadas em qualquer talão ou campanha promocional sem duplicar fórmulas.',
      checks: [
        {
          label: 'Calcula e devolve o preço com desconto corretamente',
          expr: 'preco_com_desconto(10, 20) == 8.0',
          actualExpr: 'preco_com_desconto(10, 20)',
          hint: 'Usa return (e não só print) com round(preco * (1 - pct / 100), 2).',
        },
        {
          label: 'Funciona corretamente com outros preços e percentagens',
          expr: 'preco_com_desconto(7.5, 10) == 6.75 and preco_com_desconto(3.4, 0) == 3.4',
          actualExpr: '(preco_com_desconto(7.5, 10), preco_com_desconto(3.4, 0))',
          hint: 'Usa os parâmetros preco e pct dentro da função.',
        },
      ],
    },
    {
      title: 'Classificar a venda',
      description:
        'Escreve a função classificar_venda(total) que devolve "pequena" até 5 €, "média" até 20 € e "grande" acima disso. Depois guarda em classes a lista de classes para os totais da lista totais.',
      starterCode: `def classificar_venda(total):
    pass


totais = [3.2, 5.0, 12.5, 48.0]
classes = []
print(classes)`,
      solutionCode: `def classificar_venda(total):
    if total <= 5:
        return "pequena"
    elif total <= 20:
        return "média"
    return "grande"


totais = [3.2, 5.0, 12.5, 48.0]
classes = [classificar_venda(t) for t in totais]
print(classes)`,
      hints: [
        'Dentro da função usa uma escada if / elif / else com return em cada ramo, e aplica depois a função a cada elemento de totais.',
        'Atenção aos limites inclusivos (<= 5 e <= 20) e ao acento em "média".',
        'Devolve "pequena" se total <= 5, "média" se total <= 20, senão "grande"; depois usa [classificar_venda(t) for t in totais].',
      ],
      successInsight:
        'Classificar cada talão por dimensão ajuda a gerência a perceber que peso têm as compras rápidas face às compras da semana.',
      checks: [
        {
          label: 'Classifica todos os totais em classes corretamente',
          expr: 'classes == ["pequena", "pequena", "média", "grande"]',
          actualExpr: 'classes',
          hint: 'Chama a função para cada total: [classificar_venda(t) for t in totais].',
        },
        {
          label: 'Classifica corretamente os valores nos limites das faixas',
          expr: '[classificar_venda(t) for t in (0.5, 20, 20.01)] == ["pequena", "média", "grande"]',
          actualExpr: '[classificar_venda(t) for t in (0.5, 20, 20.01)]',
          hint: 'Usa if / elif com <= 5 e <= 20 e devolve o texto com return.',
        },
      ],
    },
  ],
  'py-11-revisao': [
    {
      title: 'Caça ao Bug: mini-talão da caixa',
      description:
        'O script do mini-talão abaixo tem 3 bugs: a função subtotal_linha não devolve o valor, total_bruto é reiniciado dentro do ciclo e o desconto de 10% (para compras a partir de 15 €) está a somar em vez de subtrair. Corrige os 3 bugs para calcular por_produto, total_bruto e total_final (2 casas).',
      starterCode: `# Caça ao Bug: encontra e corrige os 3 erros neste mini-talão
cesto = [("Pão", 4, 0.25), ("Leite", 2, 0.89), ("Café", 2, 3.40), ("Pão", 2, 0.25), ("Azeite", 1, 7.50)]


def subtotal_linha(qtd, preco):
    valor = round(qtd * preco, 2)
    print(valor)  # Bug 1: a função imprime mas não devolve o resultado!


por_produto = {}
for produto, qtd, preco in cesto:
    total_bruto = 0.0  # Bug 2: este acumulador é reiniciado em cada volta!
    total_bruto += subtotal_linha(qtd, preco)
    por_produto[produto] = por_produto.get(produto, 0) + qtd

if total_bruto >= 15:
    total_final = round(total_bruto * 1.10, 2)  # Bug 3: 10% de desconto subtrai, não soma!
else:
    total_final = round(total_bruto, 2)

print(por_produto, total_bruto, total_final)`,
      solutionCode: `cesto = [("Pão", 4, 0.25), ("Leite", 2, 0.89), ("Café", 2, 3.40), ("Pão", 2, 0.25), ("Azeite", 1, 7.50)]


def subtotal_linha(qtd, preco):
    return round(qtd * preco, 2)


total_bruto = 0.0
por_produto = {}
for produto, qtd, preco in cesto:
    total_bruto += subtotal_linha(qtd, preco)
    por_produto[produto] = por_produto.get(produto, 0) + qtd

total_bruto = round(total_bruto, 2)
if total_bruto >= 15:
    total_final = round(total_bruto * 0.90, 2)
else:
    total_final = total_bruto

print(por_produto, total_bruto, total_final)`,
      hints: [
        'Resolve um bug de cada vez: primeiro garante que a função devolve um número, depois verifica onde começa o acumulador e por fim o sinal do desconto.',
        'Troca print(valor) por return valor, move total_bruto = 0.0 para antes do for e corrige o fator de desconto de 10%.',
        'Aplica return valor na função, inicia total_bruto = 0.0 acima do ciclo e usa round(total_bruto * 0.90, 2) no if total_bruto >= 15.',
      ],
      successInsight:
        'Depurar funções, acumuladores e descontos juntos é exatamente o que separa um protótipo de um sistema de caixa fiável.',
      checks: [
        {
          label: 'A função subtotal_linha devolve o valor calculado',
          expr: 'callable(subtotal_linha) and math.isclose(subtotal_linha(3, 1.20), 3.60)',
          actualExpr: 'subtotal_linha(3, 1.20)',
          hint: 'Substitui print(valor) por return valor na função subtotal_linha.',
        },
        {
          label: 'Acumula por_produto e total_bruto ao longo do cesto',
          expr: 'por_produto == {"Pão": 6, "Leite": 2, "Café": 2, "Azeite": 1} and math.isclose(total_bruto, 17.58)',
          actualExpr: '(por_produto, round(total_bruto, 2) if isinstance(total_bruto, (int, float)) else total_bruto)',
          hint: 'Move total_bruto = 0.0 para antes do ciclo for.',
        },
        {
          label: 'Aplica o desconto corretamente em total_final',
          expr: 'math.isclose(total_final, 15.82)',
          actualExpr: 'total_final',
          hint: 'Um desconto de 10% multiplica por 0.90 (ou 1 - 0.10), não por 1.10.',
        },
        {
          label: 'Funciona com outros cestos (com e sem desconto)',
          expr: '(lambda a, b: a["por_produto"] == {"Leite": 5} and math.isclose(a["total_final"], 4.45) and math.isclose(b["total_final"], 13.5))(correr_com(cesto=[("Leite", 2, 0.89), ("Leite", 3, 0.89)]), correr_com(cesto=[("Azeite", 2, 7.50)]))',
          actualExpr:
            '(correr_com(cesto=[("Leite", 2, 0.89), ("Leite", 3, 0.89)]).get("total_final"), correr_com(cesto=[("Azeite", 2, 7.50)]).get("total_final"))',
          hint: 'Garante que o desconto entra a partir de 15 € (>= 15) e não altera compras mais pequenas.',
        },
      ],
    },
  ],
  'py-10-caixa-csv': [
    {
      title: 'Inventário do catálogo (produtos.csv)',
      description:
        'Lê dados/produtos.csv com csv.DictReader e calcula: total_produtos (número de produtos), mais_caro (nome do produto com maior preço — converte preco para float), por_categoria (contagem de produtos por categoria) e categoria_maior (a categoria com mais produtos).',
      starterCode: `import csv

with open("dados/produtos.csv", encoding="utf-8") as f:
    produtos = list(csv.DictReader(f))

total_produtos = len(produtos)
por_categoria = {}
mais_caro = None
maior_preco = -1.0

# Completa o ciclo: converte float(p["preco"]), atualiza mais_caro e conta por_categoria
for p in produtos:
    pass

categoria_maior = None
print(total_produtos, mais_caro, por_categoria, categoria_maior)`,
      solutionCode: `import csv

with open("dados/produtos.csv", encoding="utf-8") as f:
    produtos = list(csv.DictReader(f))

total_produtos = len(produtos)
por_categoria = {}
mais_caro = None
maior_preco = -1.0

for p in produtos:
    preco = float(p["preco"])
    if preco > maior_preco:
        maior_preco = preco
        mais_caro = p["nome"]
    cat = p["categoria"]
    por_categoria[cat] = por_categoria.get(cat, 0) + 1

categoria_maior = max(por_categoria, key=por_categoria.get)
print(total_produtos, mais_caro, por_categoria, categoria_maior)`,
      hints: [
        'No CSV todas as colunas chegam como texto — converte o preço para número antes de procurar o mais caro e acumula cada categoria num dicionário.',
        'Dentro do for compara float(p["preco"]) com maior_preco, guarda o p["nome"] vencedor e incrementa por_categoria[cat] com .get(cat, 0) + 1.',
        'No ciclo faz preco = float(p["preco"]), atualiza mais_caro = p["nome"] se preco > maior_preco, conta por_categoria[p["categoria"]] e no fim usa max(por_categoria, key=por_categoria.get).',
      ],
      successInsight:
        'Cruzar rapidamente um ficheiro CSV de catálogo dá à Mercearia do Bairro um resumo instantâneo da variedade por secção e dos artigos de maior valor.',
      checks: [
        {
          label: 'Conta corretamente total_produtos no ficheiro',
          expr: 'total_produtos == 15',
          actualExpr: 'total_produtos',
          hint: 'Usa len(produtos) depois de ler dados/produtos.csv com csv.DictReader.',
        },
        {
          label: 'Identifica o nome do produto mais_caro',
          expr: 'mais_caro == "Azeite"',
          actualExpr: 'mais_caro',
          hint: 'Converte p["preco"] com float(...) antes de comparar valores.',
        },
        {
          label: 'Conta os produtos por categoria em por_categoria',
          expr: 'por_categoria == {"Padaria": 1, "Laticínios": 2, "Mercearia": 6, "Frutaria": 2, "Charcutaria": 2, "Bebidas": 2}',
          actualExpr: 'por_categoria',
          hint: 'Usa por_categoria[cat] = por_categoria.get(cat, 0) + 1 dentro do ciclo.',
        },
        {
          label: 'Encontra a categoria_maior com mais produtos',
          expr: 'categoria_maior == "Mercearia"',
          actualExpr: 'categoria_maior',
          hint: 'Usa max(por_categoria, key=por_categoria.get).',
        },
      ],
    },
  ],
};
