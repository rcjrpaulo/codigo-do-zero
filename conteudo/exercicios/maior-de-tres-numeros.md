---
titulo: O maior de três números
descricao: Exercício resolvido de Python com if, elif, else e and. Leia três números inteiros e mostre qual é o maior, inclusive quando há valores repetidos.
assunto: condicoes
nivel: medio
---

Faça um programa que leia três números inteiros, um em cada linha, e mostre o maior deles no formato abaixo. Se o maior valor aparecer mais de uma vez, mostre esse valor normalmente.

Exemplo: para as entradas `9`, `4` e `7`, a saída é:

```saida
Maior: 9
```

Resolva com `if`, sem usar funções prontas.

:::inicial
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
c = int(input("Terceiro número: "))

```
:::dica
Para `a` ser o maior, ele precisa ganhar dos outros dois ao mesmo tempo: de `b` **e** de `c`.
:::dica
Use `>=` no lugar de `>`. Assim, quando houver empate (por exemplo 7, 7 e 3), a primeira condição já resolve.
:::dica
Se `a` não é o maior, a disputa fica só entre `b` e `c`: `elif b >= c:`. O `else` fica com o `c`. Guarde o vencedor em uma variável `maior` e mostre no fim.
:::solucao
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
:::teste O primeiro é o maior
```entrada
9
4
7
```
```saida
Maior: 9
```
:::teste O segundo é o maior
```entrada
2
8
5
```
```saida
Maior: 8
```
:::teste O terceiro é o maior
```entrada
1
3
6
```
```saida
Maior: 6
```
:::teste Maior valor repetido
```entrada
7
7
3
```
```saida
Maior: 7
```
:::teste Números negativos
```entrada
-5
-2
-9
```
```saida
Maior: -2
```
