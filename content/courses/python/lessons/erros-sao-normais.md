---
title: "Erros são normais: como ler as mensagens do Python"
description: Aprenda a ler uma mensagem de erro do Python sem susto. Descubra em qual linha está o problema, o que o erro quer dizer e como consertar.
minutes: 25
status: complete
objectives:
  - Perder o medo das mensagens de erro
  - Encontrar na mensagem a linha e o tipo do erro
  - Reconhecer SyntaxError, NameError, IndentationError e ZeroDivisionError
  - Diferenciar erro que para o programa de erro de lógica
---

## Todo mundo erra

Quem programa passa boa parte do tempo lendo mensagens de erro. Isso vale para quem começou hoje e para quem trabalha com isso há vinte anos. A diferença é que, com a prática, a pessoa aprende a **ler** a mensagem em vez de se assustar com ela.

Uma mensagem de erro não é bronca. É o Python dizendo: "parei aqui, por este motivo". Nesta aula você vai aprender a tirar proveito disso.

## Como ler uma mensagem

Rode o programa abaixo. Ele tem um erro na linha 3.

```python error=NameError
print("Começando")
print("Metade de 10:", 10 / 2)
print("Dobro de 10:", 10 * dois)
print("Fim")
```

Repare em três coisas:

1. **As duas primeiras linhas rodaram.** O Python executa de cima para baixo e só para quando chega no problema. A linha 4 nunca foi executada.
2. **A mensagem diz a linha.** Procure `line 3`: é onde o Python parou. O site também destaca esse número para você.
3. **A última linha da mensagem é a mais importante.** Ela tem o tipo do erro (`NameError`) e o motivo (`name 'dois' is not defined`, ou seja, o nome "dois" não foi definido).

As mensagens do Python são em inglês, mas elas se repetem muito. Logo abaixo da mensagem original, o site mostra uma explicação em português. Com o tempo você vai reconhecer as mais comuns de cara.

> [!tip] Roteiro para qualquer erro: leia a última linha da mensagem, vá até a linha indicada, olhe também a linha de cima, conserte **uma coisa** e rode de novo.

## Os quatro erros que você mais vai ver agora

### SyntaxError: erro de escrita

A **sintaxe** é a gramática da linguagem. Um `SyntaxError` aparece quando alguma coisa foi escrita fora das regras: faltou fechar aspas ou parênteses, sobrou um símbolo.

```python error=SyntaxError
print("Quase certo"
```

Um detalhe do `SyntaxError`: o Python confere a escrita do programa inteiro **antes** de começar a rodar. Por isso, quando há erro de sintaxe, nenhuma linha roda, nem as que estão certas.

```python error=SyntaxError
print("Esta linha está certa, mas não vai aparecer")
print("Faltou fechar as aspas)
```

### NameError: nome desconhecido

Um `NameError` aparece quando o Python encontra uma palavra que ele não conhece. Quase sempre é um erro de digitação ou um texto que ficou sem aspas.

```python error=NameError
pritn("Troquei duas letras")
```

### IndentationError: espaço no começo da linha

Você viu este na aula passada. O recuo no começo da linha tem significado no Python, então espaço sobrando (ou faltando, como você verá mais adiante) vira erro.

```python error=IndentationError
print("Certo")
    print("Recuo sobrando")
```

### ZeroDivisionError: divisão por zero

Este só aparece quando o programa já está rodando e chega em uma divisão por zero.

```python error=ZeroDivisionError
print("Vou dividir...")
print(8 / 0)
```

## O erro pode estar na linha de cima

Às vezes o Python só percebe o problema uma linha depois. Rode:

```python error=SyntaxError
print("Total:", (2 + 3) * 4
print("Fim")
```

Dependendo do caso, a mensagem pode apontar para a linha 1 ou para a linha 2. O parêntese que faltou está na linha 1. Por isso a regra: **olhe a linha indicada e também a anterior**.

## O erro que não dá mensagem

Existe um tipo de erro mais traiçoeiro: o programa roda até o fim, sem reclamar, mas o resultado está errado. Isso se chama **erro de lógica**, e o apelido dele é **bug**.

Este programa deveria calcular o preço de 3 camisetas de 40 reais com 10 reais de desconto no total:

```python
print("Total com desconto:", 3 * 40 - 10 * 3)
```

O Python respondeu 90, mas o certo seria 110 (120 menos 10). O desconto foi multiplicado por 3 sem querer. Para o Python está tudo bem: ele fez exatamente a conta que foi escrita.

Para pegar erros de lógica, o caminho é **conferir o resultado**: faça a conta de cabeça com números fáceis e compare com o que o programa mostrou.

## Resumo

- Erro faz parte do trabalho. A mensagem é uma pista, não uma bronca.
- A última linha da mensagem diz o tipo do erro e o motivo.
- A mensagem indica a linha. Olhe essa linha e a de cima.
- `SyntaxError`: escrita fora das regras. Nenhuma linha roda.
- `NameError`: palavra que o Python não conhece.
- `IndentationError`: recuo errado no começo da linha.
- `ZeroDivisionError`: divisão por zero.
- Erro de lógica não dá mensagem. Confira sempre o resultado.

