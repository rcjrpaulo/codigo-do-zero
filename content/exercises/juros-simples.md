---
title: Calcular juros simples
description: Exercício resolvido de Python com variáveis, int e float. Calcule os juros simples e o montante de um empréstimo a partir de capital, taxa e tempo.
topic: variaveis-e-tipos
level: medium
---

Você emprestou 1500 reais a um amigo, com **juros simples** de 2% ao mês, por 6 meses.

Nos juros simples, a conta é sempre feita sobre o valor emprestado no começo (o capital):

- juros = capital × taxa ÷ 100 × número de meses;
- montante (o total a receber no fim) = capital + juros.

O código inicial já tem os três valores. Crie as variáveis `juros` e `montante` e mostre:

```output
Juros: 180.0
Montante: 1680.0
```

:::starter
```python
capital = 1500.0
taxa = 2
meses = 6

# Crie as variáveis juros e montante

```
:::hint
A taxa está guardada como 2, mas 2% quer dizer 2 dividido por 100. Essa divisão precisa aparecer na conta dos juros.
:::hint
Os juros são `capital * taxa / 100 * meses`. Guarde o resultado na variável `juros`.
:::hint
O montante usa a variável que você acabou de criar: `montante = capital + juros`. Mostre os dois com `print("Juros:", juros)` e `print("Montante:", montante)`.
:::solution
```python
capital = 1500.0
taxa = 2
meses = 6

juros = capital * taxa / 100 * meses
montante = capital + juros

print("Juros:", juros)
print("Montante:", montante)
```
A conta dos juros é resolvida da esquerda para a direita, porque multiplicação e divisão têm a mesma prioridade: 1500.0 vezes 2 dá 3000.0, dividido por 100 dá 30.0 (os juros de um mês), vezes 6 meses dá 180.0.

A segunda conta reaproveita a variável `juros`. Essa é a graça das variáveis: um resultado calculado em uma linha vira ingrediente da linha seguinte.

Sobre os tipos: `capital` é `float` (tem ponto), e `taxa` e `meses` são `int`. Quando uma conta mistura `int` com `float`, o resultado é `float`. Por isso a saída mostra `180.0` e `1680.0`, com a casa decimal.
:::test Mostra os juros e o montante
```output
Juros: 180.0
Montante: 1680.0
```
:::test A variável juros vale 180.0
```call
juros
```
```expected
180.0
```
:::test A variável montante vale 1680.0
```call
montante
```
```expected
1680.0
```
