---
titulo: Remover duplicados de uma lista mantendo a ordem
descricao: Exercício resolvido de Python com listas, for e not in. Tire os valores repetidos de uma lista sem bagunçar a ordem em que eles apareceram.
assunto: listas
nivel: medio
---

Uma lista de presença foi preenchida com pressa, e alguns números de matrícula foram anotados mais de uma vez. Faça um programa que leia a lista e mostre uma lista nova, sem os repetidos.

A lista nova mantém a **ordem em que cada número apareceu pela primeira vez**.

Os números inteiros chegam todos em uma linha só, separados por espaço. O código inicial já faz a leitura: o `split()` corta a linha nos espaços, e o laço transforma cada pedaço em número e guarda na lista `numeros`.

Mostre a lista nova com `print()`, do jeito que o Python mostra uma lista: entre colchetes e com vírgulas.

Exemplo: para a entrada `3 5 3 2 5 3`, a saída é:

```saida
[3, 5, 2]
```

:::inicial
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

```
:::dica
Em vez de apagar itens da lista original, monte uma lista nova, que começa vazia. Vá passando os números para ela, um por um.
:::dica
Antes de guardar um número na lista nova, pergunte se ele já está lá. O operador `in` responde isso: `numero in sem_repetidos` dá `True` ou `False`.
:::dica
Dentro de `for numero in numeros:`, escreva `if numero not in sem_repetidos:` e, dentro desse `if`, `sem_repetidos.append(numero)`. No fim, `print(sem_repetidos)`.
:::solucao
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

sem_repetidos = []

for numero in numeros:
    if numero not in sem_repetidos:  # ainda não vimos este número
        sem_repetidos.append(numero)

print(sem_repetidos)
```
A lista `sem_repetidos` funciona como um porteiro com uma lista de quem já entrou. Cada número que chega é conferido: se ainda não entrou, entra. Se já está lá dentro, é ignorado.

O `not in` é a pergunta "não está na lista?". Ele dá `True` quando o valor ainda não foi guardado.

Acompanhe com 3, 5, 3, 2, 5, 3. O 3 entra, e a lista fica `[3]`. O 5 entra: `[3, 5]`. O segundo 3 já está lá e é ignorado. O 2 entra: `[3, 5, 2]`. O 5 e o 3 que vêm depois também são ignorados.

A ordem se mantém porque o `append()` sempre coloca no fim, e o laço percorre a lista original do começo ao fim. Cada número fica na posição da primeira vez em que apareceu.

Um erro comum é tentar apagar os repetidos da própria lista com `remove()` enquanto o `for` passa por ela. Mexer no tamanho de uma lista durante o laço faz o Python pular itens, e o resultado sai errado. Montar uma lista nova é mais seguro.

Outra tentação é usar um conjunto: `list(set(numeros))` também tira os repetidos, mas o conjunto não promete guardar a ordem, e a lista pode voltar embaralhada. Quando a ordem importa, existe um atalho que funciona, com dicionário:

```python
numeros = [3, 5, 3, 2, 5, 3]

sem_repetidos = list(dict.fromkeys(numeros))

print(sem_repetidos)
```

O `dict.fromkeys()` cria um dicionário usando cada número como chave. Um dicionário não aceita chave repetida e guarda as chaves na ordem em que entraram. O `list()` transforma essas chaves de volta em lista.
:::teste Repetidos espalhados
```entrada
3 5 3 2 5 3
```
```saida
[3, 5, 2]
```
:::teste Lista sem repetidos continua igual
```entrada
10 20 30
```
```saida
[10, 20, 30]
```
:::teste Todos iguais
```entrada
7 7 7 7
```
```saida
[7]
```
:::teste A ordem de chegada é mantida
```entrada
9 1 9 8 1 0 -4 0
```
```saida
[9, 1, 8, 0, -4]
```
