# Semana 12: Estatística Descritiva, KPIs e Power BI

> **Na app:** Estatística, etapas 01 e 02. [abrir a etapa 01 da trilha Estatística](https://web-one-nu-34.vercel.app/#vista=academia&trilha=estatistica&licao=bi-01-media-mediana). Esta lição é só a introdução: a trilha Estatística da app continua com probabilidade, intervalos de confiança, testes A/B, qui-quadrado e regressão, e a trilha Visualização & BI cobre gráficos, Excel e Power BI.

## A analogia: porque é que a média mente quando entra um milionário na mercearia

Imagina 9 clientes que compram um pão (`0.25 €`) e 1 restaurante que compra 20 garrafões de azeite (`150.00 €`):
- A **média** diz que cada cliente gastou `15.23 €` (ninguém gastou perto disto!).
- A **mediana** (o valor exatamente no meio depois de pôr os talões por ordem) diz `0.25 €` — retrata muito melhor o cliente típico.

## As medidas que todo o Analista domina (estilo W3Schools)

| Medida | O que responde | Python (`statistics`) | Pandas | SQL (PostgreSQL) |
| --- | --- | --- | --- | --- |
| **Média** | Se dividíssemos tudo por igual, quanto cabia a cada linha? | `mean(valores)` | `s.mean()` | `AVG(col)` |
| **Mediana (P50)** | Qual o valor que divide a amostra exatamente a meio? | `median(valores)` | `s.median()` | `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY col)` |
| **Desvio-padrão** | Os valores andam colados à média ou muito espalhados? | `stdev(valores)` | `s.std()` | `STDDEV(col)` |
| **Amplitude Interquartil (IQR)** | Intervalo dos 50% centrais (`Q3 - Q1`), útil para detetar *outliers* | `quantiles(v, n=4)` | `s.quantile(0.75) - s.quantile(0.25)` | `PERCENTILE_CONT(0.75) - PERCENTILE_CONT(0.25)` |

## Experimenta partir (5 minutos)

Abre o Python (ou um ficheiro de teste) e corre estes 3 mini-experimentos rápidos:

1. **Testa o efeito do "milionário":**
   ```python
   from statistics import mean, median, quantiles, stdev

   taloes = [0.25] * 9 + [150.00]
   print("Média:", round(mean(taloes), 2), "| Mediana:", median(taloes))
   ```
   Troca `150.00` por `1500.00` e corre outra vez. Qual das duas medidas disparou e qual nem se mexeu?
2. **Parte o `stdev` com poucos dados:** experimenta `stdev([5.0])` (só 1 talão) e `mean([])` (lista vazia). Lê a mensagem de `StatisticsError`: porque é que o Python se recusa a calcular a dispersão com apenas um valor?
3. **Compara `stdev` vs `IQR`:** com `taloes = [0.25] * 9 + [1500.00]`, calcula `q1, _, q3 = quantiles(taloes, n=4)` e imprime `q3 - q1` ao lado de `stdev(taloes)`. Repara como o IQR continua calmo mesmo com um outlier extremo.

## Modelação em Estrela (*Star Schema*) para Power BI

Quando levas os dados da Mercearia para o Power BI (Fase 4):
1. **Tabela de Factos (`vendas`)**: fica no centro, comprida (5 078 linhas), com datas, chaves estrangeiras (`cliente_id`, `produto_id`) e métricas numéricas (`quantidade`, `preco`).
2. **Tabelas de Dimensão (`produtos`, `clientes`, `calendario`)**: ficam à volta, curtas, com os atributos pelos quais filtras nos gráficos (`categoria`, `cidade`, `mes`, `dia_semana`).
3. **Medidas DAX essenciais**:
   ```dax
   Faturacao Total = SUMX(vendas, vendas[quantidade] * vendas[preco])
   Ticket Medio por Linha = DIVIDE([Faturacao Total], COUNTROWS(vendas))
   Quota Categoria % = DIVIDE([Faturacao Total], CALCULATE([Faturacao Total], ALL(produtos[categoria])))
   ```

### Mini-exemplo numérico da Mercearia: como `SUMX`, `CALCULATE` e `ALL` funcionam

Imagina uma mini-tabela `vendas` com apenas 3 linhas de um dia calmo na Mercearia:

| Linha | Produto | Categoria | `quantidade` | `preco` | `quantidade * preco` |
| --- | --- | --- | ---: | ---: | ---: |
| 1 | Pão | Padaria | 8 | `0.25 €` | `2.00 €` |
| 2 | Bananas (kg) | Frutaria | 5 | `1.60 €` | `8.00 €` |
| 3 | Azeite | Mercearia | 2 | `7.50 €` | `15.00 €` |

Agora vê cada uma das 3 funções DAX a trabalhar nestes números:

1. **`SUMX` (multiplica linha a linha e só depois soma):**
   - `SUMX(vendas, vendas[quantidade] * vendas[preco])` faz `(8 × 0.25) + (5 × 1.60) + (2 × 7.50) = 2.00 + 8.00 + 15.00 = 25.00 €`.
   - *Porque não usar `SUM(quantidade) * SUM(preco)`?* Porque isso faria `(8 + 5 + 2) × (0.25 + 1.60 + 7.50) = 15 × 9.35 = 140.25 €` — um erro grave!
2. **`CALCULATE` (muda ou acrescenta um filtro antes de calcular):**
   - `CALCULATE([Faturacao Total], produtos[categoria] = "Mercearia")` aplica o filtro `"Mercearia"` antes de somar e devolve sempre **`15.00 €`**, mesmo que o resto do cartão esteja a olhar para a loja toda.
3. **`ALL` (limpa o filtro da categoria para obter o denominador da quota):**
   - Num gráfico por categoria, quando o Power BI está na linha **Mercearia**, `[Faturacao Total]` vê apenas `15.00 €`.
   - Sem `ALL`, dividir por `[Faturacao Total]` daria `15.00 / 15.00 = 100%` em todas as linhas!
   - Com `CALCULATE([Faturacao Total], ALL(produtos[categoria]))`, o Power BI ignora o filtro da linha e vê os **`25.00 €`** da loja inteira:
     - **Padaria:** `2.00 / 25.00 = 8%`
     - **Frutaria:** `8.00 / 25.00 = 32%`
     - **Mercearia:** `15.00 / 25.00 = 60%`

## Exercícios

Completa `exercicios/semana12_estatistica.py` e corre `python verificar.py 12`.
