---
title: Fazendo contas com Python
description: Use o Python como calculadora. Aprenda soma, subtração, multiplicação, divisão, divisão inteira, resto e potência, e a ordem em que as contas são feitas.
minutes: 25
status: complete
objectives:
  - Fazer contas com os operadores + - * / // % e **
  - Diferenciar um número de um texto com números dentro
  - Entender a ordem das operações e usar parênteses
  - Mostrar texto e resultado de conta no mesmo print()
---

## Python como calculadora

O `print()` não mostra só textos. Ele também mostra números e o resultado de contas. Rode:

```python
print(2 + 3)
print(10 - 4)
```

Repare que **não há aspas**. Sem aspas, o Python entende `2 + 3` como uma conta, faz a conta e mostra o resultado.

Com aspas, vira texto, e texto é mostrado do jeito que está:

```python
print("2 + 3")
print(2 + 3)
```

Essa é a diferença mais importante desta aula: **aspas fazem texto, sem aspas é número ou conta**.

## Os operadores

Os símbolos das contas se chamam **operadores**. Alguns são iguais aos da escola, outros mudam:

| Operação | Símbolo | Exemplo | Resultado |
|---|---|---|---|
| Soma | `+` | `7 + 2` | `9` |
| Subtração | `-` | `7 - 2` | `5` |
| Multiplicação | `*` | `7 * 2` | `14` |
| Divisão | `/` | `7 / 2` | `3.5` |
| Divisão inteira | `//` | `7 // 2` | `3` |
| Resto da divisão | `%` | `7 % 2` | `1` |
| Potência | `**` | `7 ** 2` | `49` |

A multiplicação usa o asterisco `*` (não use a letra x) e a divisão usa a barra `/`.

```python
print(7 * 2)
print(7 / 2)
print(7 ** 2)
```

## A divisão sempre devolve número com ponto

Olhe o resultado desta divisão:

```python
print(10 / 2)
```

Saiu `5.0`, e não `5`. A divisão com `/` sempre devolve um número com casa decimal, mesmo quando a conta é exata. Isso é normal no Python.

E atenção: o Python usa **ponto** para separar as casas decimais, como nos países de língua inglesa. Três e meio se escreve `3.5`.

```python
print(3.5 + 1.5)
```

> [!warning] Se você escrever `3,5` com vírgula, o Python não dá erro, mas entende outra coisa: dois números separados, o 3 e o 5. Rode `print(3,5)` no editor e veja.

## Divisão inteira e resto

Imagine 17 balas para dividir igualmente entre 5 crianças. Cada criança recebe 3 balas e sobram 2.

- `//` responde "quantas cabem inteiras": a divisão sem a parte quebrada.
- `%` responde "quanto sobra": o resto da divisão.

```python
print(17 // 5)
print(17 % 5)
```

O resto parece estranho agora, mas é muito usado. Com ele você descobre, por exemplo, se um número é par: todo número par dividido por 2 deixa resto 0.

```python
print(10 % 2)
print(11 % 2)
```

## A ordem das contas

O Python segue a mesma ordem da matemática: primeiro potência, depois multiplicação e divisão, e por último soma e subtração.

```python
print(2 + 3 * 4)
```

O resultado é 14, e não 20, porque a multiplicação é feita antes da soma. Para mudar a ordem, use parênteses: o que está entre parênteses é calculado primeiro.

```python
print((2 + 3) * 4)
```

> [!tip] Na dúvida, coloque parênteses. Eles nunca atrapalham e deixam claro para quem lê qual conta vem antes.

## Texto e conta no mesmo print

Dá para mostrar várias coisas no mesmo `print()`, separando com **vírgula**. O Python mostra tudo na mesma linha, com um espaço entre cada item.

```python
print("Total de horas na semana:", 7 * 24)
print("Metade de 9 é", 9 / 2)
```

O texto fica entre aspas, a conta fica sem aspas, e a vírgula fica **fora** das aspas.

## Dividir por zero não existe

Uma conta que o Python se recusa a fazer é a divisão por zero:

```python error=ZeroDivisionError
print(10 / 0)
```

O nome do erro, `ZeroDivisionError`, já diz o que houve. Você vai ver mais sobre como ler mensagens de erro na aula 4.

## Resumo

