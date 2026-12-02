# Prática guiada: Excel e Power BI

> **Na app:** Visualização & BI, etapa 06. [abrir a folha de respostas](https://web-one-nu-34.vercel.app/#vista=academia&trilha=bi&licao=bi-10-pratica-excel-powerbi). Escreve lá os 8 números que encontrares.

Já calculaste estas métricas em SQL e em pandas. Aqui vais calculá-las no Excel e no Power BI, com os mesmos dados. No fim, escreve os números na folha de respostas da etapa **06 da trilha Visualização & BI** da app: a bancada diz-te quais estão certos.

**Precisas de:** Excel 365 ou 2021 (para o `PROCX`) e Power BI Desktop (gratuito, só para Windows). Os ficheiros estão na pasta `dados/`: `vendas.csv`, `produtos.csv` e `clientes.csv`.

> No Excel em português os argumentos separam-se com ponto e vírgula (`;`). Em inglês usa-se a vírgula (`,`). Por baixo de cada fórmula está o nome equivalente em inglês, fora do bloco de código para poderes copiar diretamente sem limpar texto extra.

---

## Parte 1: Excel

### Preparar os dados

- [ ] Abre um livro novo e vai a **Dados > Obter Dados > De Ficheiro > De Texto/CSV**. Escolhe `vendas.csv` e carrega em **Carregar**.
- [ ] Em **Estrutura da Tabela**, muda o nome da tabela criada para `Vendas`.
- [ ] Repete o carregamento para `produtos.csv` (tabela `Produtos`) e `clientes.csv` (tabela `Clientes`).

> Se os preços aparecerem como texto (alinhados à esquerda), o separador decimal não foi reconhecido. No Power Query, muda o tipo da coluna `preco` com **Utilizar Região** e escolhe Inglês (Estados Unidos).

### Excel 1: faturação total

- [ ] Na tabela `Vendas`, cria a coluna `Subtotal` (escreve `Subtotal` na primeira coluna vazia) e introduz na linha de baixo:

```excel
=[@quantidade]*[@preco]
```

- [ ] Numa célula fora da tabela, soma a coluna `Subtotal` inteira:

```excel
=SOMA(Vendas[Subtotal])
```

*(Em inglês: `SUM`)*

- [ ] Anota a resposta: `total_faturacao`

### Excel 2: faturação do Pão

- [ ] Numa célula fora da tabela, soma apenas as linhas cujo produto é `"Pão"`:

```excel
=SOMA.SE.S(Vendas[Subtotal]; Vendas[produto]; "Pão")
```

*(Em inglês: `SUMIFS`, separando argumentos com vírgula `,`)*

O primeiro argumento é o que se soma; depois vêm pares de "coluna do critério; critério". É o `WHERE produto = 'Pão'` do SQL.

- [ ] Anota a resposta: `faturacao_pao`

### Excel 3: faturação da Charcutaria

A tabela `Vendas` não tem a categoria. Vamos buscá-la a `Produtos`, como num `JOIN`.

- [ ] Cria a coluna `Categoria` na tabela `Vendas`:

```excel
=PROCX([@produto_id]; Produtos[id]; Produtos[categoria])
```

*(Em inglês: `XLOOKUP`, separando argumentos com vírgula `,`)*

- [ ] Soma o `Subtotal` apenas para `"Charcutaria"`:

```excel
=SOMA.SE.S(Vendas[Subtotal]; Vendas[Categoria]; "Charcutaria")
```

*(Em inglês: `SUMIFS`)*

- [ ] Anota a resposta: `faturacao_charcutaria`

### Excel 4: o melhor mês

- [ ] Cria a coluna `Mes` na tabela `Vendas`:

```excel
=TEXTO([@data]; "aaaa-mm")
```

*(Em inglês: `TEXT([@data], "yyyy-mm")`)*

- [ ] Clica na tabela e vai a **Inserir > Tabela Dinâmica**.
- [ ] Arrasta `Mes` para **Linhas** e `Subtotal` para **Valores** (Soma de Subtotal).
- [ ] Clica com o botão direito num valor e escolhe **Ordenar > Do Maior para o Menor**.
- [ ] Anota as respostas: `mes_top` (como texto, por exemplo `"2025-01"`) e `faturacao_mes_top`

---

## Parte 2: Power BI

### Preparar o modelo

- [ ] Vai a **Base > Obter dados > Texto/CSV** e carrega `vendas.csv`, `produtos.csv` e `clientes.csv`.
- [ ] Abre a vista **Modelo** (o terceiro ícone à esquerda) e confirma que existem estas duas relações (se faltarem, arrasta para as criar):
  - `vendas[produto_id]` → `produtos[id]`
  - `vendas[cliente_id]` → `clientes[id]`

### Power BI 1: medidas base

- [ ] Na tabela `vendas`, clica em **Nova medida** e cria estas duas medidas:

```dax
Faturação = SUMX(vendas, vendas[quantidade] * vendas[preco])
Clientes Ativos = DISTINCTCOUNT(vendas[cliente_id])
```

- [ ] Coloca `Clientes Ativos` num visual **Cartão**.
- [ ] Anota a resposta: `clientes_ativos`

### Power BI 2: gasto por cliente

- [ ] Cria a medida de gasto médio por cliente:

```dax
Gasto por Cliente = DIVIDE([Faturação], [Clientes Ativos])
```

`DIVIDE` não dá erro quando o divisor é zero, ao contrário de `/`.

- [ ] Mostra a medida num **Cartão** com 2 casas decimais e anota a resposta: `gasto_por_cliente`

### Power BI 3: faturação por cidade

- [ ] Insere um visual **Matriz**.
- [ ] Arrasta `clientes[cidade]` para **Linhas** e a medida `Faturação` para **Valores**.
- [ ] Ordena pela faturação, do maior para o menor.
- [ ] Anota a resposta: `cidade_top`

> Se todas as cidades mostrarem o mesmo valor, falta a relação entre `vendas` e `clientes` (volta ao passo "Preparar o modelo").

---

## Confirmar

- [ ] Abre a etapa **06 da trilha Visualização & BI** na app, escreve os 8 valores na folha de respostas e carrega em **Verificar respostas**. Cada valor errado vem com uma dica sobre o passo onde costuma estar o erro.

Para ir mais longe, abre o modelo completo em `relatorios/PowerBI_Mercearia_do_Bairro_PBIP.zip` e compara as tuas medidas com as que lá estão.

---

## Parte 3 (opcional): inteligência de tempo

Usa agora `dados/vendas_sazonais.csv`, que tem um Natal forte. Faz uma Tabela Dinâmica com a faturação por mês.

### Excel

- [ ] Ao lado da Tabela Dinâmica, calcula o acumulado do ano com `=SOMA($B$2:B2)` arrastado para baixo (ou, na própria tabela, **Mostrar Valores Como > Total Corrente Em > Mes**). *(Em inglês: `SUM`)*
- [ ] Calcula a variação face ao mês anterior com `=(B3-B2)/B2` e formata como percentagem.
- [ ] Calcula a média móvel de 3 meses com `=MÉDIA(B2:B4)`, a começar em março. *(Em inglês: `AVERAGE`)*

### Power BI

- [ ] Cria uma tabela calendário em **Modelação > Nova tabela** com `Calendario = CALENDARAUTO()`, marca-a como tabela de datas e liga `Calendario[Date]` à data das vendas.
- [ ] Cria as 3 medidas de inteligência de tempo:

```dax
Faturação YTD = TOTALYTD([Faturação], Calendario[Date])
Mês Anterior = CALCULATE([Faturação], DATEADD(Calendario[Date], -1, MONTH))
Variação % = DIVIDE([Faturação] - [Mês Anterior], [Mês Anterior])
```

- [ ] Confirma os teus números com a etapa **07 da trilha Visualização & BI**: o acumulado até junho é `15 080,99 €` e dezembro sobe `75,53%` face a novembro.
