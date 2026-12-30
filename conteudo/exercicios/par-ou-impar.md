---
titulo: Par ou ímpar
descricao: Exercício resolvido de Python com if e else. Leia um número inteiro e mostre se ele é par ou ímpar usando o resto da divisão.
assunto: condicoes
nivel: facil
---

Faça um programa que leia um número inteiro e mostre `Par` se ele for par ou `Ímpar` se ele for ímpar.

Exemplo: para a entrada `8`, a saída é:

```saida
Par
```

Para a entrada `7`, a saída é:

```saida
Ímpar
```

:::inicial
```python
numero = int(input("Digite um número inteiro: "))

```
:::dica
Um número é par quando a divisão dele por 2 não deixa resto. O operador que calcula o resto é o `%`.
:::dica
Compare o resto com zero dentro de um `if`: `if numero % 2 == 0:`. O `else` cuida do outro caso.
:::dica
Dentro do `if`, mostre `Par`. Dentro do `else`, mostre `Ímpar` (com I maiúsculo e acento).
:::solucao
```python
numero = int(input("Digite um número inteiro: "))

if numero % 2 == 0:
    print("Par")
else:
    print("Ímpar")
```
O `input()` sempre devolve texto, então o `int()` transforma a entrada em número inteiro. `numero % 2` é o resto da divisão por 2: dá 0 para os pares e 1 para os ímpares. O `if` compara esse resto com zero usando `==` (dois sinais de igual, porque é uma comparação). Se a comparação for verdadeira, roda o primeiro bloco. Senão, roda o bloco do `else`.

Funciona também com zero (que é par) e com números negativos.
:::teste Número par
```entrada
8
```
```saida
Par
```
:::teste Número ímpar
```entrada
7
```
```saida
Ímpar
```
:::teste Zero é par
```entrada
0
```
```saida
Par
```
:::teste Negativo ímpar
```entrada
-3
```
```saida
Ímpar
```