Quando quiser se aprofundar em um erro específico, consulte o guia de [erros comuns do Python](/erros-do-python/), com exemplo e solução para cada um.

:::exercise lista-de-compras
title: Conserte a lista de compras

O programa abaixo tem dois erros. Rode, leia a mensagem, conserte um erro de cada vez e rode de novo até a saída ficar assim:

```output
Compras da semana
Arroz: 12
Feijão: 24
Total: 36
```

:::starter
```python
print("Compras da semana")
print("Arroz:", 2 * 6)
prnt("Feijão:", 3 * 8)
print("Total:", 2 * 6 + 3 * 8
```
:::hint
O primeiro erro que o Python mostra é de sintaxe: em alguma linha, um parêntese foi aberto e não foi fechado.
:::hint
Depois de fechar o parêntese da última linha, rode de novo. Vai aparecer um `NameError` na linha 3: confira como o comando `print` foi escrito ali.
:::solution
```python
print("Compras da semana")
print("Arroz:", 2 * 6)
print("Feijão:", 3 * 8)
print("Total:", 2 * 6 + 3 * 8)
```
Eram dois erros. O primeiro a aparecer é o `SyntaxError` da última linha (faltava o parêntese final), porque o Python confere a escrita do programa inteiro antes de rodar. Só depois de consertar esse é que aparece o `NameError` da linha 3, onde `print` estava escrito como `prnt`.
:::test A lista completa
```output
Compras da semana
Arroz: 12
Feijão: 24
Total: 36
```
:::end

:::exercise conta-dividida
title: A conta que não fecha

Duas amigas compraram um presente de 40 reais e outro de 60 reais, ganharam 10 reais de desconto no total e vão dividir o valor igualmente.

O programa roda sem erro, mas a resposta está errada. Descubra o erro de lógica e conserte. A saída certa é:

```output
Cada uma paga: 45.0
```

:::starter
```python
print("Cada uma paga:", 40 + 60 - 10 / 2)
```
:::hint
Faça a conta de cabeça: 40 mais 60 dá 100, menos 10 de desconto dá 90, dividido por 2 dá 45. Agora veja qual conta o Python está fazendo primeiro.
:::hint
A divisão é feita antes da soma e da subtração, então só o 10 está sendo dividido por 2. Coloque `40 + 60 - 10` entre parênteses.
:::solution
```python
print("Cada uma paga:", (40 + 60 - 10) / 2)
```
Sem parênteses, o Python calcula `10 / 2` primeiro e o resultado vira `40 + 60 - 5.0`, que dá `95.0`. Nenhuma mensagem de erro aparece, porque a conta é válida, só não é a conta que a gente queria. Os parênteses fazem o total ser calculado antes da divisão.
:::test Cada uma paga 45.0
```output
Cada uma paga: 45.0
```
:::end

:::exercise relatorio-do-dia
title: Três erros, um de cada tipo

Este relatório tem três erros diferentes. Foram feitos 12 exercícios em 4 aulas. Conserte até a saída ficar assim:

```output
Relatório do dia
Aulas feitas: 4
Exercícios por aula: 3.0
```

:::starter
```python
print("Relatório do dia)
  print("Aulas feitas:", 4)
print("Exercícios por aula:", 12 / 0)
```
:::hint
Conserte um erro por vez, sempre rodando de novo. O primeiro é um texto que não foi fechado. O segundo é um recuo sobrando.
:::hint
O terceiro erro só aparece quando os outros dois estiverem consertados: a divisão está sendo feita por zero. Foram 12 exercícios em 4 aulas.
:::solution
```python
print("Relatório do dia")
print("Aulas feitas:", 4)
print("Exercícios por aula:", 12 / 4)
```
Linha 1: faltava fechar as aspas (`SyntaxError`). Linha 2: havia dois espaços no começo (`IndentationError`). Linha 3: a divisão era por zero (`ZeroDivisionError`), e o divisor certo é o número de aulas, 4. Repare que os dois primeiros impedem o programa de começar, e o terceiro só aparece com o programa já rodando.
:::test O relatório completo
```output
Relatório do dia
Aulas feitas: 4
Exercícios por aula: 3.0
```
:::end

:::quiz
? Em uma mensagem de erro do Python, onde fica a informação mais importante?
- Na primeira linha
+ Na última linha, que traz o tipo do erro e o motivo
- No meio, entre as setas
= A última linha diz o tipo (por exemplo, NameError) e explica o que houve.

? Um programa de 5 linhas tem um `SyntaxError` na linha 4. Quantas linhas são executadas?
+ Nenhuma
- As três primeiras
- Todas, menos a linha 4
= O Python confere a escrita do programa inteiro antes de rodar. Com erro de sintaxe, nada roda.

? O programa rodou até o fim sem mensagem de erro, mas mostrou um resultado errado. Como se chama isso?
- SyntaxError
- NameError
+ Erro de lógica (bug)
= O código é válido, mas não faz o que deveria. O Python não tem como saber o que você queria.

? Você escreveu `pirnt("Oi")`. Qual erro o Python mostra?
- SyntaxError
+ NameError
- ZeroDivisionError
= A escrita segue as regras, mas pirnt é um nome que o Python não conhece.
:::end
