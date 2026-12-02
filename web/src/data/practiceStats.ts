import type { PythonChallengeSpec } from './types';

// Treinos da trilha de Estatística: cada desafio principal ficou com uma só ideia
// e as restantes partes vivem aqui, uma por treino.

export const statsPractice: Record<string, PythonChallengeSpec[]> = {
  'bi-09-correlacao-confianca': [
    {
      title: 'Intervalo de confiança a 95%',
      description:
        'Em vendas.csv (sub = quantidade * preco), calcula media, erro_padrao (desvio padrão / raiz de n), ic_inferior e ic_superior (média ± 1.96 × erro padrão) do sub em todas as linhas.',
      starterCode: `import math
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

media = None
erro_padrao = None
ic_inferior = None
ic_superior = None
print(media, erro_padrao, ic_inferior, ic_superior)`,
      solutionCode: `import math
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

media = df["sub"].mean()
erro_padrao = df["sub"].std() / math.sqrt(len(df))
ic_inferior = media - 1.96 * erro_padrao
ic_superior = media + 1.96 * erro_padrao
print(f"Média {media:.2f} € (IC 95%: {ic_inferior:.2f} € a {ic_superior:.2f} €)")`,
      successInsight:
        'Apresentar o valor médio por linha com o seu intervalo de confiança a 95% dá à gestão da Mercearia do Bairro uma margem de segurança realista em vez de um número solto.',
      hints: [
        'Um intervalo de confiança a 95% combina o valor central (média) com uma margem de erro que depende da dispersão dos dados e do tamanho da amostra.',
        'Calcula media com .mean(), depois erro_padrao dividindo .std() por math.sqrt(len(df)), e por fim subtrai e soma 1.96 * erro_padrao à média.',
        'Escreve media = df["sub"].mean(), erro_padrao = df["sub"].std() / math.sqrt(len(df)), ic_inferior = media - 1.96 * erro_padrao e ic_superior = media + 1.96 * erro_padrao.',
      ],
      checks: [
        {
          label: 'Calcula media e erro_padrao corretamente',
          expr: 'abs(float(media) - 5.2979) < 0.001 and abs(float(erro_padrao) - 0.07958) < 0.0005',
          actualExpr: '(media, erro_padrao)',
          hint: 'erro_padrao = df["sub"].std() / math.sqrt(len(df)).',
        },
        {
          label: 'Calcula os limites ic_inferior e ic_superior do IC a 95%',
          expr: 'abs(float(ic_inferior) - 5.1420) < 0.002 and abs(float(ic_superior) - 5.4539) < 0.002',
          actualExpr: '(ic_inferior, ic_superior)',
          hint: 'ic_inferior = media - 1.96 * erro_padrao e ic_superior = media + 1.96 * erro_padrao.',
        },
        {
          label: 'O intervalo é calculado a partir dos dados',
          expr: 'abs(float(correr_com(df=pd.DataFrame({"quantidade": [1, 1, 1, 1], "preco": [1.0, 2.0, 3.0, 4.0]}))["ic_inferior"]) - 1.23483) < 0.001',
          actualExpr:
            'correr_com(df=pd.DataFrame({"quantidade": [1, 1, 1, 1], "preco": [1.0, 2.0, 3.0, 4.0]})).get("ic_inferior")',
          hint: 'Usa df["sub"].mean(), .std() e len(df): nada de números escritos à mão.',
        },
      ],
    },
    {
      title: 'Uma amostra de 200 linhas',
      description:
        'Simula um inquérito: amostra = df.sample(200, random_state=42). Calcula ic_amostra_inferior e ic_amostra_superior (95%, como no treino 1, mas só com a amostra), largura_amostra, largura_total (a largura do IC com todas as linhas) e vezes_mais_larga = largura_amostra / largura_total.',
      starterCode: `import math
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

amostra = None
ic_amostra_inferior = None
ic_amostra_superior = None
largura_amostra = None
largura_total = None
vezes_mais_larga = None
print(ic_amostra_inferior, ic_amostra_superior, vezes_mais_larga)`,
      solutionCode: `import math
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

amostra = df.sample(200, random_state=42)
erro_amostra = amostra["sub"].std() / math.sqrt(len(amostra))
ic_amostra_inferior = amostra["sub"].mean() - 1.96 * erro_amostra
ic_amostra_superior = amostra["sub"].mean() + 1.96 * erro_amostra
largura_amostra = ic_amostra_superior - ic_amostra_inferior
largura_total = 2 * 1.96 * df["sub"].std() / math.sqrt(len(df))
vezes_mais_larga = largura_amostra / largura_total
print(f"IC 95% da amostra: {ic_amostra_inferior:.2f} € a {ic_amostra_superior:.2f} € ({vezes_mais_larga:.1f}× mais largo)")`,
      successInsight:
        'Comprovar na prática que reduzir a amostra alarga a incerteza pela raiz de n ajuda a Mercearia do Bairro a dimensionar inquéritos de satisfação sem perder precisão.',
      hints: [
        'A largura de um intervalo de confiança é a diferença entre o limite superior e o limite inferior — ou o dobro da margem de erro (2 × 1.96 × erro padrão).',
        'Extrai amostra com random_state=42, repete o cálculo do IC sobre amostra["sub"], calcula a largura da amostra e a largura sobre df completo, e divide uma pela outra.',
        'Usa amostra = df.sample(200, random_state=42), largura_amostra = ic_amostra_superior - ic_amostra_inferior, largura_total = 2 * 1.96 * df["sub"].std() / math.sqrt(len(df)) e vezes_mais_larga = largura_amostra / largura_total.',
      ],
      checks: [
        {
          label: 'Amostra de 200 linhas com o IC calculado da mesma forma',
          expr: 'len(amostra) == 200 and abs(float(ic_amostra_inferior) - (amostra["sub"].mean() - 1.96 * amostra["sub"].std() / 200 ** 0.5)) < 0.001 and abs(float(ic_amostra_superior) - (amostra["sub"].mean() + 1.96 * amostra["sub"].std() / 200 ** 0.5)) < 0.001',
          actualExpr: '(len(amostra) if amostra is not None else None, ic_amostra_inferior, ic_amostra_superior)',
          hint: 'amostra = df.sample(200, random_state=42) e repete as contas com amostra["sub"].',
        },
        {
          label: 'Calcula largura_total e compara o alargamento em vezes_mais_larga',
          expr: 'abs(float(largura_total) - 0.31194) < 0.001 and abs(float(vezes_mais_larga) - float(largura_amostra) / float(largura_total)) < 1e-9 and 3 < float(vezes_mais_larga) < 6',
          actualExpr: '(largura_total, vezes_mais_larga)',
          hint: 'largura_total = 2 * 1.96 * df["sub"].std() / math.sqrt(len(df)). Com 25 vezes menos linhas, o erro padrão fica cerca de 5 vezes maior.',
        },
      ],
    },
  ],
  'bi-11-ab-proporcoes': [
    {
      title: 'Quantos cestos são precisos?',
      description:
        'Antes de lançar um teste, calcula o tamanho de amostra. Com p_base = 0.1336 (a proporção atual) e subida_pp = 1 (a subida que queres detetar, em pontos percentuais), guarda n_por_grupo para 5% de significância e 80% de poder (z de 1.96 e 0.84), arredondado para cima com math.ceil.',
      starterCode: `import math

p_base = 0.1336
subida_pp = 1

p1 = None
p2 = None
n_por_grupo = None
print(n_por_grupo)`,
      solutionCode: `import math

p_base = 0.1336
subida_pp = 1

p1 = p_base
p2 = p_base + subida_pp / 100
n_por_grupo = math.ceil((1.96 + 0.84) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2)
print(f"Para detetar +{subida_pp} pp precisas de {n_por_grupo} cestos por grupo")`,
      successInsight:
        'Calcular o tamanho de amostra antes de arrancar poupa à Mercearia do Bairro semanas de testes A/B inconclusivos em promoções de balcão.',
      hints: [
        'Lembra-te que 1 ponto percentual equivale a 0.01 na escala de proporções (0 a 1), e que quanto menor a diferença que queres detetar, muito maior será a amostra necessária.',
        'Define p1 = p_base e p2 = p_base + subida_pp / 100; depois aplica a fórmula com (1.96 + 0.84) ** 2, a soma das variâncias p*(1-p) dos dois grupos e divide por (p2 - p1) ** 2.',
        'Usa n_por_grupo = math.ceil((1.96 + 0.84) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2).',
      ],
      checks: [
        {
          label: 'Calcula n_por_grupo arredondado para cima para a subida pedida',
          expr: 'int(n_por_grupo) == 18717',
          actualExpr: 'n_por_grupo',
          hint: 'p2 = p_base + subida_pp / 100 e math.ceil((1.96 + 0.84) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2).',
        },
        {
          label: 'A fórmula recalcula corretamente para uma subida maior',
          expr: 'int(correr_com(subida_pp=5)["n_por_grupo"]) == 834',
          actualExpr: 'correr_com(subida_pp=5).get("n_por_grupo")',
          hint: 'Escreve a fórmula com p_base e subida_pp, não o número final. O tamanho cai com o quadrado da diferença.',
        },
      ],
    },
  ],
  'bi-12-probabilidade-simpson': [
    {
      title: 'Regra de Bayes: o alerta de fraude',
      description:
        'Um alerta apanha 95% das fraudes (sensibilidade), dispara em 5% das compras normais (taxa_falsos_positivos) e 1% das compras são fraude (prevalencia). Calcula p_alerta e p_fraude_dado_alerta.',
      starterCode: `prevalencia = 0.01
sensibilidade = 0.95
taxa_falsos_positivos = 0.05

p_alerta = None
p_fraude_dado_alerta = None
print(p_alerta, p_fraude_dado_alerta)`,
      solutionCode: `prevalencia = 0.01
sensibilidade = 0.95
taxa_falsos_positivos = 0.05

p_alerta = sensibilidade * prevalencia + taxa_falsos_positivos * (1 - prevalencia)
p_fraude_dado_alerta = sensibilidade * prevalencia / p_alerta
print(f"P(alerta) = {p_alerta:.3f} | P(fraude | alerta) = {p_fraude_dado_alerta:.1%}")`,
      successInsight:
        'Com a Regra de Bayes, a Mercearia do Bairro evita bloquear cartões de clientes fiéis sem revisão quando os eventos raros geram mais falsos alarmes do que fraudes reais.',
      hints: [
        'Um alerta pode disparar por duas razões exclusivas: ou a compra é mesmo fraude (verdadeiro positivo) ou é normal e o alerta enganou-se (falso positivo).',
        'Soma as duas probabilidades conjuntas para obter p_alerta, e depois divide a probabilidade de verdadeiro positivo por p_alerta.',
        'Escreve p_alerta = sensibilidade * prevalencia + taxa_falsos_positivos * (1 - prevalencia) e p_fraude_dado_alerta = sensibilidade * prevalencia / p_alerta.',
      ],
      checks: [
        {
          label: 'Calcula p_alerta e p_fraude_dado_alerta corretamente',
          expr: 'abs(float(p_alerta) - 0.059) < 0.0001 and abs(float(p_fraude_dado_alerta) - 0.16102) < 0.0005',
          actualExpr: '(p_alerta, p_fraude_dado_alerta)',
          hint: 'p_alerta = sensibilidade * prevalencia + taxa_falsos_positivos * (1 - prevalencia); depois sensibilidade * prevalencia / p_alerta.',
        },
        {
          label: 'A fórmula recalcula corretamente quando a prevalência muda',
          expr: 'abs(correr_com(prevalencia=0.10)["p_fraude_dado_alerta"] - 0.678571) < 0.0005',
          actualExpr: 'correr_com(prevalencia=0.10).get("p_fraude_dado_alerta")',
          hint: 'Escreve a fórmula com prevalencia, sensibilidade e taxa_falsos_positivos, não o número final.',
        },
      ],
    },
    {
      title: 'Caça ao Bug: Paradoxo de Simpson na adesão ao cartão',
      description:
        'Na tabela adesao (cartões de cliente propostos e aceites por funcionário e turno), o script abaixo comete um erro clássico ao calcular taxa_total_ana e taxa_total_rui fazendo a média das taxas em vez de somar os aceites e as propostas antes de dividir. Corrige o cálculo e atualiza melhor_em_cada_turno e melhor_no_total ("Ana" ou "Rui").',
      starterCode: `import pandas as pd

adesao = pd.DataFrame({
    "funcionario": ["Ana", "Ana", "Rui", "Rui"],
    "turno": ["manhã", "noite", "manhã", "noite"],
    "propostas": [20, 300, 300, 20],
    "aceites": [18, 120, 240, 6],
})
adesao["taxa"] = adesao["aceites"] / adesao["propostas"]

# Bug: fazer a média simples das taxas por turno ignora quantas propostas cada um fez em cada turno!
# Corrige para somar primeiro "aceites" e "propostas" por funcionário e só depois dividir.
medias = adesao.groupby("funcionario")["taxa"].mean()
taxa_total_ana = medias["Ana"]
taxa_total_rui = medias["Rui"]
melhor_em_cada_turno = "Ana"
melhor_no_total = "Ana"  # Verifica quem fica à frente no total depois de corrigires as taxas!
print(taxa_total_ana, taxa_total_rui)`,
      solutionCode: `import pandas as pd

adesao = pd.DataFrame({
    "funcionario": ["Ana", "Ana", "Rui", "Rui"],
    "turno": ["manhã", "noite", "manhã", "noite"],
    "propostas": [20, 300, 300, 20],
    "aceites": [18, 120, 240, 6],
})
adesao["taxa"] = adesao["aceites"] / adesao["propostas"]
print(adesao)

total = adesao.groupby("funcionario")[["aceites", "propostas"]].sum()
taxa_total_ana = total.loc["Ana", "aceites"] / total.loc["Ana", "propostas"]
taxa_total_rui = total.loc["Rui", "aceites"] / total.loc["Rui", "propostas"]
melhor_em_cada_turno = "Ana"
melhor_no_total = "Rui"
print(f"Total: Ana {taxa_total_ana:.1%} vs Rui {taxa_total_rui:.1%}")`,
      successInsight:
        'Evitar médias de percentagens e olhar por turno protege a Mercearia do Bairro de avaliar injustamente colaboradores que trabalham nos horários mais difíceis.',
      hints: [
        'Nunca se faz a média simples de taxas quando os denominadores (número de propostas) são muito diferentes entre turnos.',
        'Agrupa adesao por "funcionario" somando as colunas ["aceites", "propostas"], depois divide o total de aceites pelo total de propostas de cada pessoa e compara com as taxas por turno.',
        'Usa total = adesao.groupby("funcionario")[["aceites", "propostas"]].sum(), taxa_total_ana = total.loc["Ana", "aceites"] / total.loc["Ana", "propostas"], igual para o Rui, e ajusta melhor_no_total = "Rui".',
      ],
      checks: [
        {
          label: 'Calcula taxa_total_ana e taxa_total_rui somando antes de dividir',
          expr: 'abs(float(taxa_total_ana) - 0.43125) < 0.0001 and abs(float(taxa_total_rui) - 0.76875) < 0.0001',
          actualExpr: '(taxa_total_ana, taxa_total_rui)',
          hint: 'Soma aceites e propostas por funcionário e só depois divide. A média das duas taxas dá outro número (errado).',
        },
        {
          label: 'As taxas vêm da tabela',
          expr: 'abs(float(correr_com(adesao=pd.DataFrame({"funcionario": ["Ana", "Rui"], "turno": ["manhã", "manhã"], "propostas": [10, 10], "aceites": [5, 2]}))["taxa_total_ana"]) - 0.5) < 1e-9',
          actualExpr:
            'correr_com(adesao=pd.DataFrame({"funcionario": ["Ana", "Rui"], "turno": ["manhã", "manhã"], "propostas": [10, 10], "aceites": [5, 2]})).get("taxa_total_ana")',
          hint: 'Calcula com groupby e .loc a partir de adesao.',
        },
        {
          label: 'Paradoxo de Simpson identificado',
          expr: 'melhor_em_cada_turno == "Ana" and melhor_no_total == "Rui"',
          actualExpr: '(melhor_em_cada_turno, melhor_no_total)',
          hint: 'De manhã: Ana 90% vs Rui 80%. À noite: Ana 40% vs Rui 30%. No total o Rui ganha, porque a Ana faz quase só noites.',
        },
      ],
    },
  ],
  'bi-13-regressao-linear': [
    {
      title: 'Dispersão e z-score',
      description:
        'Em vendas_sazonais.csv, soma a faturação por dia (faturacao_dia). Guarda variancia e desvio_padrao, melhor_dia (data com mais faturação) e z_melhor_dia = (máximo - média) / desvio padrão.',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]

faturacao_dia = None
variancia = None
desvio_padrao = None
melhor_dia = None
z_melhor_dia = None
print(desvio_padrao, melhor_dia, z_melhor_dia)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]

faturacao_dia = df.groupby("data")["sub"].sum()
variancia = faturacao_dia.var()
desvio_padrao = faturacao_dia.std()
melhor_dia = faturacao_dia.idxmax()
z_melhor_dia = (faturacao_dia.max() - faturacao_dia.mean()) / desvio_padrao
print(f"Desvio padrão diário: {desvio_padrao:.2f} € | melhor dia {melhor_dia} (z = {z_melhor_dia:.2f})")`,
      successInsight:
        'Medir picos diários em unidades de desvio padrão (z-score) permite à Mercearia do Bairro distinguir um dia apenas bom de uma anomalia excecional de época festiva.',
      hints: [
        'Primeiro agrega as linhas de venda para obter uma série com um total por dia; só depois medes a dispersão e o quão afastado da média ficou o dia recorde.',
        'Usa .groupby("data")["sub"].sum(), depois .var(), .std(), .idxmax() para a data do pico e a fórmula (max - mean) / std.',
        'Escreve faturacao_dia = df.groupby("data")["sub"].sum(), variancia = faturacao_dia.var(), desvio_padrao = faturacao_dia.std(), melhor_dia = faturacao_dia.idxmax() e z_melhor_dia = (faturacao_dia.max() - faturacao_dia.mean()) / desvio_padrao.',
      ],
      checks: [
        {
          label: 'Calcula variancia e desvio_padrao da faturação diária',
          expr: 'abs(float(variancia) - 3522.96) < 0.1 and abs(float(desvio_padrao) - 59.3546) < 0.01',
          actualExpr: '(variancia, desvio_padrao)',
          hint: 'faturacao_dia.var() e .std(). O desvio padrão é a raiz da variância.',
        },
        {
          label: 'Identifica melhor_dia e calcula o seu z_melhor_dia',
          expr: 'melhor_dia == "2025-12-26" and abs(float(z_melhor_dia) - 5.0546) < 0.005',
          actualExpr: '(melhor_dia, z_melhor_dia)',
          hint: 'melhor_dia = faturacao_dia.idxmax() e z = (máximo - média) / desvio_padrao.',
        },
        {
          label: 'O z-score vem dos dados',
          expr: 'abs(float(correr_com(df=pd.DataFrame({"data": ["d1", "d2", "d3"], "quantidade": [1, 1, 1], "preco": [1.0, 2.0, 3.0]}))["z_melhor_dia"]) - 1.0) < 1e-9',
          actualExpr:
            'correr_com(df=pd.DataFrame({"data": ["d1", "d2", "d3"], "quantidade": [1, 1, 1], "preco": [1.0, 2.0, 3.0]})).get("z_melhor_dia")',
          hint: 'Calcula a partir de faturacao_dia, sem números escritos à mão.',
        },
      ],
    },
  ],
  'bi-14-perguntas-entrevista': [
    {
      title: 'Caça ao Bug: valor esperado de um vale',
      description:
        'Um vale custa custo_vale = 2 €, é usado com probabilidade prob_uso = 0.3 e cada uso dá margem_por_uso = 10 €. O script abaixo calcula valor_esperado e vale_a_pena, mas esqueceu-se de descontar o custo do vale! Corrige o bug.',
      starterCode: `custo_vale = 2
prob_uso = 0.3
margem_por_uso = 10

# Bug: este cálculo só conta o retorno esperado e esquece que cada vale emitido custa custo_vale!
valor_esperado = prob_uso * margem_por_uso
vale_a_pena = valor_esperado > 0
print(valor_esperado, vale_a_pena)`,
      solutionCode: `custo_vale = 2
prob_uso = 0.3
margem_por_uso = 10

valor_esperado = prob_uso * margem_por_uso - custo_vale
vale_a_pena = valor_esperado > 0
print(f"Valor esperado por vale: {valor_esperado:+.2f} € | vale a pena? {vale_a_pena}")`,
      successInsight:
        'Incluir sempre o custo certo do cupão no valor esperado impede a Mercearia do Bairro de lançar campanhas de fidelização que dão prejuízo silencioso.',
      hints: [
        'Cada vale emitido tem um custo garantido quer o cliente o use ou não, enquanto a margem só entra quando o vale é efetivamente utilizado.',
        'O valor esperado líquido é o ganho esperado (probabilidade × margem) menos o custo fixo de emissão do vale.',
        'Altera a linha para valor_esperado = prob_uso * margem_por_uso - custo_vale.',
      ],
      checks: [
        {
          label: 'Calcula valor_esperado líquido e decide vale_a_pena',
          expr: 'abs(float(valor_esperado) - 1.0) < 1e-9 and vale_a_pena is True',
          actualExpr: '(valor_esperado, vale_a_pena)',
          hint: 'valor_esperado = prob_uso * margem_por_uso - custo_vale.',
        },
        {
          label: 'Recalcula corretamente quando a probabilidade de uso desce',
          expr: '(lambda r: abs(r["valor_esperado"] - (-1.0)) < 1e-9 and r["vale_a_pena"] is False)(correr_com(prob_uso=0.1))',
          actualExpr: 'correr_com(prob_uso=0.1).get("valor_esperado")',
          hint: 'Escreve a conta com as variáveis e decide com valor_esperado > 0.',
        },
      ],
    },
    {
      title: 'Dois enviesamentos clássicos',
      description:
        'Responde True ou False. vies_sobrevivencia: inquirir só os clientes que ainda compram para perceber porque é que os clientes saem tem viés de sobrevivência? parar_no_primeiro_p_baixo: é correto parar um teste A/B no primeiro dia em que p < 0.05? amostra_de_conveniencia: perguntar a opinião só a quem segue a loja no Instagram representa todos os clientes?',
      starterCode: `vies_sobrevivencia = None
parar_no_primeiro_p_baixo = None
amostra_de_conveniencia = None
print(vies_sobrevivencia, parar_no_primeiro_p_baixo, amostra_de_conveniencia)`,
      solutionCode: `vies_sobrevivencia = True
parar_no_primeiro_p_baixo = False
amostra_de_conveniencia = False
print(vies_sobrevivencia, parar_no_primeiro_p_baixo, amostra_de_conveniencia)`,
      successInsight:
        'Reconhecer viés de sobrevivência, espreitadelas em testes A/B e amostras de conveniência protege a Mercearia do Bairro de tomar decisões estratégicas com base em leituras enviesadas.',
      hints: [
        'Pergunta-te em cada cenário quem ficou de fora dos dados ou o que acontece à taxa de falsos positivos quando mudamos a regra de paragem a meio.',
        'Só a primeira afirmação descreve corretamente o fenómeno referido (os clientes que abandonaram a loja não estão lá para responder); as outras duas descrevem práticas incorretas.',
        'Define vies_sobrevivencia = True, parar_no_primeiro_p_baixo = False e amostra_de_conveniencia = False.',
      ],
      checks: [
        {
          label: 'Avalia corretamente vies_sobrevivencia',
          expr: 'vies_sobrevivencia is True',
          actualExpr: 'vies_sobrevivencia',
          hint: 'Os clientes que saíram são exatamente os que ficam de fora do inquérito.',
        },
        {
          label: 'Avalia corretamente parar_no_primeiro_p_baixo',
          expr: 'parar_no_primeiro_p_baixo is False',
          actualExpr: 'parar_no_primeiro_p_baixo',
          hint: 'Espreitar todos os dias e parar ao primeiro p < 0.05 multiplica os falsos positivos. A duração fixa-se antes, com o tamanho de amostra.',
        },
        {
          label: 'Avalia corretamente amostra_de_conveniencia',
          expr: 'amostra_de_conveniencia is False',
          actualExpr: 'amostra_de_conveniencia',
          hint: 'Quem segue a loja nas redes é mais novo e mais fiel do que o cliente médio.',
        },
      ],
    },
  ],
  'bi-15-qui-quadrado-anova': [
    {
      title: 'ANOVA: a faturação muda entre trimestres?',
      description:
        'Em vendas_sazonais.csv, por_dia já tem a faturação de cada dia (sub) e o seu trimestre. Completa as lacunas guiadas para calcular ss_entre (variação entre os trimestres), ss_dentro (variação dentro de cada trimestre), f_anova e diferenca_trimestres (True se f_anova > f_critico).',
      starterCode: `import pandas as pd

saz = pd.read_csv("dados/vendas_sazonais.csv")
saz["sub"] = saz["quantidade"] * saz["preco"]
saz["trimestre"] = "T" + ((saz["data"].str[5:7].astype(int) - 1) // 3 + 1).astype(str)
por_dia = saz.groupby(["data", "trimestre"])["sub"].sum().reset_index()
f_critico = 2.63  # tabela F a 5% com 3 e 361 graus de liberdade

media_geral = por_dia["sub"].mean()
grupos = por_dia.groupby("trimestre")["sub"]
k, n = grupos.ngroups, len(por_dia)

# Passo 1: variação entre trimestres -> soma de n_grupo * (media_grupo - media_geral) ** 2
ss_entre = None

# Passo 2: variação dentro de cada trimestre -> soma de (valor - media_do_seu_grupo) ** 2
# Dica: grupos.transform("mean") devolve a média do trimestre alinhada a cada linha de por_dia
ss_dentro = None

# Passo 3: razão F = (ss_entre / (k - 1)) / (ss_dentro / (n - k))
f_anova = None

# Passo 4: compara f_anova com f_critico
diferenca_trimestres = None
print(f_anova, diferenca_trimestres)`,
      solutionCode: `import pandas as pd

saz = pd.read_csv("dados/vendas_sazonais.csv")
saz["sub"] = saz["quantidade"] * saz["preco"]
saz["trimestre"] = "T" + ((saz["data"].str[5:7].astype(int) - 1) // 3 + 1).astype(str)
por_dia = saz.groupby(["data", "trimestre"])["sub"].sum().reset_index()
f_critico = 2.63  # tabela F a 5% com 3 e 361 graus de liberdade

media_geral = por_dia["sub"].mean()
grupos = por_dia.groupby("trimestre")["sub"]
ss_entre = (grupos.count() * (grupos.mean() - media_geral) ** 2).sum()
ss_dentro = ((por_dia["sub"] - grupos.transform("mean")) ** 2).sum()
k, n = grupos.ngroups, len(por_dia)
f_anova = (ss_entre / (k - 1)) / (ss_dentro / (n - k))
diferenca_trimestres = f_anova > f_critico
print(grupos.mean().round(2))
print(f"ANOVA: F = {f_anova:.1f} (crítico {f_critico})")`,
      successInsight:
        'A ANOVA confirma com rigor estatístico que os trimestres da Mercearia do Bairro não faturam todos ao mesmo ritmo, justificando orçamento e stock diferenciados por estação.',
      hints: [
        'A ANOVA compara duas fontes de variação: o quanto as médias dos trimestres se afastam da média global (sinal) versus o quanto os dias variam dentro do próprio trimestre (ruído).',
        'Usa grupos.count() e grupos.mean() para ss_entre; usa grupos.transform("mean") para subtrair a média do trimestre a cada dia em ss_dentro; depois divide cada soma pelos respetivos graus de liberdade (k - 1 e n - k).',
        'Escreve ss_entre = (grupos.count() * (grupos.mean() - media_geral) ** 2).sum(), ss_dentro = ((por_dia["sub"] - grupos.transform("mean")) ** 2).sum(), f_anova = (ss_entre / (k - 1)) / (ss_dentro / (n - k)) e diferenca_trimestres = f_anova > f_critico.',
      ],
      checks: [
        {
          label: 'Calcula f_anova corretamente e compara com f_critico',
          expr: 'abs(float(f_anova) - 24.411) < 0.01 and bool(diferenca_trimestres) is True',
          actualExpr: '(f_anova, diferenca_trimestres)',
          hint: 'ss_entre = soma de n_grupo × (média_grupo - média_geral)²; ss_dentro = soma de (valor - média do seu grupo)²; F = (ss_entre / (k - 1)) / (ss_dentro / (n - k)).',
        },
        {
          label: 'F calculado a partir dos dias',
          expr: 'abs(float(correr_com(por_dia=pd.DataFrame({"trimestre": ["T1", "T1", "T2", "T2"], "sub": [1.0, 3.0, 5.0, 7.0]}))["f_anova"]) - 8.0) < 1e-9',
          actualExpr:
            'correr_com(por_dia=pd.DataFrame({"trimestre": ["T1", "T1", "T2", "T2"], "sub": [1.0, 3.0, 5.0, 7.0]})).get("f_anova")',
          hint: 'Calcula as somas de quadrados a partir de por_dia, sem escrever o F à mão.',
        },
      ],
    },
  ],
  'bi-01-media-mediana': [
    {
      title: 'Caça ao Bug: média, mediana e cauda à direita',
      description:
        'Em vendas.csv (sub = quantidade * preco), o script abaixo calcula media_linha e mediana_linha, mas tem o sinal invertido na condição de cauda_direita (deve ser True quando a média é maior do que a mediana). Corrige o bug!',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

media_linha = df["sub"].mean()
mediana_linha = df["sub"].median()
# Bug: compras pontuais muito grandes puxam a média para cima da mediana (cauda à direita) — verifica o sinal!
cauda_direita = media_linha < mediana_linha
print(media_linha, mediana_linha, cauda_direita)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

media_linha = df["sub"].mean()
mediana_linha = df["sub"].median()
cauda_direita = media_linha > mediana_linha
print(f"Média {media_linha:.2f} € | mediana {mediana_linha:.2f} € | cauda à direita? {cauda_direita}")`,
      successInsight:
        'Perceber que a média fica acima da mediana explica à Mercearia do Bairro porque a maioria dos clientes gasta menos por linha do que o valor médio sugere.',
      hints: [
        'Numa distribuição com cauda à direita (poucos valores muito altos), a média é arrastada para cima enquanto a mediana fica mais perto das compras típicas.',
        'Compara a linha de cauda_direita com a definição do enunciado: queres testar se media_linha é maior do que mediana_linha.',
        'Troca < por > na linha cauda_direita = media_linha > mediana_linha.',
      ],
      checks: [
        {
          label: 'Calcula media_linha e mediana_linha corretamente',
          expr: 'abs(float(media_linha) - 5.2979) < 0.001 and abs(float(mediana_linha) - 3.50) < 0.001',
          actualExpr: '(media_linha, mediana_linha)',
          hint: 'df["sub"].mean() e df["sub"].median().',
        },
        {
          label: 'cauda_direita calculada a partir dos dados',
          expr: 'bool(cauda_direita) is True and bool(correr_com(df=pd.DataFrame({"quantidade": [1, 1, 1], "preco": [1.0, 9.0, 10.0]}))["cauda_direita"]) is False',
          actualExpr: 'cauda_direita',
          hint: 'cauda_direita = media_linha > mediana_linha.',
        },
      ],
    },
  ],
  'bi-02-quartis-outliers': [
    {
      title: 'Dias fora do normal',
      description:
        'Aplica a regra do IQR à faturação diária de vendas.csv: soma o sub por data e guarda q1, q3, limite_superior (q3 + 1.5 × IQR), dias_excecionais (dias acima do limite) e dia_recorde.',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

por_dia = None
q1 = None
q3 = None
limite_superior = None
dias_excecionais = None
dia_recorde = None
print(q1, q3, limite_superior, dias_excecionais, dia_recorde)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]

por_dia = df.groupby("data")["sub"].sum()
q1 = por_dia.quantile(0.25)
q3 = por_dia.quantile(0.75)
limite_superior = q3 + 1.5 * (q3 - q1)
dias_excecionais = int((por_dia > limite_superior).sum())
dia_recorde = por_dia.idxmax()
print(f"Q1 {q1:.2f} € | Q3 {q3:.2f} € | limite {limite_superior:.2f} € | {dias_excecionais} dias acima | recorde {dia_recorde}")`,
      successInsight:
        'Detetar automaticamente os dias fora do normal com a regra do IQR ajuda a Mercearia do Bairro a investigar o que correu especialmente bem nesses picos e tentar replicá-lo.',
      hints: [
        'A regra do IQR usa a distância entre o 3.º quartil (75%) e o 1.º quartil (25%) para definir uma cerca objetiva acima da qual um dia é considerado excecional.',
        'Agrupa por "data" somando "sub", obtém os quantis 0.25 e 0.75, calcula q3 + 1.5 * (q3 - q1), conta quantos dias superam esse limite e guarda o índice do máximo.',
        'Usa por_dia.quantile(0.25), por_dia.quantile(0.75), limite_superior = q3 + 1.5 * (q3 - q1), dias_excecionais = int((por_dia > limite_superior).sum()) e dia_recorde = por_dia.idxmax().',
      ],
      checks: [
        {
          label: 'Calcula q1, q3 e limite_superior pela regra do IQR',
          expr: 'abs(float(q1) - 50.90) < 0.01 and abs(float(q3) - 93.52) < 0.01 and abs(float(limite_superior) - 157.45) < 0.01',
          actualExpr: '(q1, q3, limite_superior)',
          hint: 'por_dia = df.groupby("data")["sub"].sum(), depois .quantile(0.25) e .quantile(0.75).',
        },
        {
          label: 'Conta dias_excecionais e identifica dia_recorde',
          expr: 'int(dias_excecionais) == 2 and dia_recorde == "2025-09-14"',
          actualExpr: '(dias_excecionais, dia_recorde)',
          hint: '(por_dia > limite_superior).sum() e por_dia.idxmax().',
        },
        {
          label: 'A regra funciona com outros dias',
          expr: 'int(correr_com(df=pd.DataFrame({"data": ["d1", "d2", "d3", "d4", "d5"], "quantidade": [1, 1, 1, 1, 1], "preco": [1.0, 2.0, 3.0, 4.0, 100.0]}))["dias_excecionais"]) == 1',
          actualExpr:
            'correr_com(df=pd.DataFrame({"data": ["d1", "d2", "d3", "d4", "d5"], "quantidade": [1, 1, 1, 1, 1], "preco": [1.0, 2.0, 3.0, 4.0, 100.0]})).get("dias_excecionais")',
          hint: 'Calcula os quartis a partir de por_dia, sem números escritos à mão.',
        },
      ],
    },
  ],
  'bi-08-teste-ab': [
    {
      title: 'Lisboa gasta mais do que o Porto?',
      description:
        'Junta vendas.csv a clientes.csv e compara o sub por linha dos clientes de Lisboa (a) e do Porto (b) com o mesmo teste da etapa: diferenca (Lisboa menos Porto), estatistica_t, p_valor e significativo.',
      starterCode: `import math
import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")

diferenca = None
estatistica_t = None
p_valor = None
significativo = None
print(diferenca, estatistica_t, p_valor, significativo)`,
      solutionCode: `import math
import pandas as pd

vendas = pd.read_csv("dados/vendas.csv")
clientes = pd.read_csv("dados/clientes.csv")
vendas["sub"] = vendas["quantidade"] * vendas["preco"]
juntas = vendas.merge(clientes, left_on="cliente_id", right_on="id")

a = juntas[juntas["cidade"] == "Lisboa"]["sub"]
b = juntas[juntas["cidade"] == "Porto"]["sub"]
diferenca = a.mean() - b.mean()
erro_padrao = math.sqrt(a.var() / len(a) + b.var() / len(b))
estatistica_t = diferenca / erro_padrao
p_valor = math.erfc(abs(estatistica_t) / math.sqrt(2))
significativo = p_valor < 0.05
print(f"Diferença {diferenca:.3f} € | t = {estatistica_t:.2f} | p = {p_valor:.2f} | significativo? {significativo}")`,
      successInsight:
        'Testar se a diferença entre Lisboa e Porto é estatisticamente significativa evita que a Mercearia do Bairro crie tabelas de preços distintas para ruído puramente aleatório.',
      hints: [
        'Antes de testar duas cidades, traz a coluna "cidade" para as vendas e separa duas séries de subtotais: uma para Lisboa e outra para o Porto.',
        'Calcula a diferença entre médias, divide pelo erro padrão conjunto sqrt(var_a/n_a + var_b/n_b) para obter t, converte em p_valor bilateral com math.erfc e testa p_valor < 0.05.',
        'Usa erro_padrao = math.sqrt(a.var() / len(a) + b.var() / len(b)), estatistica_t = diferenca / erro_padrao, p_valor = math.erfc(abs(estatistica_t) / math.sqrt(2)) e significativo = p_valor < 0.05.',
      ],
      checks: [
        {
          label: 'Calcula diferenca e estatistica_t entre Lisboa e Porto',
          expr: 'abs(float(diferenca) - (-0.01715)) < 0.0005 and abs(float(estatistica_t) - (-0.0658)) < 0.002',
          actualExpr: '(diferenca, estatistica_t)',
          hint: 'Junta as cidades com merge e separa a = Lisboa, b = Porto.',
        },
        {
          label: 'Calcula p_valor e conclui corretamente em significativo',
          expr: 'abs(float(p_valor) - 0.9476) < 0.002 and bool(significativo) is False',
          actualExpr: '(p_valor, significativo)',
          hint: 'p_valor = math.erfc(abs(estatistica_t) / math.sqrt(2)).',
        },
        {
          label: 'O teste usa os dados',
          expr: 'abs(float(correr_com(vendas=pd.DataFrame({"cliente_id": [1, 1, 2, 2], "quantidade": [1, 1, 1, 1], "preco": [2.0, 4.0, 1.0, 3.0]}), clientes=pd.DataFrame({"id": [1, 2], "cidade": ["Lisboa", "Porto"]}))["diferenca"]) - 1.0) < 1e-9',
          actualExpr:
            'correr_com(vendas=pd.DataFrame({"cliente_id": [1, 1, 2, 2], "quantidade": [1, 1, 1, 1], "preco": [2.0, 4.0, 1.0, 3.0]}), clientes=pd.DataFrame({"id": [1, 2], "cidade": ["Lisboa", "Porto"]})).get("diferenca")',
          hint: 'Calcula a partir de vendas e clientes, sem números escritos à mão.',
        },
      ],
    },
  ],
  'bi-16-regressao-multipla': [
    {
      title: 'Uma variável inútil e o R² ajustado',
      description:
        'Junta ao modelo da etapa uma variável sem sentido: dia_par (1 se o dia do mês for par). Completa o esqueleto guiado dentro de ajustar(colunas) para guardar r2_sem, r2_aj_sem, r2_com, r2_aj_com, r2_subiu e r2_ajustado_desceu.',
      starterCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]
por_dia = df.groupby("data").agg(clientes=("cliente_id", "nunique"), faturacao=("sub", "sum")).reset_index()
por_dia["fim_de_semana"] = (pd.to_datetime(por_dia["data"]).dt.day_of_week >= 5).astype(int)
por_dia["dezembro"] = (por_dia["data"].str[5:7] == "12").astype(int)
por_dia["dia_par"] = (por_dia["data"].str[8:10].astype(int) % 2 == 0).astype(int)


def ajustar(colunas):
    """Devolve (r2, r2_ajustado) do modelo faturacao ~ colunas."""
    n = len(por_dia)
    y = por_dia["faturacao"].to_numpy()
    # Passo 1: monta a matriz X com uma coluna de 1s (interceção) seguida das colunas pedidas (np.column_stack)
    X = None
    # Passo 2: estima os coeficientes por mínimos quadrados com np.linalg.lstsq(X, y, rcond=None)[0]
    coef = None
    # Passo 3: calcula R² = 1 - soma((y - X @ coef) ** 2) / soma((y - y.mean()) ** 2)
    r2 = None
    # Passo 4: calcula o R² ajustado penalizando p = len(colunas) variáveis
    r2_ajustado = None
    return r2, r2_ajustado


r2_sem, r2_aj_sem = ajustar(["clientes", "fim_de_semana", "dezembro"])
r2_com, r2_aj_com = ajustar(["clientes", "fim_de_semana", "dezembro", "dia_par"])
# Passo 5: compara o modelo com dia_par frente ao modelo sem dia_par
r2_subiu = None
r2_ajustado_desceu = None
print(r2_sem, r2_aj_sem, r2_com, r2_aj_com)`,
      solutionCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]
por_dia = df.groupby("data").agg(clientes=("cliente_id", "nunique"), faturacao=("sub", "sum")).reset_index()
por_dia["fim_de_semana"] = (pd.to_datetime(por_dia["data"]).dt.day_of_week >= 5).astype(int)
por_dia["dezembro"] = (por_dia["data"].str[5:7] == "12").astype(int)
por_dia["dia_par"] = (por_dia["data"].str[8:10].astype(int) % 2 == 0).astype(int)


def ajustar(colunas):
    """Devolve (r2, r2_ajustado) do modelo faturacao ~ colunas."""
    n = len(por_dia)
    y = por_dia["faturacao"].to_numpy()
    X = np.column_stack([np.ones(n)] + [por_dia[c] for c in colunas])
    coef = np.linalg.lstsq(X, y, rcond=None)[0]
    r2 = 1 - ((y - X @ coef) ** 2).sum() / ((y - y.mean()) ** 2).sum()
    r2_ajustado = 1 - (1 - r2) * (n - 1) / (n - len(colunas) - 1)
    return r2, r2_ajustado


r2_sem, r2_aj_sem = ajustar(["clientes", "fim_de_semana", "dezembro"])
r2_com, r2_aj_com = ajustar(["clientes", "fim_de_semana", "dezembro", "dia_par"])
r2_subiu = r2_com > r2_sem
r2_ajustado_desceu = r2_aj_com < r2_aj_sem
print(f"Sem dia_par: R² {r2_sem:.4f}, ajustado {r2_aj_sem:.4f}")
print(f"Com dia_par: R² {r2_com:.4f}, ajustado {r2_aj_com:.4f}")`,
      successInsight:
        'Olhar para o R² ajustado impede a equipa da Mercearia do Bairro de complicar modelos de previsão de vendas com variáveis inúteis que só parecem melhorar o ajuste por acaso.',
      hints: [
        'Acrescentar qualquer coluna nunca faz o R² simples descer, mas o R² ajustado penaliza cada variável extra se ela não explicar variação suficiente.',
        'Constrói X empilhando np.ones(n) com [por_dia[c] for c in colunas], ajusta com np.linalg.lstsq, calcula o R² a partir das previsões X @ coef e aplica a fórmula do R² ajustado com p = len(colunas).',
        'Usa X = np.column_stack([np.ones(n)] + [por_dia[c] for c in colunas]), coef = np.linalg.lstsq(X, y, rcond=None)[0], r2 = 1 - ((y - X @ coef) ** 2).sum() / ((y - y.mean()) ** 2).sum() e r2_ajustado = 1 - (1 - r2) * (n - 1) / (n - len(colunas) - 1).',
      ],
      checks: [
        {
          label: 'Calcula r2_sem e r2_aj_sem para o modelo base',
          expr: 'abs(float(r2_sem) - 0.73457) < 0.0001 and abs(float(r2_aj_sem) - 0.73236) < 0.0001',
          actualExpr: '(r2_sem, r2_aj_sem)',
          hint: 'X = np.column_stack([np.ones(n)] + [por_dia[c] for c in colunas]) e np.linalg.lstsq. No R² ajustado, p = len(colunas).',
        },
        {
          label: 'Calcula r2_com, r2_aj_com e verifica o comportamento dos dois R²',
          expr: 'abs(float(r2_com) - 0.73501) < 0.0001 and abs(float(r2_aj_com) - 0.73207) < 0.0001 and bool(r2_subiu) is True and bool(r2_ajustado_desceu) is True',
          actualExpr: '(r2_com, r2_aj_com, r2_subiu, r2_ajustado_desceu)',
          hint: 'O R² normal nunca desce ao acrescentar variáveis; o ajustado desce se a variável não ajudar o suficiente.',
        },
      ],
    },
  ],
  'bi-17-simulacao-bootstrap': [
    {
      title: 'Bootstrap: IC da mediana do cesto',
      description:
        'Tens só uma amostra de 200 cestos (amostra, já preparada). Com rng = np.random.default_rng(1), faz 2000 reamostras com reposição do mesmo tamanho e guarda a mediana de cada uma em boot. Guarda mediana_amostra, ic_inferior e ic_superior (percentis 2.5 e 97.5 de boot) e mediana_real_dentro (True se a mediana de todos os cestos, 8.40 €, ficar dentro do intervalo).',
      starterCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]
por_cesto = df.groupby(["data", "cliente_id"])["sub"].sum()
amostra = por_cesto.sample(200, random_state=7).to_numpy()
rng = np.random.default_rng(1)

boot = None
mediana_amostra = None
ic_inferior = None
ic_superior = None
mediana_real_dentro = None
print(mediana_amostra, ic_inferior, ic_superior, mediana_real_dentro)`,
      solutionCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
df["sub"] = df["quantidade"] * df["preco"]
por_cesto = df.groupby(["data", "cliente_id"])["sub"].sum()
amostra = por_cesto.sample(200, random_state=7).to_numpy()
rng = np.random.default_rng(1)

boot = np.array([np.median(rng.choice(amostra, size=len(amostra))) for _ in range(2000)])
mediana_amostra = np.median(amostra)
ic_inferior, ic_superior = np.percentile(boot, [2.5, 97.5])
mediana_real_dentro = ic_inferior <= por_cesto.median() <= ic_superior
print(f"Mediana da amostra {mediana_amostra:.2f} € | IC 95% bootstrap: {ic_inferior:.2f} € a {ic_superior:.2f} €")
print("A mediana real (8.40 €) está dentro?", mediana_real_dentro)`,
      successInsight:
        'Com bootstrap, a Mercearia do Bairro consegue estimar intervalos de confiança até para a mediana do cesto — onde não existe uma fórmula clássica simples.',
      hints: [
        'O bootstrap simula 2000 novas amostras do mesmo tamanho sorteando elementos de amostra com reposição e guardando a mediana de cada repetição.',
        'Depois de construir o array boot com 2000 medianas, usa np.percentile(boot, [2.5, 97.5]) para os limites e testa se por_cesto.median() está entre ic_inferior e ic_superior.',
        'Usa boot = np.array([np.median(rng.choice(amostra, size=len(amostra))) for _ in range(2000)]), mediana_amostra = np.median(amostra), ic_inferior, ic_superior = np.percentile(boot, [2.5, 97.5]) e mediana_real_dentro = ic_inferior <= por_cesto.median() <= ic_superior.',
      ],
      checks: [
        {
          label: 'Gera as 2000 medianas de bootstrap e calcula mediana_amostra',
          expr: 'len(boot) == 2000 and abs(float(mediana_amostra) - 8.97) < 0.001',
          actualExpr: '(len(boot) if boot is not None else None, mediana_amostra)',
          hint: 'boot = np.array([np.median(rng.choice(amostra, size=len(amostra))) for _ in range(2000)]).',
        },
        {
          label: 'IC pelos percentis 2.5 e 97.5 de boot, à volta da mediana',
          expr: '(lambda q: abs(float(ic_inferior) - q[0]) < 1e-9 and abs(float(ic_superior) - q[1]) < 1e-9)(np.percentile(boot, [2.5, 97.5])) and float(ic_inferior) < float(mediana_amostra) < float(ic_superior) and float(ic_superior) - float(ic_inferior) > 0.5',
          actualExpr: '(ic_inferior, ic_superior)',
          hint: 'ic_inferior, ic_superior = np.percentile(boot, [2.5, 97.5]). Se a largura for zero, esqueceste a reposição.',
        },
        {
          label: 'Verifica corretamente se a mediana real fica dentro do intervalo',
          expr: 'bool(mediana_real_dentro) is True',
          actualExpr: 'mediana_real_dentro',
          hint: 'ic_inferior <= por_cesto.median() <= ic_superior.',
        },
      ],
    },
    {
      title: 'Teste de permutação: o fim de semana outra vez',
      description:
        'Repete o teste A/B do fim de semana sem fórmulas. diferenca_observada = média do sub ao fim de semana menos nos dias úteis. Com rng = np.random.default_rng(0), baralha os rótulos fds 2000 vezes (rng.permutation) e guarda a diferença de cada baralhação em diferencas. p_valor_perm = fração de |diferencas| ≥ |diferenca_observada|; significativo se for menor do que 0.05.',
      starterCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
sub = (df["quantidade"] * df["preco"]).to_numpy()
fds = (pd.to_datetime(df["data"]).dt.day_of_week >= 5).to_numpy()
rng = np.random.default_rng(0)

diferenca_observada = None
diferencas = None
p_valor_perm = None
significativo = None
print(diferenca_observada, p_valor_perm, significativo)`,
      solutionCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas.csv")
sub = (df["quantidade"] * df["preco"]).to_numpy()
fds = (pd.to_datetime(df["data"]).dt.day_of_week >= 5).to_numpy()
rng = np.random.default_rng(0)

diferenca_observada = sub[fds].mean() - sub[~fds].mean()
diferencas = []
for _ in range(2000):
    baralhado = rng.permutation(fds)
    diferencas.append(sub[baralhado].mean() - sub[~baralhado].mean())
diferencas = np.array(diferencas)
p_valor_perm = (np.abs(diferencas) >= abs(diferenca_observada)).mean()
significativo = p_valor_perm < 0.05
print(f"Diferença observada {diferenca_observada:.3f} € | p (permutação) = {p_valor_perm:.3f} | significativo? {significativo}")`,
      successInsight:
        'Validar hipóteses por permutação dá à Mercearia do Bairro uma forma transparente e sem pressupostos pesados para confirmar se o fim de semana altera mesmo o valor por linha.',
      hints: [
        'Se o dia da semana não fizesse diferença nenhuma, baralhar aleatoriamente os rótulos fds produziria diferenças parecidas com a diferença observada.',
        'Calcula sub[fds].mean() - sub[~fds].mean(), repete 2000 vezes com baralhado = rng.permutation(fds), converte diferencas em array NumPy e mede a proporção de valores absolutos >= abs(diferenca_observada).',
        'Usa diferencas = np.array([sub[b].mean() - sub[~b].mean() for b in (rng.permutation(fds) for _ in range(2000))]), p_valor_perm = (np.abs(diferencas) >= abs(diferenca_observada)).mean() e significativo = p_valor_perm < 0.05.',
      ],
      checks: [
        {
          label: 'Calcula diferenca_observada entre fim de semana e dias úteis',
          expr: 'abs(float(diferenca_observada) - (-0.2776)) < 0.001',
          actualExpr: 'diferenca_observada',
          hint: 'sub[fds].mean() - sub[~fds].mean().',
        },
        {
          label: 'Executa as 2000 permutações e calcula p_valor_perm corretamente',
          expr: 'len(diferencas) == 2000 and abs(float(p_valor_perm) - float((np.abs(diferencas) >= abs(diferenca_observada)).mean())) < 1e-9 and 0.05 <= float(p_valor_perm) <= 0.13',
          actualExpr: '(len(diferencas) if diferencas is not None else None, p_valor_perm)',
          hint: 'Em cada volta: baralhado = rng.permutation(fds) e guarda sub[baralhado].mean() - sub[~baralhado].mean().',
        },
        {
          label: 'Avalia corretamente significativo a partir de p_valor_perm',
          expr: 'bool(significativo) is False',
          actualExpr: 'significativo',
          hint: 'significativo = p_valor_perm < 0.05.',
        },
      ],
    },
  ],
  'bi-18-inteligencia-tempo': [
    {
      title: 'Acumulado do mês até ao dia 15 (MTD)',
      description:
        'Em dezembro, a gestão quer saber a meio do mês quanto já se faturou. Em vendas_sazonais.csv, guarda mtd_15_dezembro (faturação de 1 a 15 de dezembro), total_dezembro e pct_do_mes (percentagem do mês feita até dia 15, 2 casas). Em DAX seria TOTALMTD; em pandas, um filtro de datas e uma soma.',
      starterCode: `import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]

