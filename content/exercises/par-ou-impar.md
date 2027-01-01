---
title: Par ou ímpar
description: Exercício resolvido de Python com if e else. Leia um número inteiro e mostre se ele é par ou ímpar usando o resto da divisão.
topic: condicoes
level: easy
---

Faça um programa que leia um número inteiro e mostre `Par` se ele for par ou `Ímpar` se ele for ímpar.

Exemplo: para a entrada `8`, a saída é:

```output
Par
```

Para a entrada `7`, a saída é:

```output
Ímpar
```

:::starter
```python
numero = int(input("Digite um número inteiro: "))

```
:::hint
Um número é par quando a divisão dele por 2 não deixa resto. O operador que calcula o resto é o `%`.
:::hint
Compare o resto com zero dentro de um `if`: `if numero % 2 == 0:`. O `else` cuida do outro caso.
:::hint
Dentro do `if`, mostre `Par`. Dentro do `else`, mostre `Ímpar` (com I maiúsculo e acento).
:::solution
```python
numero = int(input("Digite um número inteiro: "))

if numero % 2 == 0:
    print("Par")
else:
    print("Ímpar")
```
O `input()` sempre devolve texto, então o `int()` transforma a entrada em número inteiro. `numero % 2` é o resto da divisão por 2: dá 0 para os pares e 1 para os ímpares. O `if` compara esse resto com zero usando `==` (dois sinais de igual, porque é uma comparação). Se a comparação for verdadeira, roda o primeiro bloco. Senão, roda o bloco do `else`.

Funciona também com zero (que é par) e com números negativos.
:::test Número par
```input
8
```
```output
Par
```
:::test Número ímpar
```input
7
```
```output
Ímpar
```
:::test Zero é par
```input
0
```
```output
Par
```
:::test Negativo ímpar
```input
-3
```
```output
Ímpar
```