- Sem aspas, o Python faz a conta. Com aspas, mostra o texto.
- `+` soma, `-` subtrai, `*` multiplica, `/` divide.
- `//` é a divisão inteira, `%` é o resto e `**` é a potência.
- A divisão `/` sempre devolve número com ponto, como `5.0`.
- Casas decimais usam ponto: `3.5`.
- Multiplicação e divisão vêm antes de soma e subtração. Parênteses mudam a ordem.
- No `print()`, a vírgula separa itens e coloca um espaço entre eles.

:::exercise minutos-de-um-dia
title: Quantos minutos tem um dia?

Um dia tem 24 horas e cada hora tem 60 minutos. Faça o Python calcular e mostrar quantos minutos tem um dia.

A saída deve ser só o número:

```output
1440
```

Não faça a conta de cabeça: escreva a conta e deixe o Python calcular.

:::starter
```python
# Troque o 0 pela conta
print(0)
```
:::hint
A conta é horas vezes minutos. O símbolo da multiplicação é o asterisco `*`.
:::hint
Dentro do `print`, escreva `24 * 60`, sem aspas.
:::solution
```python
print(24 * 60)
```
Sem aspas, o Python calcula `24 * 60` antes de mostrar. Se você escrevesse `print("24 * 60")`, a saída seria o próprio texto `24 * 60`.
:::test Mostra 1440
```output
1440
```
:::end

:::exercise media-das-notas
title: Média de três notas

Uma aluna tirou 6, 7.5 e 9 nas três provas. A média é a soma das notas dividida por 3.

Mostre a média. A saída esperada é:

```output
7.5
```

O código inicial faz a conta do jeito errado. Rode, veja o resultado e conserte.

:::starter
```python
print(6 + 7.5 + 9 / 3)
```
:::hint
Do jeito que está, o Python divide só o 9 por 3 e depois soma o resto, porque a divisão vem antes da soma.
:::hint
Coloque a soma inteira entre parênteses para ela ser feita primeiro: `(6 + 7.5 + 9) / 3`.
:::solution
```python
print((6 + 7.5 + 9) / 3)
```
Sem os parênteses, a conta feita é `6 + 7.5 + 3.0`, que dá `16.5`. Com os parênteses, o Python primeiro soma as três notas (22.5) e só depois divide por 3.
:::test Mostra a média certa
```output
7.5
```
:::end

:::exercise figurinhas
title: Dividindo figurinhas

Quatro amigos vão dividir 30 figurinhas em partes iguais. Figurinha não se corta, então pode sobrar alguma.

Mostre quantas cada um recebe e quantas sobram, exatamente neste formato:

```output
Cada um recebe: 7
Sobram: 2
```

Use o Python para calcular os dois números.

:::starter
```python
print("Cada um recebe:", 0)
print("Sobram:", 0)
```
:::hint
Para saber quantas cabem inteiras, use a divisão inteira `//`. Para saber quantas sobram, use o resto `%`.
:::hint
Troque o primeiro `0` por `30 // 4` e o segundo por `30 % 4`.
:::solution
```python
print("Cada um recebe:", 30 // 4)
print("Sobram:", 30 % 4)
```
`30 // 4` dá 7, porque 4 cabe 7 vezes inteiras em 30. `30 % 4` dá 2, que é o que sobra (7 vezes 4 é 28, e de 28 para 30 faltam 2). A vírgula no `print()` separa o texto do número e coloca um espaço entre eles.
:::test Recebe 7 e sobram 2
```output
Cada um recebe: 7
Sobram: 2
```
:::end

:::quiz
? O que aparece na tela com `print("4 + 4")`?
- 8
+ 4 + 4
- Um erro
= Entre aspas é texto, e texto é mostrado exatamente como foi escrito. Para fazer a conta, tire as aspas.

? Qual é o resultado de `2 + 3 * 2`?
- 10
+ 8
- 12
= A multiplicação é feita antes da soma: 3 * 2 = 6, e 2 + 6 = 8.

? O que `print(9 // 2)` e `print(9 % 2)` mostram, nesta ordem?
- 4.5 e 0
- 5 e 1
+ 4 e 1
= 2 cabe 4 vezes inteiras em 9 (dá 8) e sobra 1.

? Como se escreve "dois e meio" em Python?
- `2,5`
+ `2.5`
- `2 1/2`
= O Python usa ponto para as casas decimais.
:::end
