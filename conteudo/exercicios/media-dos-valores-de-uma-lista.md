---
titulo: Média dos valores de uma lista
descricao: Exercício resolvido de Python com listas, for e len(). Some as notas de uma lista, divida pela quantidade e mostre a média com duas casas decimais.
assunto: listas
nivel: facil
---

Uma professora quer saber a média das notas de uma prova. Faça um programa que leia uma lista de notas e mostre a média delas, com duas casas decimais, depois do texto `Média:`.

As notas chegam todas em uma linha só, separadas por espaço, e sempre existe pelo menos uma nota. Notas quebradas usam ponto, como `7.5`. O código inicial já faz a leitura: o `split()` corta a linha nos espaços, e o laço transforma cada pedaço em número e guarda na lista `notas`.

Exemplo: para a entrada `7.5 8 6 9.5`, a saída é:

```saida
Média: 7.75
```

:::inicial
```python
notas = []
for parte in input("Notas separadas por espaço: ").split():
    notas.append(float(parte))

```
:::dica
A média é a soma de todos os valores dividida pela quantidade de valores. São duas coisas para descobrir: a soma e a quantidade.
:::dica
Para a soma, crie `soma = 0` e percorra a lista com `for nota in notas:`, somando cada nota. Para a quantidade, `len(notas)` responde direto.
:::dica
Depois do laço, calcule `media = soma / len(notas)` e mostre com duas casas: `print(f"Média: {media:.2f}")`.
:::solucao
```python
notas = []
for parte in input("Notas separadas por espaço: ").split():
    notas.append(float(parte))

soma = 0
for nota in notas:
    soma = soma + nota

media = soma / len(notas)

print(f"Média: {media:.2f}")
```
A solução tem três passos: somar tudo, contar quantos valores existem e dividir um pelo outro.

A variável `soma` é um acumulador. Ela começa em zero e recebe uma nota a cada volta do `for`. Com as notas 7.5, 8, 6 e 9.5, ela passa por 7.5, depois 15.5, depois 21.5 e termina em 31.

A função `len()` devolve a quantidade de itens da lista, que aqui é 4. A divisão 31 por 4 dá 7.75.

O `:.2f` dentro das chaves da f-string manda mostrar o número com duas casas depois do ponto, arredondando se precisar. É ele que transforma um resultado como 1.6666666666666667 em `1.67`.

Dois cuidados:

- A divisão fica **fora** do laço, sem recuo. Dentro do laço, o programa dividiria somas parciais e ainda repetiria a conta sem necessidade.
- Use `/` e não `//`. A divisão inteira `//` joga fora a parte quebrada, e a média 7.75 viraria 7.

Se a lista estivesse vazia, `len(notas)` seria zero, e o Python daria o erro `ZeroDivisionError`, porque não existe divisão por zero. O enunciado garante pelo menos uma nota. Em um programa de verdade, vale testar com `if len(notas) > 0:` antes de dividir.

O Python tem a função `sum()`, que soma todos os itens de uma lista. Com ela, o laço da soma vira uma linha:

```python
notas = [7.5, 8, 6, 9.5]

media = sum(notas) / len(notas)

print(f"Média: {media:.2f}")
```
:::teste Quatro notas
```entrada
7.5 8 6 9.5
```
```saida
Média: 7.75
```
:::teste Uma nota só
```entrada
10
```
```saida
Média: 10.00
```
:::teste Média que precisa de arredondamento
```entrada
0 0 5
```
```saida
Média: 1.67
```
:::teste Duas notas
```entrada
6 7
```
```saida
Média: 6.50
```
