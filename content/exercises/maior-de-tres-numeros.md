---
title: O maior de três números
description: Exercício resolvido de Python com if, elif, else e and. Leia três números inteiros e mostre qual é o maior, inclusive quando há valores repetidos.
topic: condicoes
level: medium
---

Faça um programa que leia três números inteiros, um em cada linha, e mostre o maior deles no formato abaixo. Se o maior valor aparecer mais de uma vez, mostre esse valor normalmente.

Exemplo: para as entradas `9`, `4` e `7`, a saída é:

```output
Maior: 9
```

Resolva com `if`, sem usar funções prontas.

:::starter
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
c = int(input("Terceiro número: "))

```
:::hint
Para `a` ser o maior, ele precisa ganhar dos outros dois ao mesmo tempo: de `b` **e** de `c`.
:::hint
Use `>=` no lugar de `>`. Assim, quando houver empate (por exemplo 7, 7 e 3), a primeira condição já resolve.
:::hint
Se `a` não é o maior, a disputa fica só entre `b` e `c`: `elif b >= c:`. O `else` fica com o `c`. Guarde o vencedor em uma variável `maior` e mostre no fim.
:::solution
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
c = int(input("Terceiro número: "))

if a >= b and a >= c:
    maior = a
elif b >= c:
    maior = b
else:
    maior = c

print(f"Maior: {maior}")
```
A primeira condição pergunta se `a` é maior ou igual aos outros dois. O `and` exige as duas comparações verdadeiras, e cada lado é uma comparação completa (não existe `a >= b and c`).

Se o programa chega ao `elif`, já se sabe que `a` não é o maior. Então basta comparar `b` com `c`: quem ganhar essa disputa é o maior dos três. O `else` cuida do caso que sobra.

O `>=` evita um erro clássico. Com `>`, a entrada 7, 7 e 3 faria a primeira condição falhar (7 não é maior que 7), e seria preciso cuidado extra para não errar a resposta. Com o sinal de igual, empates são resolvidos naturalmente.

O Python tem a função `max()`, que faz isso em uma linha: `max(a, b, c)`. O objetivo aqui é treinar a lógica das condições.
:::test O primeiro é o maior
```input
9
4
7
```
```output
Maior: 9
```
:::test O segundo é o maior
```input
2
8
5
```
```output
Maior: 8
```
:::test O terceiro é o maior
```input
1
3
6
```
```output
Maior: 6
```
:::test Maior valor repetido
```input
7
7
3
```
```output
Maior: 7
```
:::test Números negativos
```input
-5
-2
-9
```
```output
Maior: -2
```