mtd_15_dezembro = None
total_dezembro = None
pct_do_mes = None
print(mtd_15_dezembro, total_dezembro, pct_do_mes)`,
      solutionCode: `import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]

dezembro = df[df["data"].str.slice(0, 7) == "2025-12"]
mtd_15_dezembro = round(float(dezembro[dezembro["data"] <= "2025-12-15"]["sub"].sum()), 2)
total_dezembro = round(float(dezembro["sub"].sum()), 2)
pct_do_mes = round(mtd_15_dezembro / total_dezembro * 100, 2)
print(f"Até dia 15: {mtd_15_dezembro} € de {total_dezembro} € ({pct_do_mes}% do mês)")`,
      successInsight:
        'Acompanhar o acumulado do mês a meio de dezembro ajuda a Mercearia do Bairro a calibrar encomendas de Natal para a segunda quinzena, quando o ritmo acelera.',
      hints: [
        'Como as datas estão no formato ISO "AAAA-MM-DD", podes filtrar o mês de dezembro pelo prefixo e comparar datas diretamente com <= "2025-12-15".',
        'Isola primeiro as linhas de "2025-12", soma "sub" até dia 15 e no mês inteiro (arredondados a 2 casas), e calcula a percentagem mtd / total * 100.',
        'Usa dezembro = df[df["data"].str.slice(0, 7) == "2025-12"], mtd_15_dezembro = round(float(dezembro[dezembro["data"] <= "2025-12-15"]["sub"].sum()), 2), total_dezembro = round(float(dezembro["sub"].sum()), 2) e pct_do_mes = round(mtd_15_dezembro / total_dezembro * 100, 2).',
      ],
      checks: [
        {
          label: 'Calcula mtd_15_dezembro e total_dezembro corretamente',
          expr: 'abs(float(mtd_15_dezembro) - 2942.46) < 0.01 and abs(float(total_dezembro) - 6317.85) < 0.01',
          actualExpr: '(mtd_15_dezembro, total_dezembro)',
          hint: 'Filtra dezembro e depois data <= "2025-12-15".',
        },
        {
          label: 'Calcula pct_do_mes arredondado a 2 casas',
          expr: 'abs(float(pct_do_mes) - 46.57) < 0.01',
          actualExpr: 'pct_do_mes',
          hint: 'mtd_15_dezembro / total_dezembro * 100.',
        },
      ],
    },
  ],
  'bi-19-series-temporais': [
    {
      title: 'O Natal puxa a tendência',
      description:
        'Ajusta a tendência linear da faturação diária de vendas_sazonais.csv duas vezes: com o ano todo (declive_com) e sem dezembro (declive_sem). Guarda natal_pesa = True se o declive com dezembro for mais de 1,5 vezes o declive sem dezembro.',
      starterCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]
serie = df.groupby("data")["sub"].sum()

declive_com = None
declive_sem = None
natal_pesa = None
print(declive_com, declive_sem, natal_pesa)`,
      solutionCode: `import numpy as np
import pandas as pd

df = pd.read_csv("dados/vendas_sazonais.csv")
df["sub"] = df["quantidade"] * df["preco"]
serie = df.groupby("data")["sub"].sum()

declive_com = np.polyfit(np.arange(len(serie)), serie.values, 1)[0]
sem_dezembro = serie[serie.index.str.slice(5, 7) != "12"]
declive_sem = np.polyfit(np.arange(len(sem_dezembro)), sem_dezembro.values, 1)[0]
natal_pesa = declive_com > 1.5 * declive_sem
print(f"Com dezembro: +{declive_com:.3f} €/dia | sem dezembro: +{declive_sem:.3f} €/dia")`,
      successInsight:
        'Separar a tendência estrutural do efeito pontual de dezembro impede a Mercearia do Bairro de sobrestimar o crescimento orgânico ao planear o ano seguinte.',
      hints: [
        'Um pico forte no último mês do ano pode inclinar artificialmente a reta de tendência; comparar o declive com e sem dezembro revela o crescimento real do negócio.',
        'Ajusta uma reta de grau 1 com np.polyfit(np.arange(len(...)), ..., 1)[0] sobre serie completa e sobre serie filtrada sem o mês "12", e compara declive_com > 1.5 * declive_sem.',
        'Usa declive_com = np.polyfit(np.arange(len(serie)), serie.values, 1)[0], sem_dezembro = serie[serie.index.str.slice(5, 7) != "12"], declive_sem = np.polyfit(np.arange(len(sem_dezembro)), sem_dezembro.values, 1)[0] e natal_pesa = declive_com > 1.5 * declive_sem.',
      ],
      checks: [
        {
          label: 'Calcula declive_com e declive_sem com regressão linear',
          expr: 'abs(float(declive_com) - 0.24692) < 0.0005 and abs(float(declive_sem) - 0.13657) < 0.0005',
          actualExpr: '(declive_com, declive_sem)',
          hint: 'Filtra os dias cujo mês não é "12" e volta a usar np.polyfit com t = 0, 1, 2, ...',
        },
        {
          label: 'Avalia corretamente o impacto de dezembro em natal_pesa',
          expr: 'bool(natal_pesa) is True',
          actualExpr: 'natal_pesa',
          hint: 'natal_pesa = declive_com > 1.5 * declive_sem.',
        },
      ],
    },
  ],
};
