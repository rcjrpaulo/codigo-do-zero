---
titulo: Separar pares e ímpares de uma lista
descricao: Exercício resolvido de Python com listas, append() e resto da divisão. Percorra uma lista de números e separe os pares e os ímpares em duas listas novas.
assunto: listas
nivel: facil
---

Faça um programa que leia uma lista de números inteiros e separe os números em duas listas novas: uma só com os pares e outra só com os ímpares. Dentro de cada lista, os números ficam na mesma ordem em que chegaram.

Os números chegam todos em uma linha só, separados por espaço. O código inicial já faz a leitura: o `split()` corta a linha nos espaços, e o laço transforma cada pedaço em número e guarda na lista `numeros`.

Mostre as duas listas com `print()`, depois dos textos `Pares:` e `Ímpares:`.

Exemplo: para a entrada `4 15 8 23 16`, a saída é:

```saida
Pares: [4, 8, 16]
Ímpares: [15, 23]
```

Se não houver nenhum número de um dos tipos, a lista dele aparece vazia: `[]`.

:::inicial
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

```
:::dica
Comece criando duas listas vazias, `pares = []` e `impares = []`. Elas vão sendo preenchidas enquanto você percorre a lista original.
:::dica
Um número é par quando o resto da divisão por 2 é zero: `numero % 2 == 0`. Qualquer outro número inteiro é ímpar.
:::dica
Dentro de `for numero in numeros:`, use `if numero % 2 == 0:` com `pares.append(numero)` e, no `else`, `impares.append(numero)`. Para mostrar, `print(f"Pares: {pares}")`.
:::solucao
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

pares = []
impares = []

for numero in numeros:
    if numero % 2 == 0:
        pares.append(numero)
    else:
        impares.append(numero)

print(f"Pares: {pares}")
print(f"Ímpares: {impares}")
```
O programa funciona como alguém separando roupas em dois cestos. Pega uma peça por vez, olha e decide em qual cesto ela vai.

As duas listas começam vazias, antes do laço. O `for` entrega um número de cada vez. O `numero % 2` é o resto da divisão por 2: dá 0 para os pares e 1 para os ímpares. O `if` manda os pares para uma lista, e o `else` manda todo o resto para a outra.

O `append()` sempre coloca o item no fim da lista. Como o laço percorre os números na ordem de chegada, cada lista nova mantém essa mesma ordem.

Três detalhes:

- As listas vazias são criadas **antes** do laço. Se `pares = []` ficasse dentro do `for`, a lista seria esvaziada a cada volta, e só o último número sobraria.
- O nome da variável é `impares`, sem acento. O acento aparece só no texto mostrado ao usuário, dentro das aspas.
- Zero é par, e números negativos seguem a mesma regra: -4 é par e -3 é ímpar. O teste com `%` acerta todos esses casos.

Uma f-string mostra a lista do mesmo jeito que o `print()` mostraria: entre colchetes e com vírgulas. Uma lista sem itens aparece como `[]`.

Existe uma forma mais curta de criar uma lista filtrando outra, chamada **compreensão de lista**. Ela junta o `for` e o `if` em uma linha só:

```python
numeros = [4, 15, 8, 23, 16]

pares = [numero for numero in numeros if numero % 2 == 0]
impares = [numero for numero in numeros if numero % 2 != 0]

print(pares)
print(impares)
```

Leia assim: "guarde `numero`, para cada `numero` da lista, se ele for par". Esse formato percorre a lista duas vezes, uma para cada filtro, e a versão com o laço percorre uma vez só. Para listas pequenas, tanto faz. Escolha a que você lê com mais facilidade.
:::teste Pares e ímpares misturados
```entrada
4 15 8 23 16
```
```saida
Pares: [4, 8, 16]
Ímpares: [15, 23]
```
:::teste Só números pares
```entrada
2 4 6
```
```saida
Pares: [2, 4, 6]
Ímpares: []
```
:::teste Só números ímpares
```entrada
1 3
```
```saida
Pares: []
Ímpares: [1, 3]
```
:::teste Zero e números negativos
```entrada
0 -3 -4 7
```
```saida
Pares: [0, -4]
Ímpares: [-3, 7]
```
